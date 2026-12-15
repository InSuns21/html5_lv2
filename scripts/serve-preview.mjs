import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve,relative,isAbsolute,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../.build/site/',import.meta.url)), port=Number(process.env.PORT??4173);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
createServer(async(req,res)=>{
 try{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname)), rel=relative(root,file);
  if(rel.startsWith('..')||isAbsolute(rel)||!Object.hasOwn(types,extname(file))){res.writeHead(404).end();return;}
  const content=await readFile(file);
  res.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:'+port));
