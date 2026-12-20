import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {loadCorpus} from './validate.mjs';
import {CANDIDATE_PINS,DOM_PINS} from './lab-candidate-pins.mjs';
import {candidateEntry,domCandidateEntry} from './build-lab-candidate.mjs';
const root=new URL('../',import.meta.url);
const reasons={
 'LAB-15':'ダイアログ・ポップアップ権限を隔離環境へ付与しない。',
 'LAB-16':'実際の複数ウィンドウ・origin間通信には専用環境が必要。',
 'LAB-17':'History/Locationの実遷移を教材の履歴から隔離する。',
 'LAB-18':'開発者ツール・デバッグ操作は専用環境で行う。',
 'LAB-23':'Storageのorigin・容量・イベントを教材データから隔離する。',
 'LAB-24':'IndexedDBの永続データとトランザクションを専用環境に隔離する。',
 'LAB-27':'XHRの実HTTP応答とCORSには専用サーバーが必要。',
 'LAB-28':'WebSocketの実通信には専用サーバーが必要。',
 'LAB-29':'SSEの実イベント配信には専用サーバーが必要。',
 'LAB-30':'位置情報・端末センサーは権限・実機条件が必要。',
 'LAB-31':'Workerのライフサイクル・転送を専用環境で実測する。',
 'LAB-32':'Performance/Visibilityの実タイミング・リソースを専用環境で計測する。',
 'LAB-33':'旧APIは歴史説明、現行のキャッシュ/オフライン挙動は専用環境で検証する。',
 'LAB-34':'実CORS応答・複数originが必要。',
 'LAB-35':'実TLS・証明書の検証には専用サーバーが必要。'
};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function migrationRows(){
 const corpus=await loadCorpus(),rows=[],seen=new Set();
 for(const task of corpus.tasks.filter(t=>t.kind==='lab')){
  const doc=corpus.documents.find(d=>d.id===task.id);
  if(!doc||doc.status!=='verified'||corpus.states[doc.id]!=='plan_done')throw Error('Unverified lab: '+task.id);
  for(const e of doc.examples){
   if(seen.has(e.id))throw Error('Duplicate example '+e.id);seen.add(e.id);
   const sources={},raw={};
   for(const [role,name] of Object.entries(e.source)){
    const path=task.asset+name;
    if(!corpus.files.has(path))throw Error('Missing source '+path);
    const bytes=await readFile(new URL(path,root));
    sources[role]={path,sha256:hash(bytes)};
    raw[role]=bytes.toString('utf8');
   }
   let pin=null,reason,risks,mode;
   if(e.mode==='worker'){
    pin=candidateEntry(CANDIDATE_PINS[e.id],doc,e,raw);
    mode='candidate-worker';reason='純粋JSを隔離Workerで明示実行・編集可能。';
    risks='時間・ログ制限は全資源消費の完全な防止ではない。';
   }else if(e.mode==='iframe'){
    pin=domCandidateEntry(DOM_PINS[e.id],doc,e,raw);
    mode='candidate-fixed-dom';reason='ハッシュ固定HTML/CSS/JSのみ、操作可能・編集不可。';
    risks='同期無限ループの停止保証なし。実機・ブラウザー差は別検証。';
   }else{
    mode=e.mode;reason=reasons[doc.id];
    risks='専用手順・権限・実機・旧仕様の制約を維持。';
    if(!reason||CANDIDATE_PINS[e.id]||DOM_PINS[e.id])throw Error('Unexpected fallback '+e.id);
   }
   rows.push({id:e.id,docId:doc.id,oldMode:e.mode,mode,context:e.context,requirements:e.requirements,sources,expected:e.expected,reset:e.reset,references:doc.sources.filter(s=>e.sourceRefs.includes(s.id)),existingEvidence:e.test,pin:pin&&{sha256:pin.sha256,version:pin.version},reason,risks,publication:'read-only; independent release review pending',test:{path:'tests/browser/lab-'+doc.id.slice(-2)+'.spec.mjs',project:pin?'chromium-candidate':'chromium'}});
  }
 }
 for(const id of [...Object.keys(CANDIDATE_PINS),...Object.keys(DOM_PINS)])if(!seen.has(id))throw Error('Orphan pin '+id);
 return rows;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)console.log(JSON.stringify(await migrationRows(),null,2));
