// Shared by the checks: a small web server and a browser. Usage: node check-*.mjs <folder written by build.mjs>
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
export const OUT=path.resolve(process.argv[2]||'out');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml','.css':'text/css'};
export function serve(roots){ // {old:[dirs],new:[dirs]}
  return new Promise(ok=>{const s=http.createServer((q,r)=>{const m=decodeURIComponent(q.url.split('?')[0]).match(/^\/(\w+)\/(.*)$/);let f;if(m&&roots[m[1]])f=roots[m[1]].map(d=>path.join(d,m[2]||'index.html')).find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());
    if(!f){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1',()=>ok({s,url:'http://127.0.0.1:'+s.address().port}))})}
export const launch=()=>chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--no-zygote','--disable-gpu','--headless=new']});
