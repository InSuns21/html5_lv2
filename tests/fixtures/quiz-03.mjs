import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/03.json',import.meta.url),'utf8'));
export const predicates={"QUIZ-03-q04":"true","QUIZ-03-q08":"nine","QUIZ-03-q15":"true"};
export function expectedSelection(q,valueFor){
 const criterion=predicates[q.id];if(!criterion)throw Error('Missing predicate: '+q.id);
 return q.options.filter(o=>valueFor(o.text)===(criterion==='true'?true:9)).map(o=>o.id);
}
