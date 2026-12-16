import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/06.json',import.meta.url),'utf8'));
// Independently reviewed concept answer keys; code questions are checked by execution.
export const conceptualExpected={
  "QUIZ-06-q16": [
    "a",
    "c"
  ],
  "QUIZ-06-q17": [
    "b"
  ]
};
