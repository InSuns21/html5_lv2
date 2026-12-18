import {createServer as httpServer,get as httpGet} from 'node:http';
import {createServer as httpsServer,get as httpsGet} from 'node:https';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const assets=new Map(await Promise.all([['/','index.html','text/html; charset=utf-8'],['/observe.js','observe.js','text/javascript; charset=utf-8'],['/style.css','style.css','text/css; charset=utf-8']].map(async ([route,file,type])=>[route,{body:await readFile(new URL(file,import.meta.url),'utf8'),type}])));
const stop=server=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
export async function startSecurityLab({httpPort=4250,httpsPort=4251}={}){
 if(![httpPort,httpsPort].every(p=>Number.isInteger(p)&&p>=0&&p<=65535)||(httpPort!==0&&httpPort===httpsPort))throw Error('two distinct ports required');
 const dir=await mkdtemp(join(tmpdir(),'html5-lab35-')),servers=[];
 let cert,closing;
 try{
  const keyPath=join(dir,'key.pem'),certPath=join(dir,'cert.pem');
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',keyPath,'-out',certPath,'-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1'],{stdio:'ignore',timeout:15000});
  const key=await readFile(keyPath);cert=await readFile(certPath);
  const handle=(req,res)=>{
   const common={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'",'Permissions-Policy':'geolocation=(), camera=(), microphone=()'};
   const send=(status,body='',type='text/plain; charset=utf-8')=>{res.writeHead(status,{...common,'Content-Type':type,'Content-Length':Buffer.byteLength(body)});res.end(body);};
   const own=(req.socket.encrypted?'https:':'http:')+'//'+HOST+':'+req.socket.localPort;
   if(req.headers.host!==HOST+':'+req.socket.localPort){send(421,'Unexpected Host');return;}
   if(req.headers.origin&&req.headers.origin!==own){send(403,'Unexpected Origin');return;}
   if(req.headers['sec-fetch-site']&&!['same-origin','none'].includes(req.headers['sec-fetch-site'])){send(403,'Unexpected site');return;}
   if(req.method!=='GET'){send(405,'Method not allowed');return;}
   if(req.url==='/probe'){send(200,JSON.stringify({value:42,transport:req.socket.encrypted?req.socket.getProtocol():'HTTP'}),'application/json; charset=utf-8');return;}
   const asset=assets.get(req.url);if(asset){send(200,asset.body,asset.type);return;}send(404,'Not found');
  };
  const opts={requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192};
  for(const [server,port] of [[httpServer(opts,handle),httpPort],[httpsServer({...opts,key,cert,minVersion:'TLSv1.2'},handle),httpsPort]]){
   server.maxConnections=32;servers.push(server);
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
  }
 }catch(error){await Promise.all(servers.filter(s=>s.listening).map(stop));await rm(dir,{recursive:true,force:true});throw error;}
 // Certificate and key are now in memory; no persistent private key or trust-store change.
 await rm(dir,{recursive:true,force:true});
 return {httpOrigin:'http://'+HOST+':'+servers[0].address().port,httpsOrigin:'https://'+HOST+':'+servers[1].address().port,cert,close(){return closing??=Promise.all(servers.map(stop));}};
}
export function probe(origin,options={}){
 return new Promise((resolve,reject)=>{
  const get=origin.startsWith('https:')?httpsGet:httpGet;
  const req=get(origin+'/probe',{...options,timeout:5000},res=>{
   const transport=res.socket.encrypted?res.socket.getProtocol():'HTTP',authorized=res.socket.encrypted?res.socket.authorized:null;
   let body='';res.setEncoding('utf8');res.on('data',chunk=>body+=chunk);res.on('end',()=>{try{resolve({status:res.statusCode,transport,authorized,body:JSON.parse(body)});}catch(e){reject(e);}});res.on('error',reject);
  });req.on('timeout',()=>req.destroy(Error('timeout')));req.on('error',reject);
 });
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const lab=await startSecurityLab();
 try{
  console.log('HTTP:',await probe(lab.httpOrigin));
  try{await probe(lab.httpsOrigin);throw Error('Unexpected certificate acceptance');}catch(error){if(error.code!=='DEPTH_ZERO_SELF_SIGNED_CERT')throw error;console.log('Default certificate validation:',error.code);}
  console.log('HTTPS with this experiment certificate as CA:',await probe(lab.httpsOrigin,{ca:lab.cert}));
  console.log('Open the HTTP loopback page: '+lab.httpOrigin+' (no browser certificate exception needed). Ctrl+C to stop.');
  const shutdown=()=>lab.close();process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
 }catch(error){await lab.close();throw error;}
}
