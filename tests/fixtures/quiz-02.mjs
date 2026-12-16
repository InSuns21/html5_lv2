import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/02.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-02-q01": [
    "number",
    "string"
  ],
  "QUIZ-02-q02": [
    "object",
    "object",
    "function"
  ],
  "QUIZ-02-q03": [
    "4:8",
    "8:8"
  ],
  "QUIZ-02-q04": [
    "2:6",
    "false"
  ],
  "QUIZ-02-q05": [
    "undefined",
    "undefined",
    "false"
  ],
  "QUIZ-02-q06": [
    "Infinity",
    "NaN",
    "number"
  ],
  "QUIZ-02-q07": [
    "true",
    "true",
    "false"
  ],
  "QUIZ-02-q08": [
    "false",
    "false",
    "true"
  ],
  "QUIZ-02-q09": [
    "true",
    "false",
    "-Infinity"
  ],
  "QUIZ-02-q10": [
    "3:2"
  ],
  "QUIZ-02-q11": [
    "TypeError",
    "4"
  ],
  "QUIZ-02-q12": [
    "undefined",
    "3"
  ],
  "QUIZ-02-q13": [
    "bigint"
  ],
  "QUIZ-02-q14": [
    "ReferenceError"
  ],
  "QUIZ-02-q15": [
    "shared",
    "null-type",
    "array"
  ]
};
export const nodeIds=doc.questions.map(q=>q.id);
export function actualAnswer(q,logs){if(q.kind==='short')return logs[0];if(q.kind==='multiple')return q.options.filter(o=>logs.includes(o.text)).map(o=>o.id);return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}
