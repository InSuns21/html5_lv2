import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/35.json',import.meta.url),'utf8'));
export const expected={"QUIZ-35-q09":["false undefined function"],"QUIZ-35-q10":["http: true"]};
const concept={"QUIZ-35-q01":["a","b","d"],"QUIZ-35-q02":["b"],"QUIZ-35-q03":["c"],"QUIZ-35-q04":["a","b"],"QUIZ-35-q05":["c"],"QUIZ-35-q06":"isSecureContext","QUIZ-35-q07":["a","b","c"],"QUIZ-35-q08":["b"],"QUIZ-35-q11":["b","c"],"QUIZ-35-q12":["c"],"QUIZ-35-q13":"Mixed Content"};
export function actualAnswer(q,logs){return q.code?q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id):concept[q.id];}
