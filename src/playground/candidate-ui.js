import {node} from '../render.js';
import {renderExample} from './editor-ui.js';
import {renderReadOnlyExample} from './read-only.js';
import {createCandidateWorker} from './candidate-worker.js';
import {candidateWorkerAllowed,candidateDomAllowed} from './candidate-policy.js';
import {CANDIDATE_ALLOWLIST} from './candidate-allowlist.js';
export function renderLab(doc,sourceData){
 const element=node('div'),disposers=[];
 let activeRunner=null;
 const sources=sourceData?.id===doc.id&&sourceData.examples&&typeof sourceData.examples==='object'?sourceData.examples:{};
 element.append(node('p','公開候補・ローカル検証専用です。検証対象の純粋JavaScript例は編集・実行、固定DOM例は操作・実行できます。公開承認ではありません。通常の公開サイトは読解専用です。入力・ドラッグ・コードの内容は実行ログに表示される場合があります。個人情報・秘密情報は使わず、教材用の合成データだけで実験してください。',{class:'note'}));
 function run(args){
  activeRunner?.stop('別の実験を開始したため停止しました');
  let handle;
  handle=createCandidateWorker({...args,onEvent:event=>{
   if(event.finished&&activeRunner===handle)activeRunner=null;
   args.onEvent(event);
  }});
  activeRunner=handle;return handle;
 }
 for(const example of doc.examples){
  const raw=Object.hasOwn(sources,example.id)?sources[example.id]:null;
  const worker=candidateWorkerAllowed(CANDIDATE_ALLOWLIST,doc,example,raw,location);
  const dom=candidateDomAllowed(CANDIDATE_ALLOWLIST,doc,example,raw,location);
  if(!worker&&!dom){
   element.append(renderReadOnlyExample(example,raw));continue;
  }
  const rendered=renderExample(example,raw,true,run,worker?'候補の隔離Workerで、信頼できる自分のJavaScriptを明示実行します。教材DOMにはアクセスできません。時間・ログ制限はありますが、すべての資源消費を防ぐものではありません。':'固定HTML/CSS/JSの隔離Previewです。コード編集はできません。画面内の入力・ボタンを操作できます。同期無限ループの停止は保証しません。');
  element.append(rendered.section);disposers.push(rendered.dispose);
 }
 return {element,dispose:()=>{for(const dispose of disposers)dispose();activeRunner?.stop('ページ移動により終了しました');}};
}
