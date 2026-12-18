import {node} from '../render.js';
import {codeElement} from '../syntax.js';
// Public presentation only. No execution, editor, iframe, or runner imports.
const labels={html:'HTML',css:'CSS',js:'JavaScript'};
export function renderReadOnlyExample(example,raw){
 const section=node('section',null,{id:example.id});
 section.append(node('h2',example.title??example.id,{tabindex:'-1'}),node('p',example.mode,{class:'meta'}),node('p',example.context));
 if(example.requirements?.length){const list=node('ul');for(const item of example.requirements)list.append(node('li',item));section.append(list);}
 let displayed=false;
 if(['worker','iframe'].includes(example.mode)&&raw&&typeof raw==='object'){
  for(const key of Object.keys(labels))if(Object.hasOwn(raw,key)&&typeof raw[key]==='string'){
   const pre=node('pre');pre.append(codeElement(raw[key],key));section.append(node('h3',labels[key]),pre);displayed=true;
  }
 }
 if(!displayed){
  const list=node('ul');for(const [kind,path] of Object.entries(example.source??{}))list.append(node('li',kind+': '+path));
  section.append(node('p',example.mode==='legacy'?'旧仕様の読解用です。現行ブラウザの動作は保証しません。':'指定された環境・手順で確認してください。'),list);
 }
 const expected=node('details',null,{class:'lab-expected'});expected.append(node('summary','期待結果（実測ではありません）'),node('pre',JSON.stringify(example.expected,null,2)));
 section.append(expected,node('p','初期化: '+example.reset,{class:'meta'}));
 return section;
}
export function renderLab(doc,sourceData){
 const element=node('div');
 element.append(node('p','公開版はコードと期待結果の読解専用です。実行はリポジトリのローカルプレビューで、信頼できるコードのみ行ってください。',{class:'note'}));
 const sources=sourceData?.id===doc.id&&sourceData.examples&&typeof sourceData.examples==='object'?sourceData.examples:{};
 for(const example of doc.examples){
  const raw=Object.hasOwn(sources,example.id)?sources[example.id]:null;
  element.append(renderReadOnlyExample(example,raw));
 }
 return {element,dispose:()=>{}};
}
