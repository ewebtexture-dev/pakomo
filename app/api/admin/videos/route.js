import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {mkdir,copyFile,unlink} from 'node:fs/promises';
import {constants} from 'node:fs';
import path from 'node:path';
import {requireAdmin,readBody,apiError,HttpError} from '@/server/http';
import {dataDirectory} from '@/server/data-directory';
import {uniqueMediaName} from '@/server/media-names';
import {database} from '@/server/database';
import {videoUploadLimit as limit} from '@/cms/video-upload';
import {convertVideo} from '@/server/video-conversion';
export const runtime='nodejs';
export const maxDuration=180;
export async function POST(request) {
  try {
    const actor=await requireAdmin(request);
    if(!request.headers.get('content-type')?.startsWith('multipart/form-data;'))throw new HttpError(415,'Send a multipart video upload.');
    const body=await readBody(request,limit+1024*1024);
    let form;try{form=await new Request(request.url,{method:'POST',headers:{'Content-Type':request.headers.get('content-type')},body}).formData();}catch{throw new HttpError(400,'The upload was interrupted or incomplete. Please retry.');}const file=form.get('video');
    if(!file||typeof file.arrayBuffer!=='function'||!file.size||file.size>limit)throw new HttpError(422,'Choose a supported video up to 50 MB.');
    const buffer=Buffer.from(await file.arrayBuffer());
    return await convertVideo(buffer,file.name,async(output,bytes)=>{
      const id=randomUUID(),directory=path.join(dataDirectory(),'uploads');await mkdir(directory,{recursive:true});let filename;
      for(let attempt=0;attempt<20;attempt++){filename=uniqueMediaName(file.name,'mp4');try{await copyFile(output,path.join(directory,filename),constants.COPYFILE_EXCL);break;}catch(e){if(e.code!=='EEXIST'||attempt===19)throw e;}}
      const url='/media/'+filename;
      try{database().prepare('INSERT INTO media(id,filename,url,original_name,mime,bytes,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)').run(id,filename,url,String(file.name).slice(0,250),'video/mp4',bytes,actor.id,new Date().toISOString());}catch(error){await unlink(path.join(directory,filename));throw error;}
      return NextResponse.json({id,url,mime:'video/mp4',bytes},{status:201});
    });
  }catch(error){return apiError(error);}
}
