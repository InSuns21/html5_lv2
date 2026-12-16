import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/23.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-23-q01": [
    "72"
  ],
  "QUIZ-23-q02": [
    "true",
    "false",
    "true"
  ],
  "QUIZ-23-q03": [
    "1",
    "b"
  ],
  "QUIZ-23-q04": [
    "[object Object]",
    "4"
  ],
  "QUIZ-23-q05": [
    "a,b",
    "null"
  ],
  "QUIZ-23-q06": [
    "null",
    "S"
  ],
  "QUIZ-23-q07": [
    "false",
    "false",
    "1"
  ],
  "QUIZ-23-q08": [
    "2",
    "0"
  ],
  "QUIZ-23-q09": [
    "SyntaxError"
  ],
  "QUIZ-23-q10": [
    "false",
    "true",
    "true"
  ],
  "QUIZ-23-q13": [
    "null"
  ]
};
export const known={
  "QUIZ-23-q11": [
    "d"
  ],
  "QUIZ-23-q12": [
    "a"
  ],
  "QUIZ-23-q14": "QuotaExceededError",
  "QUIZ-23-q15": [
    "a",
    "c"
  ]
};
export function actualAnswer(q,logs){return q.kind==='short'?logs[0]:q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}
