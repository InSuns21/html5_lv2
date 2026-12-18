import {node} from '../render.js';
import {codeElement} from '../syntax.js';
import {normalizeSource,SOURCE_KEYS} from './model.js';
const modeLabels={worker:'Worker（自由編集・classic script）',iframe:'隔離iframe（固定例・classic script）',local:'ローカル専用手順',device:'実機・権限が必要',legacy:'旧仕様・読解専用'};
const labelFor={html:'HTML',css:'CSS',js:'JavaScript'};
function button(text,action){const b=node('button',text,{type:'button'});b.addEventListener('click',action);return b;}
export function renderExample(example,rawSource,localEnabled,runnerFactory,safetyOverride){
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
 const area=node('textarea',null,{id:example.id+'-source',class:'lab-editor',rows:'12',wrap:'off',spellcheck:'false',autocomplete:'off',autocapitalize:'off'});
 const sourceLabel=key=>labelFor[key]+' ソース'+(editable?'（編集可能）':'（読み取り専用）');
 const label=node('label',sourceLabel(current),{for:area.id});
 area.readOnly=!editable;
 area.maxLength=65536;
 area.value=edits[current];
 // The native textarea remains the only interactive/text-editing element.
 // The duplicate token layer is inert and hidden from assistive technology.
 const editorBox=node('div',null,{class:'lab-editor-box'});
 const mirror=node('pre',null,{class:'lab-editor-mirror','aria-hidden':'true'});
 editorBox.append(mirror,area);
 let composing=false,highlight=true;
 const colorButton=button('構文色分け',()=>{highlight=!highlight;colorButton.setAttribute('aria-pressed',String(highlight));refresh();});
 colorButton.setAttribute('aria-pressed','true');
 function syncScroll(){
  // Match the inner textarea viewport including its native scrollbar exclusion.
  mirror.style.width=area.clientWidth+'px';mirror.style.height=area.clientHeight+'px';
  mirror.scrollTop=area.scrollTop;mirror.scrollLeft=area.scrollLeft;
 }
 function refresh(){
  const enabled=highlight&&!composing&&area.value.length<=50000;
  editorBox.classList.toggle('lab-color-active',enabled);
  if(enabled){
   mirror.replaceChildren(codeElement(area.value,current),document.createTextNode('\u200b'));
   syncScroll();
  }else mirror.replaceChildren();
 }
 const observer=new ResizeObserver(syncScroll);
 observer.observe(area);
 area.addEventListener('scroll',syncScroll,{passive:true});
 area.addEventListener('compositionstart',()=>{composing=true;refresh();});
 area.addEventListener('compositionend',()=>{composing=false;edits[current]=area.value;refresh();});
 const tabButtons=new Map();
 function select(key){
  edits[current]=area.value;current=key;area.value=edits[key];label.textContent=sourceLabel(key);area.scrollTop=0;area.scrollLeft=0;refresh();
  for(const [id,b] of tabButtons)b.setAttribute('aria-pressed',String(id===key));
 }
 for(const key of tabs){const b=button(labelFor[key],()=>select(key));b.setAttribute('aria-pressed',String(key===current));tabButtons.set(key,b);tabbar.append(b);}
 area.addEventListener('input',()=>{edits[current]=area.value;refresh();});
 const status=node('p','未実行',{class:'meta',role:'status'}),logs=node('pre',null,{class:'lab-console',role:'log','aria-label':'実行ログ'}),mount=node('div',null,{class:'lab-mount'});
 const actions=node('div',null,{class:'actions'});
 function stop(reason){if(runner){const active=runner;runner=null;active.stop(reason);}}
 const run=button('実行',()=>{
  stop();logs.textContent='';mount.replaceChildren();edits[current]=area.value;status.textContent='起動中';
  try{
   runner=runnerFactory({mount,mode:example.mode,exampleId:example.id,source:edits,onEvent:event=>{
    if(event.kind==='log'||event.kind==='error'){
     logs.append((event.kind==='error'?'例外: ':'')+event.text+'\n');
     if(event.kind==='error')status.textContent='例外が発生しました（Consoleを確認）';
     logs.scrollTop=logs.scrollHeight;
    }else status.textContent=event.text;
    if(event.finished){runner=null;halt.disabled=true;run.disabled=!localEnabled;}
   }});
   halt.disabled=false;run.disabled=true;
  }catch(e){status.textContent=e instanceof Error?e.message:'実行できません';halt.disabled=true;run.disabled=!localEnabled;}
 });
 const halt=button(example.mode==='worker'?'停止':'プレビューを閉じる',()=>stop());halt.disabled=true;
 const reset=button('初期化',()=>{stop();edits={...original};area.value=edits[current];area.scrollTop=0;area.scrollLeft=0;refresh();logs.textContent='';mount.replaceChildren();status.textContent='初期化しました';});
 const copy=button('コピー',async()=>{try{await navigator.clipboard.writeText(area.value);status.textContent='コピーしました';}catch{area.focus();area.select();status.textContent='ソースを選択しました。コピー操作を行ってください。';}});
 run.disabled=!localEnabled;
 actions.append(run,halt,reset,copy);
 tabbar.append(colorButton);
 left.append(tabbar,label,editorBox,actions);
 right.append(node('h3','Console'),logs,status);
 if(example.mode==='iframe')right.append(node('h3','Preview'),mount);else right.append(mount);
 grid.append(left,right);
 const safety=localEnabled?(editable?'Worker内で実行します。教材ページのDOMは操作できません。時間・ログ上限があります。信頼できるコードのみ実行してください。':'固定のHTML/CSS/JSのみ実行します。自由DOM編集は停止保証がないため無効です。'):'安全上の理由により、実行はlocalhostのプレビューに限定しています。';
 section.append(node('p',safetyOverride??safety,{class:'note'}),grid,expected,resetText);
 refresh();
 return {section,dispose:()=>{observer.disconnect();stop('ページ移動により終了しました');}};
}
