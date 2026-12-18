import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {WebSocketServer,WebSocket} from 'ws';
const HOST='127.0.0.1';
const assets=new Map(await Promise.all([
 ['/', 'index.html','text/html; charset=utf-8'],
 ['/socket.js','socket.js','text/javascript; charset=utf-8'],
 ['/style.css','style.css','text/css; charset=utf-8']
].map(async ([route,file,type])=>[route,{body:await readFile(new URL(file,import.meta.url),'utf8'),type}])));
export async function startSocketLab({port=4192}={}){
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('invalid port');
 const wss=new WebSocketServer({noServer:true,maxPayload:64,perMessageDeflate:false});
 const sockets=new Set();let origin;
 const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src "+origin?.replace('http:','ws:')+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
  const send=(status,body,type='text/plain; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type,'Content-Length':Buffer.byteLength(body)});res.end(body);};
  if(!origin||req.headers.host!==new URL(origin).host){send(421,'Unexpected Host');return;}
  if(req.method!=='GET'){send(405,'Method not allowed');return;}
  const asset=assets.get(req.url);if(!asset){send(404,'Not found');return;}
  send(200,asset.body,asset.type);
 });
 server.maxConnections=32;
 server.on('connection',socket=>{sockets.add(socket);socket.once('close',()=>sockets.delete(socket));});
 server.on('upgrade',(req,socket,head)=>{
  if(!origin||req.url!=='/ws'||req.headers.host!==new URL(origin).host||req.headers.origin!==origin||wss.clients.size>=8){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');return;}
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));
 });
 wss.on('connection',ws=>{
  const timer=setTimeout(()=>ws.terminate(),10000);
  ws.once('close',()=>clearTimeout(timer));ws.on('error',()=>ws.terminate());
  ws.on('message',(data,binary)=>{
   const bytes=Buffer.from(data);
   const allowed=binary?(bytes.equals(Buffer.from([1,2,3]))||bytes.equals(Buffer.from([4,5,6]))):bytes.equals(Buffer.from('地図'));
   if(!allowed){ws.close(1008,'fixed payload only');return;}
   if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<128)ws.send(bytes,{binary});else ws.terminate();
  });
 });
 try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});origin='http://'+HOST+':'+server.address().port;}
 catch(error){wss.close();throw error;}
 let closing;
 return {origin,close(){return closing??=new Promise(resolve=>{for(const ws of wss.clients)ws.terminate();for(const socket of sockets)socket.destroy();server.close(()=>wss.close(()=>resolve()));});}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startSocketLab();
 console.log('WebSocket lab: '+lab.origin+'\nUse a dedicated browser profile. Ctrl+C to stop.');
 const shutdown=()=>lab.close();process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
