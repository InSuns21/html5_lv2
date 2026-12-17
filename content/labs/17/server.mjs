import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const files=Object.fromEntries(await Promise.all(['history.html','history.js','location.html','location.js'].map(async file=>[file,await readFile(new URL(file,import.meta.url),'utf8')])));
const routes=new Map([
 ['/history','history.html'], ['/history.js','history.js'], ['/location.js','location.js'],
 ['/location-a','location.html'], ['/location-b?q=7','location.html'], ['/location-c?q=9','location.html']
]);
const policy="default-src 'none'; script-src 'self'; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
export async function startHistoryLab({port=4187}={}){
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('invalid port');
 let origin;
 const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
  const send=(status,body,type='text/plain; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':policy});res.end(body);};
  if(!origin||req.headers.host!==new URL(origin).host)return send(421,'Unexpected Host');
  if(req.method!=='GET')return send(405,'Method not allowed');
  const file=routes.get(req.url);if(!file)return send(404,'Not found');
  return send(200,files[file],file.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
 });
 server.maxConnections=32;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
 origin='http://'+HOST+':'+server.address().port;
 let closing;
 return {origin,close(){return closing??=new Promise(resolve=>{server.close(()=>resolve());server.closeAllConnections();});}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startHistoryLab();console.log('History lab: '+lab.origin+'/history; Location lab: '+lab.origin+'/location-a (Ctrl+C to stop)');
 const shutdown=()=>lab.close();process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
