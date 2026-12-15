import {test,expect} from '@playwright/test';
import {request} from 'node:http';
function probe(path,host,method='GET'){
 return new Promise((resolve,reject)=>{
  const req=request({hostname:'127.0.0.1',port:4173,path,method,headers:{Host:host}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});
  req.on('error',reject);req.end();
 });
}
test('preview enforces loopback host, method and generated-root boundary',async()=>{
 expect(await probe('/','127.0.0.1:4173')).toBe(200);
 expect(await probe('/','unexpected.invalid')).toBe(421);
 expect(await probe('/','127.0.0.1:4173','POST')).toBe(405);
 expect(await probe('/%2e%2e%2f%2e%2e%2fpackage.json','127.0.0.1:4173')).toBe(404);
 expect(await probe('/package.json','127.0.0.1:4173')).toBe(404);
});
