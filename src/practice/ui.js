import {node,link,renderSources} from '../render.js';
import {codeElement,inferQuestionLanguage} from '../syntax.js';
import {normalizationLabels,hasAnswer,gradeQuestion,gradePractice,remainingSeconds,formatSeconds,practiceEvents} from './model.js';
import {findRecord,latest} from '../progress/model.js';
const button=(label,fn)=>{const b=node('button',label,{type:'button'});b.addEventListener('click',fn);return b;};
function save(store,events,message){
 try{store.recordMany(events);message.textContent=store.status().message||'学習履歴を保存しました。';return true;}
 catch(e){message.textContent=String(e.message??e);return false;}
}
function questionSection(q,index){
 const section=node('section',null,{id:q.id,class:'practice-question'});
 section.append(node('h2','第'+(index+1)+'問',{tabindex:'-1'}),node('p',q.stem),node('p','公式範囲: '+q.scope.join(' / '),{class:'meta'}));
 if(q.code!==undefined){const pre=node('pre',null,{tabindex:'0','aria-label':'問題のコード'});pre.append(codeElement(q.code,inferQuestionLanguage(q.code,q.context)));section.append(node('p',q.context,{class:'meta'}),pre);}
 return section;
}
function answerInput(q,value,onChange){
 const group=node('fieldset',null,{class:'practice-answers'});group.append(node('legend',q.kind==='multiple'?'該当する選択肢をすべて選択':q.kind==='short'?'短答を入力':'選択肢を1つ選択'));
 if(q.kind==='short'){
  const input=node('input',null,{type:'text',id:q.id+'-answer',autocomplete:'off',spellcheck:'false',maxlength:'4096'});input.value=typeof value==='string'?value:'';
  const hint=node('p',normalizationLabels[q.normalization],{class:'meta',id:q.id+'-normalization'});input.setAttribute('aria-describedby',hint.id);
  input.addEventListener('input',()=>onChange(input.value));group.append(node('label','解答',{for:input.id}),input,hint);
 }else{
  const inputs=[];for(const option of q.options){const input=node('input',null,{type:q.kind==='multiple'?'checkbox':'radio',name:q.id+'-choice',value:option.id});input.checked=Array.isArray(value)&&value.includes(option.id);inputs.push(input);const label=node('label',null,{class:'practice-option'});label.append(input,node('span',option.text));group.append(label);input.addEventListener('change',()=>onChange(inputs.filter(i=>i.checked).map(i=>i.value)));}
 }
 return group;
}
function explanation(q,doc,catalog){
 const details=node('details',null,{class:'practice-explanation'});details.append(node('summary','正答・解説'));
 if(q.kind==='short'){details.append(node('p','受理する解答: '+q.acceptedAnswers.join(' / ')),node('p',normalizationLabels[q.normalization]),node('p',q.explanation));}
 else{
  const list=node('ul');for(const o of q.options){const item=node('li');item.append(node('strong',(q.correct.includes(o.id)?'正答: ':'誤答: ')+o.text),node('p',q.rationales[o.id]));list.append(item);}details.append(list);
 }
 const sources=doc.sources.filter(s=>q.sourceIds.includes(s.id));if(sources.length){const p=node('p',null,{class:'meta'});p.append('出典: ');for(const s of sources){let valid=false;try{valid=new URL(s.url).protocol==='https:';}catch{}p.append(valid?node('a',s.title,{href:s.url,rel:'noreferrer noopener'}):node('span',s.title),' ');}details.append(p);}
 if(q.testId){const target=catalog.entries.find(e=>e.kind==='lab'&&e.id===q.testId),parent=catalog.labTargets?.[q.testId];if(target)details.append(link(target.id,'関連するコード実験'));else if(typeof parent==='string'&&catalog.entries.some(e=>e.kind==='lab'&&e.id===parent))details.append(link(parent,'関連するコード実験',q.testId));else details.append(node('p','関連実験: '+q.testId+'（準備中）',{class:'meta'}));}
 return details;
}
function scoreText(score){return score.correct+' / '+score.total+' 問正解（'+Math.round(score.correct/score.total*100)+'%）';}
export function renderQuiz(doc,store,catalog){
 const root=node('div'),answers=new Map(),checked=new Map(),status=node('p','未採点',{role:'status',class:'meta'}),saved=node('p',null,{role:'status',class:'meta'});
 root.append(node('p','解答前にも解説を確認できます。複数選択は正答集合と完全一致した場合のみ正解です。'),status);
 const summaryButton=button('今回の演習結果を保存',()=>{const score=gradePractice(doc,answers);if(save(store,practiceEvents(doc,score,false),saved))summaryButton.disabled=true;});summaryButton.disabled=true;
 function update(){const n=checked.size;status.textContent='採点済 '+n+' / '+doc.questions.length+' 問'+(n===doc.questions.length?' — '+scoreText(gradePractice(doc,answers)):'');summaryButton.disabled=n!==doc.questions.length;saved.textContent='';}
 for(const [i,q] of doc.questions.entries()){
  const section=questionSection(q,i),feedback=node('p',null,{role:'status',class:'practice-feedback'}),persist=node('p',null,{role:'status',class:'meta'}),detail=explanation(q,doc,catalog);
  const check=button('採点する',()=>{const value=answers.get(q.id);if(!hasAnswer(q,value))return;const correct=gradeQuestion(q,value);checked.set(q.id,correct);feedback.textContent=correct?'正解':'不正解';detail.open=true;check.disabled=true;save(store,[{kind:'question',id:q.id,documentId:doc.id,value:correct}],persist);update();});check.disabled=true;
  section.append(answerInput(q,undefined,v=>{answers.set(q.id,v);checked.delete(q.id);feedback.textContent='';persist.textContent='';check.disabled=!hasAnswer(q,v);update();}),check,feedback,persist,detail);root.append(section);
 }
 root.append(summaryButton,saved,renderSources(doc.sources));return root;
}
export function renderMock(doc,store,catalog){
 const root=node('div'),answers=new Map(),flags=new Set();let index=0,deadline=0,timer=null,finished=false,disposed=false;
 function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
 const intro=node('p',doc.questions.length+' 問・'+doc.minutes+' 分。終了まで採点・解説・実験リンクは表示しません。ページ移動や再読み込みで今回の未提出解答は失われます。');
 const start=button('模試を開始',()=>{if(disposed)return;deadline=Date.now()+doc.minutes*60000;draw(true);timer=setInterval(tick,250);});
 root.append(intro,start);
 const clock=node('p',null,{role:'timer','aria-live':'off',class:'mock-clock'}),nav=node('div',null,{class:'mock-nav','aria-label':'問題一覧'}),body=node('div'),status=node('p',null,{role:'status',class:'meta'});
 function tick(){if(disposed||finished)return;const left=remainingSeconds(deadline);clock.textContent='残り '+formatSeconds(left);if(left===0)finish('制限時間になりました。');}
 function drawNav(){nav.replaceChildren();for(const [i,q] of doc.questions.entries()){const label=(i+1)+' '+(hasAnswer(q,answers.get(q.id))?'回答済':'未回答')+(flags.has(q.id)?'・保留':'');const b=button(label,()=>{index=i;draw(false);});if(i===index)b.setAttribute('aria-current','step');nav.append(b);}status.textContent='回答済 '+doc.questions.filter(q=>hasAnswer(q,answers.get(q.id))).length+' / '+doc.questions.length+' 問、保留 '+flags.size+' 問';}
 function draw(first){
  if(finished||disposed)return;
  if(remainingSeconds(deadline)===0){finish('制限時間になりました。');return;}
  if(first)root.replaceChildren(clock,status,nav,body);
  drawNav();const q=doc.questions[index],section=questionSection(q,index),flag=button(flags.has(q.id)?'保留を解除':'保留にする',()=>{if(flags.has(q.id))flags.delete(q.id);else flags.add(q.id);flag.textContent=flags.has(q.id)?'保留を解除':'保留にする';flag.setAttribute('aria-pressed',String(flags.has(q.id)));drawNav();});flag.setAttribute('aria-pressed',String(flags.has(q.id)));
  section.append(answerInput(q,answers.get(q.id),v=>{answers.set(q.id,v);drawNav();}),flag);
  const prev=button('前の問題',()=>{index--;draw(false);}),next=button('次の問題',()=>{index++;draw(false);});prev.disabled=index===0;next.disabled=index===doc.questions.length-1;
  const submit=button('模試を提出',()=>{const unanswered=doc.questions.filter(q=>!hasAnswer(q,answers.get(q.id))).length;if(confirm('模試を提出しますか？ 未回答 '+unanswered+' 問。提出後は解答を変更できません。'))finish('提出しました。');});
  const actions=node('div',null,{class:'actions'});actions.append(prev,next,submit);body.replaceChildren(section,actions);tick();section.querySelector('h2').focus();
 }
 function finish(reason){
  if(finished||disposed)return;finished=true;stop();const score=gradePractice(doc,answers),heading=node('h2','模試結果',{tabindex:'-1'}),message=node('p',null,{role:'status',class:'meta'});
  root.replaceChildren(heading,node('p',reason+' '+scoreText(score)),node('p','未回答 '+(score.total-score.answered)+' 問'),message);
  save(store,practiceEvents(doc,score),message);
  const table=node('table'),head=node('thead'),hr=node('tr');for(const label of ['公式小項目','正解 / 出題','正答率'])hr.append(node('th',label,{scope:'col'}));head.append(hr);const tbody=node('tbody');
  for(const g of score.groups){const tr=node('tr');tr.append(node('th',g.scope,{scope:'row'}),node('td',g.correct+' / '+g.total),node('td',Math.round(g.correct/g.total*100)+'%'));tbody.append(tr);}table.append(head,tbody);root.append(node('h3','分類別の弱点'),table,node('p','複数小項目に対応する問題は各項目に集計します。',{class:'meta'}),node('h2','解答の見直し'));
  for(const [i,q] of doc.questions.entries()){const r=score.results[i],section=questionSection(q,i),value=answers.get(q.id);let label='未回答';if(r.answered)label=q.kind==='short'?value:q.options.filter(o=>value.includes(o.id)).map(o=>o.text).join(' / ');section.append(node('p','あなたの解答: '+label),node('p',r.correct?'正解':r.answered?'不正解':'未回答（0点）'),explanation(q,doc,catalog));root.append(section);}
  root.append(renderSources(doc.sources));heading.focus();
 }
 return {element:root,dispose(){disposed=true;stop();}};
}
export function attachCheatTools(root,doc,store){
 const holes=[...root.querySelectorAll('details.cloze')],controls=node('div',null,{class:'actions cheat-tools'}),count=node('p',null,{role:'status',class:'meta'}),filter=node('input',null,{type:'checkbox',id:doc.id+'-weak-filter'}),label=node('label',null,{class:'practice-option'});label.append(filter,node('span','要復習のみ'));
 const open=(items,value)=>{for(const d of items)if(!d.hidden)d.open=value;};
 controls.append(button('全解答を表示',()=>open(holes,true)),button('全解答を隠す',()=>open(holes,false)),label);
 const printSelect=node('select',null,{id:doc.id+'-print-mode'});printSelect.append(node('option','解答なし',{value:'hide'}),node('option','解答あり',{value:'show'}));controls.append(node('label','印刷形式',{for:printSelect.id}),printSelect,button('印刷',()=>window.print()));
 function refresh(){const data=store.snapshot();let n=0;for(const d of holes){const weak=latest(findRecord(data,'cloze',d.id))?.value==='weak';if(weak)n++;d.hidden=filter.checked&&!weak;}count.textContent='要復習 '+n+' / '+holes.length+' 項目';}
 filter.addEventListener('change',refresh);root.addEventListener('click',onProgress);function onProgress(e){if(e.target.closest('.progress-controls button'))refresh();}
 const title=root.querySelector('h1');title.after(controls,count);
 for(const s of doc.sections){const section=document.getElementById(s.id);if(!section)continue;const items=[...section.querySelectorAll('details.cloze')];if(!items.length)continue;const bar=node('div',null,{class:'actions cheat-tools'});bar.append(button('この節の解答を表示',()=>open(items,true)),button('この節の解答を隠す',()=>open(items,false)));section.querySelector('h2').after(bar);}
 let printState=null;
 function before(){if(printState)return;printState=holes.map(d=>({d,open:d.open,hidden:d.hidden}));for(const d of holes){d.hidden=false;d.open=printSelect.value==='show';}}
 function after(){if(!printState)return;for(const {d,open,hidden} of printState){d.open=open;d.hidden=hidden;}printState=null;}
 window.addEventListener('beforeprint',before);window.addEventListener('afterprint',after);refresh();
 return ()=>{after();window.removeEventListener('beforeprint',before);window.removeEventListener('afterprint',after);root.removeEventListener('click',onProgress);};
}
