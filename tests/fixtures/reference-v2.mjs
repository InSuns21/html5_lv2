// Synthetic fixture for infrastructure tests. Not a published teaching document.
const common={aliases:[],constraints:[],relatedIds:['DAY-31','LAB-31'],sourceIds:['html'],scopeDetailIds:['detail-worker']};
export const reference={
 id:'REF-2.8.1',kind:'reference',title:'Web Workers',status:'verified',scope:['2.8.1'],prerequisites:[],
 referenceVersion:2,summary:'Worker APIと用語の索引です。',
 sources:[{id:'html',title:'HTML Living Standard',url:'https://html.spec.whatwg.org/multipage/workers.html',checked:'2026-12-19'}],
 sections:[{id:'REF-2.8.1-s1',title:'通信',items:[
 {...common,id:'REF-2.8.1-post-message',kind:'method',name:'Worker.postMessage()',aliases:['postMessage','メッセージ送信'],summary:'Workerに値を送信します。',
 syntax:'worker.postMessage(message, transfer);',syntaxLanguage:'javascript',
 parameters:[{name:'message',type:'any',required:true,description:'送信する値。'},{name:'transfer',type:'sequence<object>',required:false,defaultValue:'[]',description:'転送対象。'}],
 returns:{type:'undefined',description:'値を返しません。'},exceptions:[{name:'DataCloneError',condition:'複製できない値を送信した場合。'}],
 constraints:['Worker側の受信処理が必要です。'],example:{language:'javascript',code:'worker.postMessage({ text: "<img src=x>" });',context:'workerは生成済みのWorkerです。',labId:'LAB-31'},
 relatedIds:['REF-2.8.1-clone','DAY-31']},
 {...common,id:'REF-2.8.1-clone',kind:'concept',name:'構造化クローン',aliases:['structured clone'],summary:'値を複製して受け渡す仕組みです。',scopeDetailIds:['detail-clone']},
 {...common,id:'REF-2.8.1-message',kind:'event',name:'Worker.message',summary:'メッセージを受信した場合のイベントです。',syntax:'worker.addEventListener("message", handler);',syntaxLanguage:'javascript',event:{type:'MessageEvent',target:'Worker',description:'Workerからメッセージが届いたとき。'},example:{language:'javascript',code:'worker.onmessage = e => console.log(e.data);',context:'workerは生成済みです。'}},
 {...common,id:'REF-2.8.1-onmessage',kind:'property',name:'Worker.onmessage',summary:'メッセージのイベントハンドラーです。',syntax:'worker.onmessage = handler;',syntaxLanguage:'javascript',value:{type:'EventHandler',description:'イベントハンドラー。',readOnly:false},example:{language:'javascript',code:'worker.onmessage = null;',context:'workerは生成済みです。'}}
 ]}]
};
export function corpus(){
 const tasks=[{id:reference.id,kind:'reference',title:reference.title,asset:'content/reference/test.json',scope:['2.8.1'],dependencies:[]},
 {id:'DAY-31',kind:'lesson',title:'Worker',asset:'day.json',dependencies:[]},{id:'LAB-31',kind:'lab',title:'Worker実験',asset:'lab/',dependencies:[]}];
 const coverage={items:[{id:'2.8.1',domain:'2.8',group:'その他',title:'Worker'}]};
 const details={items:['detail-worker','detail-clone'].map(id=>({id,scope:'2.8.1',terms:[],lessonIds:['DAY-31'],referenceId:reference.id,cheatsheetId:'CHEAT-2.8.1',quizIds:[],labIds:['LAB-31']}))};
 return {tasks,coverage,details,documents:[structuredClone(reference)],states:{'REF-2.8.1':'plan_done','DAY-31':'plan','LAB-31':'plan'}};
}
