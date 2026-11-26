import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import ffmpeg from 'ffmpeg-static';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
const directory=fs.mkdtempSync(path.resolve('.data/video-upload-test-'));
const source=new DatabaseSync(path.resolve('.data/website.sqlite'),{readOnly:true});
source.exec("VACUUM INTO '"+path.join(directory,'website.sqlite').replaceAll("'","''")+"'");source.close();
const db=new DatabaseSync(path.join(directory,'website.sqlite'));
const owner=db.prepare("SELECT id FROM admins WHERE email=? AND active=1").get('juhityagi09@gmail.com');assert.ok(owner);
const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(createHash('sha256').update(token).digest('hex'),owner.id,Date.now()+3600000);
const base='http://127.0.0.1:3109';let child;
async function start(){child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3109'],{cwd:process.cwd(),env:{...process.env,DATA_DIRECTORY:directory,SITE_URL:base},windowsHide:true,stdio:['ignore','pipe','pipe']});child.stdout.on('data',()=>{});child.stderr.on('data',()=>{});for(let i=0;i<120;i++){if(child.exitCode!==null)throw Error('Test server exited');try{if([200,401].includes((await fetch(base+'/api/auth/session')).status))return;}catch{}await new Promise(r=>setTimeout(r,500));}throw Error('Test server did not start');}
async function stop(){if(child&&child.exitCode===null){const c=child;await new Promise(resolve=>{c.once('exit',resolve);c.kill();});}}
async function request(route,method='GET',authenticated=true){return fetch(base+route,{method,headers:{Origin:base,...(authenticated?{Cookie:'pakmoo_session='+token}:{})},redirect:'manual',signal:AbortSignal.timeout(60000)});}

const execute=promisify(execFile),fixtures=path.join(directory,'fixtures');fs.mkdirSync(fixtures);const formats=[['mp4','libx264','mp4'],['mov','libx264','mov'],['m4v','libx264','ipod'],['webm','libvpx','webm'],['mkv','libx264','matroska'],['avi','mpeg4','avi'],['3gp','mpeg4','3gp'],['3g2','mpeg4','3g2'],['ogv','libtheora','ogg'],['mpeg','mpeg2video','mpeg'],['mpg','mpeg2video','mpeg'],['wmv','wmv2','asf'],['flv','flv1','flv'],['ts','libx264','mpegts'],['mts','libx264','mpegts'],['m2ts','libx264','mpegts']];
async function upload(bytes,name,authenticated=true){const form=new FormData();form.set('video',new Blob([bytes],{type:'application/octet-stream'}),name);return fetch(base+'/api/admin/videos',{method:'POST',headers:{Origin:base,...(authenticated?{Cookie:'pakmoo_session='+token}:{})},body:form,signal:AbortSignal.timeout(180000)});}
const trace=JSON.parse(fs.readFileSync('.next/server/app/api/admin/videos/route.js.nft.json','utf8'));assert.ok(trace.files.some(file=>file.includes('ffmpeg-static')&&['ffmpeg','ffmpeg.exe'].includes(path.basename(file))),'Deployment must include the FFmpeg executable');
try{await start();for(const [ext,codec,muxer] of formats){const target=path.join(fixtures,'sample.'+ext);await execute(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','color=c=blue:s=128x96:r=25','-t','0.4','-an','-c:v',codec,'-threads','1','-f',muxer,target],{windowsHide:true});const response=await upload(fs.readFileSync(target),'Camera VIDEO.'+ext.toUpperCase());assert.equal(response.status,201,ext+': '+await response.clone().text());const value=await response.json();assert.ok(value.url.endsWith('.mp4'));const media=await fetch(base+value.url,{headers:{Range:'bytes=0-15'}});assert.equal(media.status,206,ext);assert.equal(media.headers.get('content-type'),'video/mp4');assert.equal((await media.arrayBuffer()).byteLength,16);const output=path.join(directory,'uploads',path.basename(value.url));await execute(ffmpeg,['-hide_banner','-loglevel','error','-i',output,'-f','null','-'],{windowsHide:true});}
const hevc=path.join(fixtures,'phone-hevc.mp4');await execute(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','color=c=green:s=128x96:r=25','-f','lavfi','-i','sine=frequency=1000','-t','0.4','-c:v','libx265','-x265-params','pools=1:frame-threads=1:log-level=error','-c:a','aac','-threads','1',hevc],{windowsHide:true});const phone=await upload(fs.readFileSync(hevc),'phone-hevc.mp4');assert.equal(phone.status,201,await phone.text());
const padded=Buffer.concat([fs.readFileSync(path.join(fixtures,'sample.mp4')),Buffer.alloc(12*1024*1024)]);const large=await upload(padded,'large-valid.mp4');assert.equal(large.status,201,await large.text());
assert.equal((await upload(Buffer.from('not a video'),'spoofed.mp4')).status,422);assert.equal((await upload(Buffer.from('not a video'),'spoofed.mov',false)).status,401);
const bad=Buffer.alloc(64);bad.writeUInt32BE(32,0);bad.write('ftypisom',4);assert.equal((await upload(bad,'corrupted.mp4')).status,422);
const audio=path.join(fixtures,'audio.mp4');await execute(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','sine=frequency=1000','-t','0.1','-c:a','aac',audio],{windowsHide:true});assert.equal((await upload(fs.readFileSync(audio),'audio.mp4')).status,422);
assert.equal((await upload(Buffer.alloc(50*1024*1024+1),'too-large.mp4')).status,422);
assert.equal(fs.readdirSync(path.join(directory,'video-processing')).length,0,'Conversion temporary files must be cleaned');
fs.writeFileSync('.data/video-upload-check-result.json',JSON.stringify({directory,formats:formats.map(([ext])=>ext),largeUploadPassed:true},null,2));
console.log('PASS: '+formats.length+' real video formats convert to decodable MP4, MIME-independent uploads, byte-range playback, upload above 10 MB, 50 MB limit, anonymous rejection, corrupt/audio-only rejection and temporary-file cleanup.');
}finally{await stop();db.close();}
