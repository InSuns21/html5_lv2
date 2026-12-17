import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/17.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-17-q01": [
    "example.test:8443",
    "example.test",
    "8443"
  ],
  "QUIZ-17-q02": [
    "/map",
    "?q=3",
    "#north"
  ],
  "QUIZ-17-q05": [
    "1",
    "1",
    "#third"
  ],
  "QUIZ-17-q06": [
    "9",
    "2"
  ],
  "QUIZ-17-q08": [
    "end"
  ],
  "QUIZ-17-q09": [
    "SecurityError",
    "DataCloneError"
  ],
  "QUIZ-17-q11": [
    "https:",
    "empty",
    "example.test"
  ],
  "QUIZ-17-q12": [
    "1:#one"
  ]
};
export const concept={
  "QUIZ-17-q03": [
    "c"
  ],
  "QUIZ-17-q04": [
    "a",
    "b",
    "c"
  ],
  "QUIZ-17-q07": [
    "a"
  ],
  "QUIZ-17-q10": [
    "d"
  ]
};
export function actualAnswer(q,logs){if(q.kind==='short')return 'replaceState';if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}
