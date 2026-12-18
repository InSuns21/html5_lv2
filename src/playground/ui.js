import {node} from '../render.js';
import {createRunner} from './sandbox.js';
import {isLoopback} from './model.js';
import {renderExample} from './editor-ui.js';
export function renderLab(doc,sourceData){
 const element=node('div'),disposers=[],localEnabled=isLoopback(location.origin);
 const sources=sourceData?.id===doc.id&&sourceData.examples&&typeof sourceData.examples==='object'?sourceData.examples:{};
 element.append(node('p','予測 → 実行 → 結果の理由を確認 → 条件を変える。ログは学習用に整形した表示です。',{class:'muted'}));
 for(const example of doc.examples){
  const raw=Object.hasOwn(sources,example.id)?sources[example.id]:null;
  const {section,dispose}=renderExample(example,raw,localEnabled,createRunner);element.append(section);disposers.push(dispose);
 }
 return {element,dispose:()=>{for(const dispose of disposers)dispose();}};
}
