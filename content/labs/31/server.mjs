import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const assets=new Map(await Promise.all([
 ['/', 'index.html','text/html; charset=utf-8'],
 ['/app.js','app.js','text/javascript; charset=utf-8'],
 ['/worker.js','worker.js','text/javascript; charset=utf-8'],
 ['/style.css','style.css','text/css; charset=utf-8']
].map(async ([route,file,type])=>[route,{body:await readFile(new URL(file,import.meta.url),'utf8'),type}])));
export async function startWorkerLab({port=4195}={}){
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('invalid port');
 const sockets=new Set();let origin;
 const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; worker-src 'self'; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
  const send=(status,body='',type='text/plain; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type,'Content-Length':Buffer.byteLength(body)});res.end(body);};
  if(!origin||req.headers.host!==new URL(origin).host){send(421,'Unexpected Host');return;}
  if(req.headers.origin!==undefined&&req.headers.origin!==origin){send(403,'Unexpected Origin');return;}
  if(req.headers['sec-fetch-site']&& !['same-origin','none'].includes(req.headers['sec-fetch-site'])){send(403,'Unexpected site');return;}
  if(req.method!=='GET'){send(405,'Method not allowed');return;}
  const asset=assets.get(req.url);if(asset){send(200,asset.body,asset.type);return;}
  send(404,'Not found');
 });
 server.maxConnections=32;server.keepAliveTimeout=1000;server.setTimeout(5000,socket=>socket.destroy());
 server.on('connection',socket=>{sockets.add(socket);socket.once('close',()=>sockets.delete(socket));});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
 origin='http://'+HOST+':'+server.address().port;
 let closing;return {origin,close(){return closing??=new Promise(resolve=>{for(const socket of sockets)socket.destroy();server.close(resolve);});}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startWorkerLab();
 console.log('Worker lab: '+lab.origin+'\nUse a dedicated browser profile. Ctrl+C to stop.');
 const shutdown=()=>lab.close();process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
