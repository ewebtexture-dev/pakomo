import {database} from '@/server/database';
import { readFile } from 'node:fs/promises';
import {stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {Readable} from 'node:stream';
import path from 'node:path';
import {dataDirectory} from '@/server/data-directory';
export const runtime='nodejs';
export async function GET(request,{params}) {
  let {filename}=await params;
  if(!/^[a-z0-9][a-z0-9-]{0,150}\.(jpg|png|webp|pdf|mp4|webm)$/.test(filename))return new Response('Not found',{status:404});
  try{
    const alias=database().prepare('SELECT m.filename FROM media_aliases a JOIN media m ON m.id=a.media_id WHERE a.filename=?').get(filename);if(alias)filename=alias.filename;
    if(/\.(mp4|webm)$/.test(filename)) {
      const target=path.join(dataDirectory(),'uploads',filename),{size}=await stat(target);
      const headers={'Content-Type':filename.endsWith('.mp4')?'video/mp4':'video/webm','Accept-Ranges':'bytes','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'};
      const range=request.headers.get('range');let start=0,end=size-1;
      if(range){const match=/^bytes=(\d*)-(\d*)$/.exec(range);if(!match||(!match[1]&&!match[2]))return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
        start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
        if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size)return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
      }
      const stream=Readable.toWeb(createReadStream(target,{start,end}));
      return new Response(/** @type {ReadableStream<Uint8Array>} */(stream),{status:range?206:200,headers:{...headers,'Content-Length':String(end-start+1),...(range?{'Content-Range':`bytes ${start}-${end}/${size}`}:{})}});
    }
    const file=await readFile(path.join(dataDirectory(),'uploads',filename));
    const ext=filename.split('.').pop();
    return new Response(file,{headers:{'Content-Type':ext==='pdf'?'application/pdf':ext==='jpg'?'image/jpeg':'image/'+ext,...(ext==='pdf'?{'Content-Disposition':'attachment; filename="brochure.pdf"'}:{}),'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
  }catch{return new Response('Not found',{status:404});}
}
