import {execFileSync} from 'node:child_process';
import {appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Fail closed toward testing. A completed content task changes preview visibility even
// if its asset already exists, so plan_done content moves are never metadata-only.
const metadata=/^(?:plan|plan_progress)\/(?:INFRA|AUDIT|REV|DAY|QUIZ|LAB|REF|CHEAT|MOCK)-[A-Za-z0-9.-]+\.md$/;
const completedInfra=/^plan_done\/(?:INFRA|AUDIT)-[A-Za-z0-9.-]+\.md$/;
export function needsBrowser(paths){
 return !Array.isArray(paths)||paths.length===0||paths.some(path=>typeof path!=='string'||!(metadata.test(path)||completedInfra.test(path)));
}
export function changedPaths(base,head,event){
 if(![base,head].every(s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s)&&!/^0+$/.test(s)))throw new Error('Missing commit range');
 if(!['pull_request','push'].includes(event))throw new Error('Unknown event');
 const range=event==='pull_request'?base+'...'+head:base+'..'+head;
 // Both sides of renames must be inspected, including the old path.
 return execFileSync('git',['diff','--name-only','--no-renames','-z',range,'--'],{encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(Boolean);
}
export function main(env=process.env){
 let run=true;
 try{
  const paths=changedPaths(env.BASE_SHA,env.HEAD_SHA,env.EVENT_NAME);
  run=needsBrowser(paths);
  console.log(run?'Browser tests required by changed paths.':'Only plan-management Markdown changed; browser installation and tests skipped. (Node validation still runs.)');
 }catch(error){
  console.warn('Unable to classify diff; running browser tests:',error.message);
 }
 if(env.GITHUB_OUTPUT)appendFileSync(env.GITHUB_OUTPUT,'run_browser='+String(run)+'\n');
 return run;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
