import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/09.json',import.meta.url),'utf8'));
export const expected={
  "QUIZ-09-q01": [
    "A",
    "B",
    "C",
    "4"
  ],
  "QUIZ-09-q02": [
    "waiting",
    "ok"
  ],
  "QUIZ-09-q03": [
    "false",
    "3"
  ],
  "QUIZ-09-q04": [
    "undefined"
  ],
  "QUIZ-09-q05": [
    "X",
    "8"
  ],
  "QUIZ-09-q06": [
    "late"
  ],
  "QUIZ-09-q07": [
    "close",
    "data"
  ],
  "QUIZ-09-q08": [
    "cleanup"
  ],
  "QUIZ-09-q09": [
    "first",
    "last",
    "P",
    "T"
  ],
  "QUIZ-09-q10": [
    "S",
    "A",
    "B",
    "C"
  ],
  "QUIZ-09-q11": [
    "sync",
    "timer",
    "end timer",
    "done"
  ],
  "QUIZ-09-q12": [
    "1",
    "2"
  ],
  "QUIZ-09-q13": [
    "recovered"
  ],
  "QUIZ-09-q14": [
    "18"
  ],
  "QUIZ-09-q15": [
    "caught",
    "cleanup",
    "next"
  ]
};
export function actualAnswer(q,logs){
 if(q.kind==='short')return logs[0];
 if(q.kind==='multiple')return q.options.filter(o=>logs.includes(o.text)).map(o=>o.id);
 return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);
}
