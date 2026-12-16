import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/10.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-10-q01": [
    "true",
    "end",
    "12"
  ],
  "QUIZ-10-q02": [
    "start",
    "outside",
    "9"
  ],
  "QUIZ-10-q03": [
    "after",
    "bad"
  ],
  "QUIZ-10-q04": [
    "main",
    "E",
    "close",
    "R"
  ],
  "QUIZ-10-q05": [
    "cleanup",
    "caller",
    "fail"
  ],
  "QUIZ-10-q06": [
    "caller",
    "cleanup",
    "recovered"
  ],
  "QUIZ-10-q07": [
    "5"
  ],
  "QUIZ-10-q08": [
    "s1",
    "e1",
    "s2",
    "e2"
  ],
  "QUIZ-10-q09": [
    "s1",
    "s2",
    "e1",
    "e2",
    "done"
  ],
  "QUIZ-10-q10": [
    "Y",
    "X",
    "X/Y"
  ],
  "QUIZ-10-q11": [
    "error",
    "still"
  ],
  "QUIZ-10-q12": [
    "0",
    "4,5"
  ],
  "QUIZ-10-q13": [
    "20"
  ],
  "QUIZ-10-q14": [
    "12"
  ],
  "QUIZ-10-q15": [
    "start",
    "caller",
    "handled"
  ]
};
export function actualAnswer(q,logs){
 if(q.kind==='short')return logs[0];
 if(q.kind==='multiple')return q.options.filter(o=>logs.includes(o.text)).map(o=>o.id);
 return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);
}
