// Local GitHub Pages subpath simulation, not a production server.
import {createServer} from 'node:http';
import {readFile,realpath,stat} from 'node:fs/promises';
import {resolve,relative,isAbsolute,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=await realpath(fileURLToPath(new URL('../dist/',import.meta.url))),port=4174,prefix='/html5_lv2/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:'+port){res.writeHead(421).end();return;}
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(!pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  const file=await realpath(resolve(root,pathname.slice(prefix.length)||'index.html')),rel=relative(root,file);
  if(!rel||rel.startsWith('..')||isAbsolute(rel)||!Object.hasOwn(types,extname(file))||!(await stat(file)).isFile()){res.writeHead(404).end();return;}
  const content=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('Public preview: http://127.0.0.1:4174/html5_lv2/'));
