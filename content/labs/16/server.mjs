import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const files=Object.fromEntries(await Promise.all(['parent.html','parent.js','child.html','child.js'].map(async file=>[file,await readFile(new URL(file,import.meta.url),'utf8')])));
const stop=server=>new Promise(resolve=>{server.close(()=>resolve());server.closeAllConnections();});
export async function startMessagingLab({portA=4185,portB=4186}={}){
 if(![portA,portB].every(p=>Number.isInteger(p)&&p>=0&&p<=65535)||(portA!==0&&portA===portB))throw Error('invalid ports');
 let origins=[];const servers=[];
 function handle(index,req,res){
  const own=origins[index],peer=origins[1-index];
  const common={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
  const send=(status,body,type='text/plain; charset=utf-8',extra={})=>{res.writeHead(status,{...common,'Content-Type':type,...extra});res.end(body);};
  if(!own||req.headers.host!==new URL(own).host)return send(421,'Unexpected Host');
  if(req.method!=='GET')return send(405,'Method not allowed');
  const route=req.url,main=index===0;
  if(main&&route==='/parent.js')return send(200,files['parent.js'],'text/javascript; charset=utf-8');
  if(!main&&route==='/child.js')return send(200,files['child.js'],'text/javascript; charset=utf-8');
  if((main&&route==='/')||(!main&&['/child','/popup'].includes(route))){
   const policy="default-src 'none'; script-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-src "+(main?peer:"'none'")+"; frame-ancestors "+(!main&&route==='/child'?peer:"'none'");
   return send(200,files[main?'parent.html':'child.html'].replace('__PEER__',peer),'text/html; charset=utf-8',{'Content-Security-Policy':policy});
  }
  return send(404,'Not found');
 }
 try{
  for(const [index,port] of [portA,portB].entries()){
   const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>handle(index,req,res));server.maxConnections=32;servers.push(server);
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
  }
  origins=servers.map(server=>'http://'+HOST+':'+server.address().port);
 }catch(error){await Promise.all(servers.filter(s=>s.listening).map(stop));throw error;}
 let closing;return {originA:origins[0],originB:origins[1],close(){return closing??=Promise.all(servers.map(stop));}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startMessagingLab();console.log('Messaging lab: '+lab.originA+' (peer '+lab.originB+', dedicated profile; Ctrl+C to stop)');
 const shutdown=()=>lab.close();process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
