import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/34.json',import.meta.url),'utf8'));
export const expected={"QUIZ-34-q02":["true","false","true"],"QUIZ-34-q09":["load 200 fixed","error 0 null"],"QUIZ-34-q11":["200","fixed","42"]};
const concept={"QUIZ-34-q01":["a","b"],"QUIZ-34-q03":["a","c"],"QUIZ-34-q04":"Origin","QUIZ-34-q05":["b","c","d"],"QUIZ-34-q06":["b"],"QUIZ-34-q07":["c"],"QUIZ-34-q08":["a"],"QUIZ-34-q10":["b","d"],"QUIZ-34-q12":"Access-Control-Expose-Headers","QUIZ-34-q13":["c"],"QUIZ-34-q14":["b"],"QUIZ-34-q15":["d"]};
export function actualAnswer(q,logs){return q.code?q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id):concept[q.id];}
