import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/14.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-14-q01": [
    "A/KeyA/true",
    "空"
  ],
  "QUIZ-14-q04": [
    "代入",
    "input:甲",
    "change:乙"
  ],
  "QUIZ-14-q06": [
    "input:false",
    "false"
  ],
  "QUIZ-14-q07": [
    "true/true"
  ],
  "QUIZ-14-q08": [
    "wheel:12/0"
  ],
  "QUIZ-14-q10": [
    "false",
    "X"
  ],
  "QUIZ-14-q11": [
    "0/1"
  ],
  "QUIZ-14-q14": [
    "7"
  ]
};
export const concept={
  "QUIZ-14-q02": [
    "c"
  ],
  "QUIZ-14-q03": [
    "a"
  ],
  "QUIZ-14-q05": [
    "b"
  ],
  "QUIZ-14-q09": [
    "c"
  ],
  "QUIZ-14-q12": [
    "b"
  ],
  "QUIZ-14-q13": [
    "a",
    "c",
    "d"
  ]
};
export function actualAnswer(q,logs){if(!q.code)return concept[q.id];if(q.kind==='short')return logs[0];if(q.kind==='multiple')return q.options.filter(o=>logs.includes(o.text)).map(o=>o.id);return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}
