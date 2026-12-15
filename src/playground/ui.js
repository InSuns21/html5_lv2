import {node} from '../render.js';
import {createRunner} from './sandbox.js';
import {isLoopback,normalizeSource,SOURCE_KEYS} from './model.js';
const modeLabels={worker:'Worker（自由編集・classic script）',iframe:'隔離iframe（固定例・classic script）',local:'ローカル専用手順',device:'実機・権限が必要',legacy:'旧仕様・読解専用'};
const labelFor={html:'HTML',css:'CSS',js:'JavaScript'};
function button(text,action){const b=node('button',text,{type:'button'});b.addEventListener('click',action);return b;}
function renderExample(example,rawSource,localEnabled){
 const section=node('section',null,{id:example.id}),heading=node('h2',example.title??example.id,{tabindex:'-1'});
 section.append(heading,node('p',modeLabels[example.mode]??example.mode,{class:'meta'}),node('p',example.context));
 if(example.requirements?.length){const list=node('ul');for(const text of example.requirements)list.append(node('li',text));section.append(list);}
 const expected=node('details',null,{class:'lab-expected'});expected.append(node('summary','期待結果（予測してから開く）'),node('pre',JSON.stringify(example.expected,null,2)));
 const resetText=node('p','初期化: '+example.reset,{class:'meta'});
 if(!['worker','iframe'].includes(example.mode)){
  section.append(node('p',example.mode==='legacy'?'現行ブラウザでの動作を保証しません。旧仕様の読解として扱います。':'このモードは自動実行しません。記載の環境・手順で明示的に確認してください。',{class:'note'}));
  const files=node('ul');for(const [kind,path] of Object.entries(example.source??{}))files.append(node('li',kind+': '+path));section.append(files,expected,resetText);
  return {section,dispose:()=>{}};
 }
 let original;
 try{original=normalizeSource(example.mode,rawSource);}catch{section.append(node('p','実行ソースを読み込めませんでした。',{class:'note'}),expected,resetText);return {section,dispose:()=>{}};}
 const editable=localEnabled&&example.mode==='worker',tabs=SOURCE_KEYS.filter(key=>rawSource&&Object.hasOwn(rawSource,key));
 let edits={...original},current=tabs[0],runner=null;
 const grid=node('div',null,{class:'lab-grid'}),left=node('div'),right=node('div');
 const tabbar=node('div',null,{class:'actions','aria-label':'ソースの選択'});
 const area=node('textarea',null,{id:example.id+'-source',class:'lab-editor',rows:'12',spellcheck:'false',autocomplete:'off',autocapitalize:'off'});
 const label=node('label',labelFor[current]+' ソース',{for:area.id});
 area.readOnly=!editable;
 area.maxLength=65536;
 area.value=edits[current];
 const tabButtons=new Map();
 function select(key){
  edits[current]=area.value;current=key;area.value=edits[key];label.textContent=labelFor[key]+' ソース';
  for(const [id,b] of tabButtons)b.setAttribute('aria-pressed',String(id===key));
 }
 for(const key of tabs){const b=button(labelFor[key],()=>select(key));b.setAttribute('aria-pressed',String(key===current));tabButtons.set(key,b);tabbar.append(b);}
 area.addEventListener('input',()=>{edits[current]=area.value;});
 const status=node('p','未実行',{class:'meta',role:'status'}),logs=node('pre',null,{class:'lab-console',role:'log','aria-label':'実行ログ'}),mount=node('div',null,{class:'lab-mount'});
 const actions=node('div',null,{class:'actions'});
 function stop(reason){if(runner){const active=runner;runner=null;active.stop(reason);}}
 const run=button('実行',()=>{
  stop();logs.textContent='';mount.replaceChildren();edits[current]=area.value;status.textContent='起動中';
  try{
   runner=createRunner({mount,mode:example.mode,source:edits,onEvent:event=>{
    if(event.kind==='log'||event.kind==='error'){
     logs.append((event.kind==='error'?'例外: ':'')+event.text+'\n');
     logs.scrollTop=logs.scrollHeight;
    }else status.textContent=event.text;
    if(event.finished){runner=null;halt.disabled=true;run.disabled=!localEnabled;}
   }});
   halt.disabled=false;run.disabled=true;
  }catch(e){status.textContent=e instanceof Error?e.message:'実行できません';halt.disabled=true;run.disabled=!localEnabled;}
 });
 const halt=button(example.mode==='worker'?'停止':'プレビューを閉じる',()=>stop());halt.disabled=true;
 const reset=button('初期化',()=>{stop();edits={...original};area.value=edits[current];logs.textContent='';mount.replaceChildren();status.textContent='初期化しました';});
 const copy=button('コピー',async()=>{try{await navigator.clipboard.writeText(area.value);status.textContent='コピーしました';}catch{area.focus();area.select();status.textContent='ソースを選択しました。コピー操作を行ってください。';}});
 run.disabled=!localEnabled;
 actions.append(run,halt,reset,copy);
 left.append(tabbar,label,area,actions);
 right.append(node('h3','Console'),logs,status);
 if(example.mode==='iframe')right.append(node('h3','Preview'),mount);else right.append(mount);
 grid.append(left,right);
 const safety=localEnabled?(editable?'Worker内で実行します。教材ページのDOMは操作できません。時間・ログ上限があります。信頼できるコードのみ実行してください。':'固定のHTML/CSS/JSのみ実行します。自由DOM編集は停止保証がないため無効です。'):'安全上の理由により、実行はlocalhostのプレビューに限定しています。';
 section.append(node('p',safety,{class:'note'}),grid,expected,resetText);
 return {section,dispose:()=>stop('ページ移動により終了しました')};
}
export function renderLab(doc,sourceData){
 const element=node('div'),disposers=[],localEnabled=isLoopback(location.origin);
 const sources=sourceData?.id===doc.id&&sourceData.examples&&typeof sourceData.examples==='object'?sourceData.examples:{};
 element.append(node('p','予測 → 実行 → 結果の理由を確認 → 条件を変える。ログは学習用に整形した表示です。',{class:'muted'}));
 for(const example of doc.examples){
  const raw=Object.hasOwn(sources,example.id)?sources[example.id]:null;
  const {section,dispose}=renderExample(example,raw,localEnabled);element.append(section);disposers.push(dispose);
 }
 return {element,dispose:()=>{for(const dispose of disposers)dispose();}};
}
