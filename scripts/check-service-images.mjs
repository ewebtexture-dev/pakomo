import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
import sharp from 'sharp';
const directory=fs.mkdtempSync(path.resolve('.data/service-image-test-'));
const source=new DatabaseSync(path.resolve('.data/website.sqlite'),{readOnly:true});
source.exec("VACUUM INTO '"+path.join(directory,'website.sqlite').replaceAll("'","''")+"'");source.close();
const db=new DatabaseSync(path.join(directory,'website.sqlite'));
const owner=db.prepare("SELECT id FROM admins WHERE email=? AND active=1").get('juhityagi09@gmail.com');assert.ok(owner);
const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(createHash('sha256').update(token).digest('hex'),owner.id,Date.now()+3600000);
const base='http://127.0.0.1:3118',log=fs.openSync(path.join(directory,'server.log'),'w');
const child=spawn(process.execPath,['node_modules/next/dist/bin/next',process.argv.includes('--dev')?'dev':'start','-p','3118'],{env:{...process.env,DATA_DIRECTORY:directory,SITE_URL:base},windowsHide:true,stdio:['ignore',log,log]});
async function request(route,method='GET',body){return fetch(base+route,{method,headers:{Origin:base,Connection:'close',Cookie:'pakmoo_session='+token,...(body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{})},...(body?{body:body instanceof FormData?body:JSON.stringify(body)}:{}),redirect:'manual',signal:AbortSignal.timeout(process.argv.includes('--dev')?300000:90000)});}
const images=html=>[...html.matchAll(/<img\b[^>]*\bsrc="([^\"]+)"/g)].map(match=>match[1]);
async function save(record){const response=await request('/api/admin/content'+(record.id?'/'+record.id:''),record.id?'PUT':'POST',record);assert.equal(response.status,record.id?200:201,await response.clone().text());return (await response.json()).record;}
try{
 let ready=false;for(let i=0;i<120;i++){if(child.exitCode!==null)throw Error('Test server exited');try{if((await request('/api/auth/session')).status===200){ready=true;break;}}catch{}await new Promise(resolve=>setTimeout(resolve,500));}assert.ok(ready);
 const uploaded=[];
 for(const color of ['red','blue']){const bytes=await sharp({create:{width:160,height:120,channels:3,background:color}}).png().toBuffer();const form=new FormData();form.set('image',new Blob([bytes],{type:'image/png'}),'service-'+color+'.png');const response=await request('/api/admin/uploads','POST',form);assert.equal(response.status,201,await response.clone().text());uploaded.push((await response.json()).url);}
 const [featured,detail]=uploaded;
 const payload={title:'Service image check',desc:'Card description',link:'/services/content-image-check',image:featured,image_alt:'Featured marker',detail_image:detail,detail_image_alt:'Content marker',body:'<p>Details content</p>'};
 let custom=await save({kind:'service',key:'content-image-check',slug:'content-image-check',title:payload.title,status:'published',enabled:true,payload});
 assert.equal(custom.payload.image,featured);assert.equal(custom.payload.detail_image,detail);
 if(!process.argv.includes('--dev'))for(const route of ['/admin/catalog/services/new','/admin/catalog/services/'+custom.id])assert.equal((await request(route)).status,200,'Admin add/edit form '+route);
 let response=await request('/services/content-image-check');assert.equal(response.status,200);let rendered=images(await response.text());assert.ok(rendered.includes(detail));assert.ok(!rendered.includes(featured),'Featured image must not render in custom details');
 response=await request('/services');assert.equal(response.status,200);rendered=images(await response.text());assert.ok(rendered.includes(featured));assert.ok(!rendered.includes(detail),'Details image must not render in listing');
 const records=(await(await request('/api/admin/content?kind=service')).json()).records;
 const slugs=['manufacture','calibration','maintenance','documentation','instrument','support','installation','consultation'];
 for(const slug of slugs){let record=records.find(row=>row.slug===slug);assert.ok(record,'Existing service '+slug);record=await save({...record,status:'published',enabled:true,payload:{...record.payload,image:featured,detail_image:detail,detail_image_alt:'Content marker'}});const page=await request('/services/'+slug);assert.equal(page.status,200);const html=await page.text();const sources=images(html);assert.ok(sources.includes(detail),slug+' uses details image');assert.ok(!sources.includes(featured),slug+' must not use featured image');assert.ok(html.includes('alt="Content marker"'));}
 const invalid=await request('/api/admin/content/'+custom.id,'PUT',{...custom,payload:{...custom.payload,detail_image:'javascript:alert(1)'}});assert.equal(invalid.status,422);
 custom=await save({...custom,payload:{...custom.payload,detail_image:'',detail_image_alt:''}});rendered=images(await(await request('/services/content-image-check')).text());assert.ok(!rendered.includes(featured),'Removing details image must never use featured image');
 assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 fs.writeFileSync('.data/service-image-test-result.json',JSON.stringify({directory,featured,detail,existingServices:slugs.length}));
 console.log('PASS: two image uploads, separate saved fields, listing/details isolation, all eight existing service pages, new service, removal fallback, alt text and unsafe URL rejection.');
}finally{if(child.exitCode===null){const exited=new Promise(resolve=>child.once('exit',resolve));child.kill();await exited;}fs.closeSync(log);db.close();}
