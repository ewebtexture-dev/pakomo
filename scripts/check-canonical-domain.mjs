import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import http from 'node:http';

const directory=fs.mkdtempSync(path.resolve('.data/canonical-domain-test-'));
const source=new DatabaseSync(path.resolve('.data/website.sqlite'),{readOnly:true});
source.exec("VACUUM INTO '"+path.join(directory,'website.sqlite').replaceAll("'","''")+"'");
source.close();
const base='http://127.0.0.1:3114';
const log=fs.openSync(path.join(directory,'server.log'),'w');
const child=spawn(process.execPath,['node_modules/next/dist/bin/next',process.argv.includes('--production')?'start':'dev','-p','3114'],{
  env:{...process.env,DATA_DIRECTORY:directory,SITE_URL:base},windowsHide:true,stdio:['ignore',log,log],
});
// Use the native client so the Host header reaches Next.js unchanged.
const request=(url,host,method='GET')=>new Promise((resolve,reject)=>{
  const req=http.request(base+url,{method,headers:{Host:host}},response=>{
    response.resume();
    response.once('end',()=>resolve({status:response.statusCode,headers:{get:name=>response.headers[name.toLowerCase()]}}));
  });
  req.setTimeout(90000,()=>req.destroy(Error('Request timed out')));
  req.once('error',reject);
  req.end();
});
try {
  let ready=false;
  for(let i=0;i<120;i++){
    if(child.exitCode!==null)throw Error('Test server exited; see '+directory+'/server.log');
    try {if((await request('/api/auth/session','localhost:3114')).status===401){ready=true;break;}}catch{}
    await new Promise(resolve=>setTimeout(resolve,500));
  }
  assert.ok(ready,'Test server must start');
  const paths=['/','/products','/products/category/paper%26packaging','/blog/example?utm_source=www&q=a%26b&tag=one&tag=two',
    '/gallery/example','/sitemap.xml','/robots.txt','/media/example.mp4','/_next/static/example.js','/favicon.ico','/admin','/api/admin/videos'];
  for(const pathname of paths){
    for(const method of ['GET','HEAD']){
      const response=await request(pathname,'www.pakmoo.in',method);
      assert.equal(response.status,301,method+' '+pathname);
      assert.equal(new URL(response.headers.get('location')).href,new URL('https://pakmoo.in'+pathname).href,pathname);
    }
  }
  assert.equal((await request('/api/admin/videos','www.pakmoo.in','POST')).status,301);
  const trailing=await request('/products/?ref=www','www.pakmoo.in');
  assert.equal(trailing.status,301,'www redirect precedes slash normalization');
  assert.equal(trailing.headers.get('location'),'https://pakmoo.in/products?ref=www');
  const canonicalSlash=await request('/products/?ref=www','pakmoo.in');
  assert.equal(canonicalSlash.status,308);
  assert.equal(new URL(canonicalSlash.headers.get('location'),base).pathname,'/products');
  for(const host of ['pakmoo.in','localhost:3114','wwwXpakmooXin']){
    assert.equal((await request('/api/auth/session',host)).status,401,'No www redirect for '+host);
  }
  console.log('PASS: www 301 for pages, static assets, media, admin/API, GET/HEAD/POST, encoded paths and query parameters; slash normalization, exact host matching and no canonical redirect loop.');
} finally {
  if(child.exitCode===null){const exited=new Promise(resolve=>child.once('exit',resolve));child.kill();await exited;}
  fs.closeSync(log);
}
