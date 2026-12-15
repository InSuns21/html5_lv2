import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { resolve,relative,isAbsolute,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=await realpath(fileURLToPath(new URL('../.build/site/',import.meta.url))), port=Number(process.env.PORT??4173);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid preview port');
const hosts=new Set([`127.0.0.1:${port}`,`localhost:${port}`]);
const inside=file=>{const rel=relative(root,file);return rel&&!rel.startsWith('..')&&!isAbsolute(rel);};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
createServer(async(req,res)=>{
 try{
  if(!hosts.has(req.headers.host)){res.writeHead(421).end();return;}
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname)), rel=relative(root,file);
  if(rel.startsWith('..')||isAbsolute(rel)||!Object.hasOwn(types,extname(file))){res.writeHead(404).end();return;}
  const actual=await realpath(file);
  if(!inside(actual)||!(await stat(actual)).isFile()){res.writeHead(404).end();return;}
  const content=await readFile(actual);
  res.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:'+port));
