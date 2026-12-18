import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/01.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[
  [
    "null",
    "Hello",
    "BODY"
  ],
  [
    "A",
    "rgb(0, 128, 0)",
    "1",
    "2"
  ],
  [
    "2"
  ],
  [
    "classic:false",
    "module:true",
    "DOMContentLoaded:true"
  ]
];
