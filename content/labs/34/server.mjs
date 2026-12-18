import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const HOST='127.0.0.1';
const routes=new Set(['/api/simple','/api/preflight','/api/blocked','/api/exposed','/api/hidden','/api/wildcard','/api/explicit']);
const assets=new Map(await Promise.all([
 ['/', 'index.html','text/html; charset=utf-8'],
 ['/cors.js','cors.js','text/javascript; charset=utf-8'],
 ['/style.css','style.css','text/css; charset=utf-8']
].map(async ([route,file,type])=>[route,{body:await readFile(new URL(file,import.meta.url),'utf8'),type}])));
const stop=server=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
export async function startCorsLab({portA=4240,portB=4241}={}){
 if(![portA,portB].every(p=>Number.isInteger(p)&&p>=0&&p<=65535)||(portA!==0&&portA===portB))throw Error('two distinct ports required');
 const servers=[],origins=[],trace=[];
 try{
  for(const [index,port] of [portA,portB].entries()){
   const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
    const own=origins[index],peer=origins[1-index];
    const common={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self' "+peer+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
    const send=(status,body='',type='text/plain; charset=utf-8',headers={})=>{
     res.writeHead(status,{...common,'Content-Type':type,...(status===204?{}:{'Content-Length':Buffer.byteLength(body)}),...headers});res.end(body);
    };
    if(!own||!peer||req.headers.host!==HOST+':'+server.address().port){send(421,'Unexpected Host');return;}
    if(req.method==='GET'&&assets.has(req.url)){
     const file=assets.get(req.url);send(200,req.url==='/'?file.body.replace('{{PEER}}',peer):file.body,file.type);return;
    }
    if(!routes.has(req.url)){send(404,'Not found');return;}
    // Only the fixed opposite origin can use API routes. No credentials are stored or inspected.
    if(req.headers.origin!==peer){send(403,'Unexpected Origin');return;}
    const vary={'Vary':'Origin','Access-Control-Allow-Origin':req.url==='/api/wildcard'?'*':peer};
    if(req.method==='OPTIONS'||req.method==='GET'){
     trace.push({path:req.url,method:req.method,origin:peer,requestMethod:req.headers['access-control-request-method']??null,requestHeaders:req.headers['access-control-request-headers']??null,hasTrace:req.headers['x-trace']==='demo'});
     if(trace.length>64)trace.shift();
    }
    if(req.method==='OPTIONS'){
     if(req.url!=='/api/preflight'||req.headers['access-control-request-method']!=='GET'||String(req.headers['access-control-request-headers']??'').toLowerCase()!=='x-trace'){send(403,'Preflight denied','text/plain; charset=utf-8',vary);return;}
     send(204,'','text/plain; charset=utf-8',{...vary,'Access-Control-Allow-Methods':'GET','Access-Control-Allow-Headers':'X-Trace','Access-Control-Max-Age':'0'});return;
    }
    if(req.method!=='GET'){send(405,'Method not allowed');return;}
    if(req.url==='/api/blocked'){send(403,'Blocked');return;}
    if(req.url==='/api/preflight'&&req.headers['x-trace']!=='demo'){send(400,'Expected X-Trace');return;}
    const expose=req.url!=='/api/hidden';
    const credentials=['/api/explicit','/api/wildcard'].includes(req.url);
    send(200,JSON.stringify({value:42}),'application/json; charset=utf-8',{...vary,'X-Quota':'7',...(expose?{'Access-Control-Expose-Headers':'X-Quota'}:{}),...(credentials?{'Access-Control-Allow-Credentials':'true'}:{})});
   });
   server.maxConnections=32;servers.push(server);
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,HOST,()=>{server.off('error',reject);resolve();});});
   origins.push('http://'+HOST+':'+server.address().port);
  }
 }catch(error){await Promise.all(servers.filter(s=>s.listening).map(stop));throw error;}
 let closing;
 return {originA:origins[0],originB:origins[1],snapshot:()=>trace.map(x=>({...x})),clearTrace:()=>{trace.length=0;},close(){return closing??=Promise.all(servers.map(stop));}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const lab=await startCorsLab();
 console.log('CORS A: '+lab.originA+'\nCORS B: '+lab.originB+'\nUse a dedicated browser profile. Ctrl+C to stop.');
 const shutdown=()=>lab.close();
 process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
}
