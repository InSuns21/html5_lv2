import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/15.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-15-q01": [
    "true/true"
  ],
  "QUIZ-15-q04": [
    "140",
    "40"
  ],
  "QUIZ-15-q06": [
    "A",
    "B",
    "C"
  ],
  "QUIZ-15-q07": [
    "A",
    "B",
    "M",
    "T"
  ],
  "QUIZ-15-q10": [
    "6"
  ]
};
export const concept={
  "QUIZ-15-q02": [
    "a",
    "c",
    "d"
  ],
  "QUIZ-15-q03": [
    "c"
  ],
  "QUIZ-15-q05": [
    "b"
  ],
  "QUIZ-15-q08": [
    "a",
    "c",
    "d"
  ],
  "QUIZ-15-q09": [
    "d"
  ],
  "QUIZ-15-q11": [
    "a"
  ],
  "QUIZ-15-q12": [
    "b"
  ]
};
export function actualAnswer(q,logs){if(!q.code)return concept[q.id];if(q.kind==='short')return logs[0];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}
