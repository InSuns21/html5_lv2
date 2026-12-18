import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const MAX_BODY=8192;
const assets=new Map(await Promise.all([
 ['/', 'index.html','text/html; charset=utf-8'],
 ['/xhr.js','xhr.js','text/javascript; charset=utf-8'],
 ['/style.css','style.css','text/css; charset=utf-8']
].map(async ([route,file,type])=>[route,{body:await readFile(new URL(file,import.meta.url),'utf8'),type}])));
function stop(server){return new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
export async function startXhrLab({portA=4190,portB=4191}={}){
 if(![portA,portB].every(p=>Number.isInteger(p)&&p>=0&&p<=65535)||(portA!==0&&portA===portB))throw Error('two distinct ports required');
 const servers=[],origins=[];
 try{
  for(const [index,port] of [portA,portB].entries()){
   const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
    const own=origins[index],peer=origins[1-index];
    const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self' "+peer+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
    function send(status,body,type='text/plain; charset=utf-8',extra={}){
     if(res.destroyed||res.writableEnded)return;
     res.writeHead(status,{...headers,'Content-Type':type,'Content-Length':Buffer.byteLength(body),...extra});res.end(body);
    }
    const json=(status,data,extra={})=>send(status,JSON.stringify(data),'application/json; charset=utf-8',{'X-Lab':'fixed',...extra});
    if(!own||!peer||req.headers.host!==HOST+':'+server.address().port){send(421,'Unexpected Host');return;}
    if(req.method==='POST'&&req.url==='/api/upload'){
     if(req.headers.origin&&req.headers.origin!==own){send(403,'Unexpected Origin');return;}
     if(req.headers['content-type']!=='application/octet-stream'){send(415,'Expected octet stream');return;}
     if(Number(req.headers['content-length'])>MAX_BODY){send(413,'Body too large','text/plain; charset=utf-8',{'Connection':'close'});return;}
     let bytes=0,valid=true,rejected=false;
     req.on('data',chunk=>{
      if(rejected)return;
      bytes+=chunk.length;
      if(bytes>MAX_BODY){rejected=true;send(413,'Body too large','text/plain; charset=utf-8',{'Connection':'close'});return;}
      if(chunk.some(n=>n!==65))valid=false;
     });
     req.on('end',()=>{if(!rejected){if(!valid||bytes!==4096)send(400,'Expected fixed synthetic payload');else json(200,{bytes});}});
     req.on('error',()=>res.destroy());
     return;
    }
    if(req.method!=='GET'){send(405,'Method not allowed');return;}
    const file=assets.get(req.url);
    if(file){send(200,req.url==='/'?file.body.replace('{{PEER}}',peer):file.body,file.type);return;}
    if(req.url==='/api/json'){json(200,{value:42});return;}
    if(req.url==='/api/status/404'){json(404,{message:'not found'});return;}
    if(req.url==='/api/slow'){
     const timer=setTimeout(()=>json(200,{value:42}),750);
     res.once('close',()=>clearTimeout(timer));return;
    }
    if(req.url==='/api/cors/allow'){
     json(200,{value:42},req.headers.origin===peer?{'Access-Control-Allow-Origin':peer,'Access-Control-Expose-Headers':'X-Lab','Vary':'Origin'}:{'Vary':'Origin'});return;
    }
    if(req.url==='/api/cors/deny'){json(200,{value:42});return;}
    send(404,'Not found');
   });
   server.maxConnections=32;servers.push(server);
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
   origins.push('http://'+HOST+':'+server.address().port);
  }
 }catch(error){await Promise.all(servers.filter(s=>s.listening).map(stop));throw error;}
 let closing;
 return {originA:origins[0],originB:origins[1],close(){return closing??=Promise.all(servers.map(stop));}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startXhrLab();
 console.log('XHR A: '+lab.originA+'\nXHR B: '+lab.originB+'\nUse a dedicated browser profile. Ctrl+C to stop.');
 const shutdown=()=>lab.close();
 process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
