import ffmpeg from 'ffmpeg-static';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,mkdir,writeFile,stat,rm} from 'node:fs/promises';
import path from 'node:path';
import {dataDirectory} from './data-directory.js';
import {HttpError} from './http.js';
import {videoUploadExtensions} from '../cms/video-upload.js';
const execute=promisify(execFile);
let conversions=0;

export function videoContainer(bytes,name) {
  const extension=path.extname(name).slice(1).toLowerCase();
  if(!videoUploadExtensions.includes(extension)||bytes.length<16)return null;
  const atom=bytes.toString('ascii',4,8);
  if(['mp4','mov','m4v','3gp','3g2'].includes(extension)&&['ftyp','wide','mdat','moov','free','skip'].includes(atom)&&!(atom==='ftyp'&&/avif|avis|heic|heif|mif1/.test(bytes.toString('ascii',8,12))))return 'mov';
  if(['webm','mkv'].includes(extension)&&bytes.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3])))return 'matroska';
  if(extension==='avi'&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='AVI ')return 'avi';
  if(extension==='ogv'&&bytes.toString('ascii',0,4)==='OggS')return 'ogg';
  if(['mpeg','mpg'].includes(extension)&&bytes[0]===0&&bytes[1]===0&&bytes[2]===1&&[0xba,0xb3].includes(bytes[3]))return 'mpeg';
  if(extension==='wmv'&&bytes.subarray(0,16).equals(Buffer.from('3026b2758e66cf11a6d900aa0062ce6c','hex')))return 'asf';
  if(extension==='flv'&&bytes.toString('ascii',0,3)==='FLV')return 'flv';
  if(['ts','mts','m2ts'].includes(extension)&&((bytes[0]===0x47&&bytes[188]===0x47)||(bytes[4]===0x47&&bytes[196]===0x47)))return 'mpegts';
  return null;
}

export async function convertVideo(buffer,name,consume) {
  const format=videoContainer(buffer,name);
  if(!format)throw new HttpError(422,'Choose a valid MP4, WebM, MOV, M4V, MKV, AVI, 3GP, OGV, MPEG, WMV, FLV or TS video. Renaming a file does not convert it.');
  if(conversions>=2)throw new HttpError(429,'Other videos are being processed. Please retry shortly.');
  conversions++;
  const root=path.resolve(dataDirectory(),'video-processing');let directory;
  try {
    await mkdir(root,{recursive:true});directory=await mkdtemp(path.join(root,'video-work-'));
    const source=path.join(directory,'input'),output=path.join(directory,'output.mp4');
    await writeFile(source,buffer,{mode:0o600});
    if(!ffmpeg)throw new HttpError(503,'Video processing is unavailable on this server.');
    try {
      await execute(ffmpeg,['-hide_banner','-loglevel','error','-nostdin','-y','-protocol_whitelist','file,pipe','-f',format,'-i',source,'-map','0:v:0','-map','0:a:0?','-map_metadata','-1','-vf',"scale=w='min(1920,iw)':h='min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",'-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-b:a','128k','-ac','2','-movflags','+faststart',output],{timeout:120000,killSignal:'SIGKILL',maxBuffer:1024*1024,windowsHide:true});
    } catch(error) {
      if(['ENOENT','EACCES'].includes(error.code))throw new HttpError(503,'Video processing is unavailable. Please retry later.');
      if(error.killed)throw new HttpError(422,'This video took too long to process. Trim it into a shorter clip and retry.');
      throw new HttpError(422,'This video could not be decoded. Export it again from your camera or editor and retry.');
    }
    const {size}=await stat(output);
    if(!size||size>100*1024*1024)throw new HttpError(422,'The processed video is too large. Use a shorter clip and retry.');
    return await consume(output,size);
  } finally {
    conversions--;
    if(directory&&path.dirname(path.resolve(directory))===root)await rm(directory,{recursive:true,force:true});
  }
}
