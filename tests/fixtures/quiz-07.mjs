import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/07.json',import.meta.url),'utf8'));
// Concept answer keys independently reviewed against ECMA-262.
export const conceptualExpected={"QUIZ-07-q15":["a","c"],"QUIZ-07-q16":["b"]};
