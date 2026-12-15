import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {WebSocketServer,WebSocket} from 'ws';

const HOST='127.0.0.1';
const JSON_BODY=JSON.stringify({message:'fixture',value:42});
const LIMIT=16;
const source=await readFile(new URL('./demo.js',import.meta.url),'utf8');
const frameSource=await readFile(new URL('./frame.js',import.meta.url),'utf8');

function send(res,status,body='',headers={}){
 res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});
 res.end(body);
}
function closeServer(server){
 return new Promise(resolve=>{
  server.close(()=>resolve());
  server.closeAllConnections();
 });
}
async function listen(server,port){
 return new Promise((resolve,reject)=>{
  server.once('error',reject);
  server.listen(port,HOST,()=>{server.off('error',reject);resolve();});
 });
}
function page(peer){
 return '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>通信実験</title><meta name="peer" content="'+peer+'"><h1>ローカル通信実験</h1><p>現在のページとは別ポートのオリジンを使います。実行前に結果を予測し、開発者ツールのネットワーク欄でも確認してください。</p><p>通信先: '+peer+'</p><div><button data-run="same">同一オリジンXHR</button> <button data-run="allow">CORS許可</button> <button data-run="deny">CORS拒否</button> <button data-run="preflight">プリフライト</button> <button data-run="status">HTTP 404</button> <button data-run="ws">WebSocket</button> <button data-run="sse">SSE</button> <button data-run="frame">postMessage</button></div><p id="state" role="status">未実行</p><pre id="output" role="log"></pre><div id="frames"></div><button id="reset">初期化</button><script src="/demo.js"></script></html>';
}
function csp(peer,own){
 return "default-src 'none'; script-src 'self'; connect-src 'self' "+peer+" "+own.replace('http:','ws:')+" "+peer.replace('http:','ws:')+"; frame-src "+peer+"; frame-ancestors "+peer+"; base-uri 'none'; form-action 'none'";
}

export async function startFixtures({portA=4180,portB=4181}={}){
 if(![portA,portB].every(p=>Number.isInteger(p)&&p>=0&&p<=65535)||(portA!==0&&portA===portB))throw new Error('two distinct ports required');
 const servers=[],sockets=new Set(),streams=new Set(),wss=new WebSocketServer({noServer:true,maxPayload:1024,perMessageDeflate:false,clientTracking:true});
 let origins=[];
 const allowed=origin=>origins.includes(origin);
 const request=(index,req,res)=>{
  const own=origins[index],peer=origins[1-index];
  if(!own||req.headers.host!==new URL(own).host){send(res,421,'Unexpected Host');return;}
  const path=req.url;
  const cors=(path==='/api/cors/allow'||path==='/api/sse')&&allowed(req.headers.origin);
  const headers={...(cors?{'Access-Control-Allow-Origin':req.headers.origin}:{}),'Vary':'Origin'};
  if(req.method==='OPTIONS'){
   if(path!=='/api/cors/allow'||!cors||req.headers['access-control-request-method']!=='GET'||String(req.headers['access-control-request-headers']??'').toLowerCase()!=='x-fixture'){send(res,403,'Preflight denied',headers);return;}
   send(res,204,'',{...headers,'Access-Control-Allow-Methods':'GET','Access-Control-Allow-Headers':'X-Fixture','Access-Control-Max-Age':'0'});return;
  }
  if(req.method!=='GET'){send(res,405,'Method not allowed',{'Allow':'GET, OPTIONS'});return;}
  if(path==='/'||path==='/frame'){
   const body=path==='/'?page(peer):'<!doctype html><html lang="ja"><meta charset="utf-8"><title>別オリジンフレーム</title><meta name="peer" content="'+peer+'"><p>別オリジンの固定フレーム</p><script src="/frame.js"></script></html>';
   send(res,200,body,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp(peer,own),'Referrer-Policy':'no-referrer'});return;
  }
  if(path==='/demo.js'||path==='/frame.js'){send(res,200,path==='/demo.js'?source:frameSource,{'Content-Type':'text/javascript; charset=utf-8'});return;}
  if(['/api/json','/api/cors/allow','/api/cors/deny'].includes(path)){
   send(res,200,JSON_BODY,{'Content-Type':'application/json; charset=utf-8','X-Fixture':'fixed',...headers,...(cors?{'Access-Control-Expose-Headers':'X-Fixture'}:{})});return;
  }
  if(path==='/api/status/404'||path==='/api/status/503'){
   send(res,Number(path.slice(-3)),JSON.stringify({message:'fixture error'}),{'Content-Type':'application/json; charset=utf-8'});return;
  }
  if(path==='/api/sse'){
   if(streams.size>=LIMIT){send(res,503,'Too many streams',headers);return;}
   res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});
   res.flushHeaders();
   let n=0;
   const timer=setInterval(()=>{
    n++;res.write('id: '+n+'\ndata: event-'+n+'\n\n');
    if(n===3){clearInterval(timer);res.end();}
   },100);
   const dispose=()=>{clearInterval(timer);streams.delete(res);};
   streams.add(res);res.once('close',dispose);return;
  }
  send(res,404,'Not found');
 };
 try{
  for(let i=0;i<2;i++){
   const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>request(i,req,res));
   server.maxConnections=64;
   server.on('connection',socket=>{sockets.add(socket);socket.once('close',()=>sockets.delete(socket));});
   server.on('upgrade',(req,socket,head)=>{
    if(req.url!=='/ws'||req.headers.host!==new URL(origins[i]).host||!allowed(req.headers.origin)||wss.clients.size>=LIMIT){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');return;}
    wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));
   });
   servers.push(server);
  }
  wss.on('connection',ws=>{
   const timer=setTimeout(()=>ws.terminate(),10000);
   ws.on('error',()=>ws.terminate());
   ws.once('close',()=>clearTimeout(timer));
   ws.on('message',(data,binary)=>{
    if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<=4096)ws.send(data,{binary});
    else ws.terminate();
   });
  });
  await listen(servers[0],portA);await listen(servers[1],portB);
  origins=servers.map(server=>'http://'+HOST+':'+server.address().port);
 }catch(error){for(const socket of sockets)socket.destroy();await Promise.all(servers.filter(s=>s.listening).map(closeServer));wss.close();throw error;}
 let closing;
 return {originA:origins[0],originB:origins[1],close(){
  if(!closing){
   for(const res of streams)res.destroy();
   for(const ws of wss.clients)ws.terminate();
   for(const socket of sockets)socket.destroy();
   closing=Promise.all(servers.map(closeServer)).then(()=>new Promise(resolve=>wss.close(()=>resolve())));
  }
  return closing;
 }};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const fixtures=await startFixtures();
 console.log('Fixture A: '+fixtures.originA+'\nFixture B: '+fixtures.originB);
 const shutdown=async()=>{await fixtures.close();};
 process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
