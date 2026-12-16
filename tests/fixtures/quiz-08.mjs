import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/08.json',import.meta.url),'utf8'));
// Concept answer keys independently reviewed against ECMA-262.
export const conceptualExpected={"QUIZ-08-q15":["a","c"],"QUIZ-08-q16":["b"]};
