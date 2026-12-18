import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/36.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-36-q01": [
    "3 false true"
  ],
  "QUIZ-36-q02": [
    "2 7"
  ],
  "QUIZ-36-q04": [
    "1 3"
  ],
  "QUIZ-36-q09": [
    "0 0"
  ],
  "QUIZ-36-q13": [
    "string 71"
  ],
  "QUIZ-36-q16": [
    "52 18"
  ]
};
const concept={
  "QUIZ-36-q03": [
    "b",
    "d"
  ],
  "QUIZ-36-q05": [
    "c"
  ],
  "QUIZ-36-q06": [
    "b"
  ],
  "QUIZ-36-q07": "replaceState",
  "QUIZ-36-q08": [
    "c"
  ],
  "QUIZ-36-q10": [
    "a"
  ],
  "QUIZ-36-q11": [
    "c"
  ],
  "QUIZ-36-q12": [
    "b"
  ],
  "QUIZ-36-q14": [
    "a",
    "b",
    "d"
  ],
  "QUIZ-36-q15": [
    "b"
  ],
  "QUIZ-36-q17": [
    "c"
  ],
  "QUIZ-36-q18": [
    "a",
    "b",
    "d"
  ],
  "QUIZ-36-q19": "close",
  "QUIZ-36-q20": [
    "b"
  ],
  "QUIZ-36-q21": [
    "c"
  ],
  "QUIZ-36-q22": [
    "b",
    "c"
  ],
  "QUIZ-36-q23": [
    "b"
  ],
  "QUIZ-36-q24": [
    "a"
  ],
  "QUIZ-36-q25": "visibilitychange",
  "QUIZ-36-q26": [
    "a"
  ],
  "QUIZ-36-q27": [
    "a",
    "d"
  ],
  "QUIZ-36-q28": [
    "c"
  ]
};
export const pureIds=new Set(["QUIZ-36-q01","QUIZ-36-q02","QUIZ-36-q16"]);
export function actualAnswer(q,logs){return q.code?q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id):concept[q.id];}
