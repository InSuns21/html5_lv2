import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const assets=new Map(await Promise.all([
 ['/', 'index.html','text/html; charset=utf-8'],
 ['/idb.js','idb.js','text/javascript; charset=utf-8']
].map(async ([route,file,type])=>[route,{body:await readFile(new URL(file,import.meta.url)),type}])));
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; frame-ancestors 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'"};
export async function startIndexedDBLab({port=4184}={}){
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('valid port required');
 const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
  const send=(status,body,type='text/plain; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type});res.end(body);};
  if(req.headers.host!==HOST+':'+server.address().port){send(421,'Unexpected Host');return;}
  if(req.method!=='GET'){send(405,'Method not allowed');return;}
  const file=assets.get(req.url);
  if(!file){send(404,'Not found');return;}
  send(200,file.body,file.type);
 });
 server.maxConnections=32;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
 let closing;
 return {origin:'http://'+HOST+':'+server.address().port,close(){return closing??=new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startIndexedDBLab();
 console.log('IndexedDB lab: '+lab.origin+'\nUse a dedicated browser profile. Ctrl+C to stop.');
 const shutdown=()=>lab.close();
 process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
