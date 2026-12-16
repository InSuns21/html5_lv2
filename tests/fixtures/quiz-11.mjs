import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/11.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-11-q01": [
    "P",
    "null"
  ],
  "QUIZ-11-q02": [
    "1/4"
  ],
  "QUIZ-11-q03": [
    "true",
    "null"
  ],
  "QUIZ-11-q04": [
    "1/赤",
    "null"
  ],
  "QUIZ-11-q05": [
    "null",
    "true",
    "\"\""
  ],
  "QUIZ-11-q06": [
    "true",
    "5",
    "true"
  ],
  "QUIZ-11-q07": [
    "ACB",
    "3"
  ],
  "QUIZ-11-q08": [
    "AB"
  ],
  "QUIZ-11-q09": [
    "NotFoundError"
  ],
  "QUIZ-11-q10": [
    "0/<i>山</i>",
    "1/山"
  ],
  "QUIZ-11-q11": [
    "false",
    "null"
  ],
  "QUIZ-11-q12": [
    "hidden",
    "child",
    "attribute removed"
  ],
  "QUIZ-11-q13": [
    "none/1",
    "\"\""
  ],
  "QUIZ-11-q14": [
    "2"
  ]
};
export const nodeIds=[];
export function actualAnswer(q,logs){
 if(q.kind==='short')return logs[0];
 if(q.kind==='multiple')return q.options.filter(o=>logs.includes(o.text)).map(o=>o.id);
 return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);
}
