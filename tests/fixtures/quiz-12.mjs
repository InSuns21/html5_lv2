import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/12.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-12-q01": [
    "1",
    "2"
  ],
  "QUIZ-12-q02": [
    "B"
  ],
  "QUIZ-12-q03": [
    "2",
    "1"
  ],
  "QUIZ-12-q04": [
    "null",
    "0",
    "SyntaxError"
  ],
  "QUIZ-12-q05": [
    "1/2"
  ],
  "QUIZ-12-q06": [
    "1/B",
    "0"
  ],
  "QUIZ-12-q07": [
    "static",
    "detached",
    "one child"
  ],
  "QUIZ-12-q08": [
    "string",
    "number"
  ],
  "QUIZ-12-q09": [
    "初期/現在",
    "初期"
  ],
  "QUIZ-12-q10": [
    "yes/false",
    "yes/true"
  ],
  "QUIZ-12-q11": [
    "false/true",
    "true/false"
  ],
  "QUIZ-12-q12": [
    "false",
    "true",
    "false"
  ],
  "QUIZ-12-q13": [
    "invalid",
    "submit:true"
  ],
  "QUIZ-12-q14": [
    "2"
  ]
};
export const nodeIds=[];
export function actualAnswer(q,logs){
 if(q.kind==='short')return logs[0];
 if(q.kind==='multiple')return q.options.filter(o=>logs.includes(o.text)).map(o=>o.id);
 return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);
}
