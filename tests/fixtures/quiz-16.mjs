import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/16.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-16-q01": [
    "X",
    "Y",
    "M"
  ],
  "QUIZ-16-q04": [
    "9",
    "4"
  ],
  "QUIZ-16-q06": [
    "S",
    "B"
  ],
  "QUIZ-16-q10": [
    "5"
  ],
  "QUIZ-16-q11": [
    "DataCloneError"
  ]
};
export const concept={
  "QUIZ-16-q02": [
    "a",
    "c"
  ],
  "QUIZ-16-q03": [
    "b"
  ],
  "QUIZ-16-q05": [
    "a",
    "b",
    "c"
  ],
  "QUIZ-16-q07": [
    "c"
  ],
  "QUIZ-16-q08": [
    "b"
  ],
  "QUIZ-16-q09": [
    "b"
  ],
  "QUIZ-16-q12": [
    "c"
  ]
};
export function actualAnswer(q,logs){if(!q.code)return concept[q.id];if(q.kind==='short')return logs[0];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}
