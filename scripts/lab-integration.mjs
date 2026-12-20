import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {loadCorpus} from './validate.mjs';
// Section-number keyed, reviewed related experiments. These are not claims that
// the short textbook snippet is identical to the laboratory source.
const days={
'01':{2:'11-tree',3:'12-selectors',4:'13-propagation'},
'02':{1:'02-types',3:'02-types',4:'02-references',5:'02-types',6:'02-numbers',7:'02-bindings',8:'02-bindings',9:'02-types 02-references'},
'03':{1:'03-conversion',2:'03-conversion',3:'03-conversion',4:'03-conversion',5:'03-conversion',6:'03-short-circuit',7:'03-bits',8:'03-conversion',9:'03-conversion 03-short-circuit'},
'04':{1:'04-control',2:'04-control',3:'04-control',4:'04-control',5:'04-sparse',6:'04-sparse',7:'04-sparse',8:'04-nested-exception',9:'04-nested-exception',10:'04-control 04-sparse 04-nested-exception'},
'05':{1:'05-conversion',2:'05-conversion',3:'05-conversion',4:'05-conversion',5:'05-conversion',6:'05-date-json',7:'05-regexp',8:'05-regexp',9:'05-date-json',10:'05-date-json',11:'05-uri',12:'05-uri',13:'05-date-json',14:'05-conversion 05-regexp 05-date-json 05-uri'},
'06':{1:'06-hoisting',2:'06-hoisting',3:'06-hoisting',4:'06-closures',5:'06-closures',6:'06-closures',7:'06-hoisting',8:'06-legacy',9:'06-legacy',10:'06-closures',11:'06-closures 06-hoisting'},
'07':{1:'07-prototype',2:'07-prototype',3:'07-prototype',4:'07-prototype',5:'07-constructor',6:'07-constructor',7:'07-receiver',8:'07-receiver',9:'07-receiver',10:'07-receiver',11:'07-receiver',12:'07-constructor'},
'08':{1:'08-bindings',2:'08-bindings',3:'08-spread',4:'08-spread',5:'08-spread',6:'08-spread',7:'08-arrow',8:'08-classes',9:'08-classes',11:'08-bindings 08-spread 08-arrow 08-classes'},
'09':{1:'09-resolve',2:'09-resolve',3:'09-chain',4:'09-chain',5:'09-chain',6:'09-loop',7:'09-timers',8:'09-resolve 09-chain 09-loop 09-timers'},
'10':{1:'10-await',2:'10-await',3:'10-catch',4:'10-catch',5:'10-catch',6:'10-concurrency',7:'10-all',8:'10-concurrency 10-all',9:'10-await'},
'11':{2:'11-tree',3:'11-tree',4:'11-mutation',5:'11-mutation',6:'11-content',7:'11-content',8:'11-tree 11-mutation'},
'12':{1:'12-selectors',2:'12-selectors',3:'12-collections',4:'12-form',5:'12-form',6:'12-form',7:'12-form',8:'12-form'},
'13':{2:'13-registration',3:'13-propagation',4:'13-propagation',5:'13-cancel 13-checkbox',6:'13-registration',7:'13-registration',8:'13-checkbox 13-cancel'},
'14':{1:'14-keyboard',3:'14-keyboard',4:'14-keyboard',5:'14-mouse',6:'14-drag',7:'14-touch',8:'14-touch'},
'15':{1:'15-geometry',2:'15-geometry',3:'15-geometry',4:'15-dialogs',5:'15-dialogs',6:'15-timers',7:'15-geometry',8:'15-geometry 15-timers 15-dialogs'},
'16':{1:'16-frame',3:'16-frame',4:'16-popup',6:'16-frame 16-popup',7:'16-frame 16-popup'},
'17':{2:'17-location',3:'17-location',5:'17-history',6:'17-history',7:'17-history 17-location'},
'18':{2:'18-console',3:'18-console',4:'18-debug',5:'18-debug'},
'19':{2:'19-rectangles',3:'19-rectangles',4:'19-curves',5:'19-text'},
'20':{2:'20-state',3:'20-transform',4:'20-composite',5:'20-pixels',6:'20-pixels'},
'21':{2:'21-svg',3:'21-cancel',4:'21-time',5:'21-cancel'},
'22':{1:'22-playback',2:'22-playback',4:'22-error',5:'22-video'},
'23':{3:'23-crud',4:'23-crud',5:'23-crud',6:'23-events',7:'23-crud',8:'23-crud 23-events'},
'24':{2:'24-version',4:'24-transaction',5:'24-transaction',6:'24-version'},
'25':{1:'25-selection',2:'25-selection',3:'25-reader',4:'25-reader',5:'25-reader'},
'26':{1:'26-views',2:'26-views',3:'26-convert',4:'26-endian',5:'26-blob'},
'27':{1:'27-lifecycle',2:'27-lifecycle',3:'27-lifecycle',4:'27-progress-cors',5:'27-progress-cors'},
'28':{2:'28-lifecycle',3:'28-binary',4:'28-lifecycle 28-binary'},
'29':{2:'29-format',4:'29-resume'},
'30':{2:'30-position',4:'30-position',5:'30-motion',6:'30-motion'},
'31':{2:'31-lifecycle',3:'31-clone-transfer',4:'31-clone-transfer',5:'31-lifecycle'},
'32':{1:'32-clock-visibility',2:'32-clock-visibility',3:'32-navigation-resource',4:'32-navigation-resource',5:'32-clock-visibility 32-navigation-resource'},
'33':{3:'33-legacy',4:'33-legacy',5:'33-online-cache'},
'34':{1:'34-preflight',2:'34-preflight',3:'34-preflight',4:'34-expose',5:'34-preflight 34-expose'},
'35':{3:'35-context',4:'35-context',5:'35-tls 35-context'},
'36':{2:'09-loop 13-propagation',3:'20-state',4:'26-views',5:'34-preflight',6:'31-lifecycle 32-clock-visibility'}
};
const refs={
'2.1.1':{1:'02-types 02-references',2:'02-numbers 02-types',3:'03-conversion 03-short-circuit 03-bits',4:'04-control 04-nested-exception',5:'04-sparse 04-nested-exception',6:'05-conversion 05-regexp 05-date-json',7:'05-uri 05-conversion',8:'06-hoisting',9:'06-closures 06-hoisting',10:'06-legacy',11:'07-prototype',12:'07-receiver'},
'2.1.2':{1:'08-bindings',2:'08-arrow',3:'08-spread',4:'08-classes',5:'08-spread',6:'09-resolve 09-chain 09-loop 10-await 10-catch 10-concurrency 10-all'},
'2.2.1':{2:'13-registration',3:'13-propagation 13-cancel 13-checkbox',4:'14-keyboard',5:'14-keyboard',6:'14-mouse',7:'14-drag',8:'14-touch'},
'2.2.2':{1:'11-tree',2:'11-content',3:'11-content',4:'11-mutation',5:'11-mutation',6:'12-form'},
'2.2.3':{1:'15-geometry',2:'15-geometry',3:'15-dialogs',4:'15-dialogs 15-geometry',5:'16-frame 16-popup',6:'15-timers',7:'15-geometry'},
'2.2.4':{1:'12-selectors',2:'12-selectors',3:'12-collections',4:'12-selectors'},
'2.2.5':{1:'17-history 17-location',2:'17-location',3:'17-location',4:'17-history',5:'17-history',6:'17-history'},
'2.2.6':{1:'18-console',2:'18-debug'},
'2.3.1':{1:'19-rectangles',2:'19-rectangles',3:'19-rectangles',4:'19-curves',5:'19-text',6:'20-state',7:'20-transform',8:'20-composite',9:'20-pixels'},
'2.3.2':{2:'21-svg',3:'21-svg',4:'21-svg'},
'2.3.3':{1:'21-cancel',2:'21-cancel',3:'21-cancel',4:'21-time'},
'2.4.1':{1:'22-playback',2:'22-playback',3:'22-playback 22-error',4:'22-video'},
'2.5.1':{1:'23-crud',2:'23-crud',3:'23-crud',4:'23-crud',5:'23-events',6:'23-crud'},
'2.5.2':{2:'24-version 24-transaction',3:'24-transaction',4:'24-transaction',6:'24-version'},
'2.5.3':{1:'25-selection',2:'25-selection',4:'25-reader',5:'25-reader',6:'25-reader'},
'2.5.4':{1:'26-views 26-endian',2:'26-views',3:'26-convert 26-endian',4:'26-blob'},
'2.6.1':{1:'28-lifecycle',2:'28-lifecycle',3:'28-binary',4:'28-lifecycle 28-binary'},
'2.6.2':{1:'27-lifecycle',2:'27-lifecycle',3:'27-lifecycle',4:'27-progress-cors',5:'27-progress-cors',6:'27-progress-cors'},
'2.6.3':{1:'29-format',2:'29-format 29-resume',3:'29-resume'},
'2.7.1':{1:'30-position',2:'30-position',3:'30-position',4:'30-position',5:'30-position'},
'2.7.2':{1:'30-motion',2:'30-motion',3:'30-motion',4:'30-motion',5:'30-motion'},
'2.8.1':{2:'31-lifecycle',3:'31-clone-transfer',4:'31-lifecycle',5:'31-lifecycle'},
'2.8.2':{1:'32-clock-visibility',2:'32-clock-visibility',3:'32-clock-visibility'},
'2.8.3':{2:'33-legacy',3:'33-legacy',4:'33-online-cache'},
'2.8.4':{1:'32-clock-visibility',2:'32-clock-visibility',3:'32-clock-visibility',4:'32-clock-visibility'},
'2.8.5':{1:'32-navigation-resource',2:'32-navigation-resource',3:'32-navigation-resource',4:'32-navigation-resource',5:'32-clock-visibility 32-navigation-resource'},
'2.9.1':{1:'34-preflight',2:'34-preflight',4:'34-expose'},
'2.9.2':{3:'35-context',4:'35-context'}
};
const modeLabels={worker:'worker',iframe:'iframe',local:'local',device:'device',legacy:'legacy'};
const number=s=>Number(s.id.match(/-s(\d+)$/)?.[1]);
const ids=s=>s?s.split(' ').map(x=>'LAB-'+x):[];
export function buildLabIntegration(verified){
 const examples=new Map(),rows=[],links={};
 for(const d of verified.values())if(d.kind==='lab')for(const e of d.examples)examples.set(e.id,{id:e.id,docId:d.id,title:e.title,mode:modeLabels[e.mode]});
 function add(d,s,key,kind,original,source,selection,reason){
  const targets=ids(selection).map(id=>examples.get(id)).filter(t=>t&&(!original||t.docId===original));
  const excluded=reason||(!source?'最小例なし・仕様説明のみ。':!targets.length?'対応する検証済み例がないか、元の例と実行条件が異なるため直接実行対象外。既存の関連リンクは維持。':null);
  const final=excluded?[]:targets;
  const row={docId:d.id,section:s.id,key,kind,originalLab:original??null,targets:final,decision:excluded??'関連する検証済み実験への例単位リンク。掲載コードと同一とは限らない。',test:'tests/browser/lab-integration.spec.mjs'};
  rows.push(row);if(final.length)links[key]=final;
 }
 for(const d of verified.values()){
  if(d.kind==='lesson')for(const s of d.sections){
   for(const [n,b] of s.blocks.entries())if(b.type==='code'||b.type==='labLink'){
    const unsafe=b.type==='code'&&(/\beval\s*\(|new\s+Function\b/.test(b.code??''));
    add(d,s,s.id+':'+n,b.type,b.labId,true,days[d.id.slice(4)]?.[number(s)],unsafe?'動的コード生成を隔離実行対象にしない。':null);
   }
  }else if(d.kind==='reference'&&d.referenceVersion===2)for(const s of d.sections)for(const i of s.items){
   let selection=refs[d.id.slice(4)]?.[number(s)];
   const name=i.name;
   if(d.id==='REF-2.1.1'&&number(s)===6)selection=/RegExp|正規表現/.test(name)?'05-regexp':/Date|JSON/.test(name)?'05-date-json':'05-conversion';
   if(d.id==='REF-2.1.1'&&number(s)===7)selection=/URI|escape/i.test(name)?'05-uri':'05-conversion';
   if(d.id==='REF-2.1.1'&&number(s)===3)selection=/ビット|シフト/.test(name)?'03-bits':/論理|短絡/.test(name)?'03-short-circuit':selection;
   const unsafe=i.example&&(/\beval\s*\(|new\s+Function\b/.test(i.example.code??'')||/^(eval|Function|Blob\.close|File\.lastModifiedDate)\(/.test(name)||/^(moveTo|resizeTo)\(/.test(name));
   add(d,s,i.id,'reference-item',i.example?.labId,!!i.example,selection,unsafe?'動的コード生成・廃止API・ウィンドウ操作は直接実行対象外。':null);
  }
 }
 return {documents:[...verified.values()].filter(d=>['lesson','reference'].includes(d.kind)).map(d=>d.id),rows,links};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const c=await loadCorpus(),v=new Map(c.documents.filter(d=>d.status==='verified'&&c.states[d.id]==='plan_done').map(d=>[d.id,d]));
 console.log(JSON.stringify(buildLabIntegration(v),null,2));
}
