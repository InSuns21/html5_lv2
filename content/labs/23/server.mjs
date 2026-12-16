import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const assets=new Map(await Promise.all([
 ['/', 'index.html','text/html; charset=utf-8'],
 ['/frame','frame.html','text/html; charset=utf-8'],
 ['/storage.js','storage.js','text/javascript; charset=utf-8']
].map(async ([route,file,type])=>[route,{body:await readFile(new URL(file,import.meta.url)),type}])));
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; frame-src 'self'; frame-ancestors 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'"};
function stop(server){return new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
export async function startStorageLab({portA=4182,portB=4183}={}){
 if(![portA,portB].every(p=>Number.isInteger(p)&&p>=0&&p<=65535)||(portA!==0&&portA===portB))throw Error('two distinct ports required');
 const servers=[];
 try{
  for(const port of [portA,portB]){
   const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
    const send=(status,body,type='text/plain; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type});res.end(body);};
    if(req.headers.host!==HOST+':'+server.address().port){send(421,'Unexpected Host');return;}
    if(req.method!=='GET'){send(405,'Method not allowed');return;}
    const file=assets.get(req.url);
    if(!file){send(404,'Not found');return;}
    send(200,file.body,file.type);
   });
   server.maxConnections=32;servers.push(server);
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
  }
 }catch(error){await Promise.all(servers.filter(s=>s.listening).map(stop));throw error;}
 const origins=servers.map(s=>'http://'+HOST+':'+s.address().port);
 let closing;
 return {originA:origins[0],originB:origins[1],close(){return closing??=Promise.all(servers.map(stop));}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startStorageLab();
 console.log('Storage A: '+lab.originA+'\nStorage B: '+lab.originB+'\nUse a dedicated browser profile. Ctrl+C to stop.');
 const shutdown=()=>lab.close();
 process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
