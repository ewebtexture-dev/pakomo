import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {requireAdmin,readBody,apiError,HttpError} from '@/server/http';
import {dataDirectory} from '@/server/data-directory';
import {uniqueMediaName} from '@/server/media-names';
import {database} from '@/server/database';
export const runtime='nodejs';
const limit=50*1024*1024;
export async function POST(request) {
  try {
    const actor=await requireAdmin(request);
    if(!request.headers.get('content-type')?.startsWith('multipart/form-data;'))throw new HttpError(415,'Send a multipart video upload.');
    const body=await readBody(request,limit+1024*1024);
    const form=await new Request(request.url,{method:'POST',headers:{'Content-Type':request.headers.get('content-type')},body}).formData(),file=form.get('video');
    if(!file||typeof file.arrayBuffer!=='function'||!file.size||file.size>limit)throw new HttpError(422,'Choose an MP4 or WebM video up to 50 MB.');
    const buffer=Buffer.from(await file.arrayBuffer());
    const mp4=/\.mp4$/i.test(file.name)&&buffer.toString('ascii',4,8)==='ftyp'&&/^(isom|iso[2-9]|mp4[12]|avc1|M4V |MSNV)/.test(buffer.toString('ascii',8,12));
    const webm=/\.webm$/i.test(file.name)&&buffer.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]))&&buffer.subarray(0,4096).includes(Buffer.from('webm'));
    if(!mp4&&!webm)throw new HttpError(422,'Only valid MP4 and WebM video files are allowed.');
    const ext=mp4?'mp4':'webm',id=randomUUID(),directory=path.join(dataDirectory(),'uploads');
    await mkdir(directory,{recursive:true});
    let filename;
    for(let attempt=0;attempt<20;attempt++){filename=uniqueMediaName(file.name,ext);try{await writeFile(path.join(directory,filename),buffer,{flag:'wx'});break;}catch(e){if(e.code!=='EEXIST'||attempt===19)throw e;}}
    const url='/media/'+filename;
    database().prepare('INSERT INTO media(id,filename,url,original_name,mime,bytes,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)').run(id,filename,url,String(file.name).slice(0,250),'video/'+ext,buffer.length,actor.id,new Date().toISOString());
    return NextResponse.json({id,url},{status:201});
  }catch(error){return apiError(error);}
}
