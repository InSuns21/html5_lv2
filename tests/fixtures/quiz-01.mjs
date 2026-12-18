import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/01.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-01-q01": [
    "51",
    "6"
  ],
  "QUIZ-01-q02": [
    "2 3"
  ],
  "QUIZ-01-q03": [
    "BUTTON DIV"
  ],
  "QUIZ-01-q04": [
    "0 <b>A</b>"
  ],
  "QUIZ-01-q06": [
    "1 2"
  ],
  "QUIZ-01-q09": [
    "255,0,0,255"
  ],
  "QUIZ-01-q13": [
    "string null"
  ],
  "QUIZ-01-q15": [
    "3 text/plain"
  ],
  "QUIZ-01-q16": [
    "1,2"
  ],
  "QUIZ-01-q27": [
    "true false"
  ]
};
const concept={
  "QUIZ-01-q05": [
    "b"
  ],
  "QUIZ-01-q07": "pushState",
  "QUIZ-01-q08": [
    "a",
    "c"
  ],
  "QUIZ-01-q10": "createElementNS",
  "QUIZ-01-q11": [
    "b"
  ],
  "QUIZ-01-q12": [
    "a",
    "b"
  ],
  "QUIZ-01-q14": [
    "b"
  ],
  "QUIZ-01-q17": [
    "d"
  ],
  "QUIZ-01-q18": [
    "c"
  ],
  "QUIZ-01-q19": [
    "a",
    "c"
  ],
  "QUIZ-01-q20": "clearWatch",
  "QUIZ-01-q21": [
    "b"
  ],
  "QUIZ-01-q22": [
    "a",
    "c"
  ],
  "QUIZ-01-q23": [
    "b"
  ],
  "QUIZ-01-q24": [
    "d"
  ],
  "QUIZ-01-q25": "visibilitychange",
  "QUIZ-01-q26": [
    "a"
  ],
  "QUIZ-01-q28": [
    "a",
    "c"
  ],
  "QUIZ-01-q29": [
    "b"
  ],
  "QUIZ-01-q30": [
    "c"
  ]
};
export const pureIds=new Set(['QUIZ-01-q01','QUIZ-01-q02','QUIZ-01-q15','QUIZ-01-q16','QUIZ-01-q27']);
export function actualAnswer(q,logs){return q.code?q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id):concept[q.id];}
