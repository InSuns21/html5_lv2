import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/13.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-13-q01": [
    "A",
    "B",
    "C"
  ],
  "QUIZ-13-q02": [
    "parent-cap",
    "child-cap:2",
    "child:2",
    "parent-bubble"
  ],
  "QUIZ-13-q03": [
    "item/list"
  ],
  "QUIZ-13-q04": [
    "P1",
    "C"
  ],
  "QUIZ-13-q05": [
    "C1",
    "C2"
  ],
  "QUIZ-13-q06": [
    "capture",
    "first"
  ],
  "QUIZ-13-q07": [
    "true/false",
    "false/true"
  ],
  "QUIZ-13-q08": [
    "true",
    "false"
  ],
  "QUIZ-13-q09": [
    "hit",
    "end"
  ],
  "QUIZ-13-q10": [
    "once",
    "normal",
    "normal"
  ],
  "QUIZ-13-q11": [
    "true",
    "false"
  ],
  "QUIZ-13-q12": [
    "false",
    "submit:true"
  ],
  "QUIZ-13-q13": [
    "null"
  ],
  "QUIZ-13-q14": [
    "11"
  ],
  "QUIZ-13-q15": [
    "capture",
    "target",
    "bubble"
  ]
};
export const nodeIds=["QUIZ-13-q01","QUIZ-13-q07","QUIZ-13-q10"];
export function actualAnswer(q,logs){
 if(q.kind==='short')return logs[0];
 if(q.kind==='multiple')return q.options.filter(o=>logs.includes(o.text)).map(o=>o.id);
 return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);
}
