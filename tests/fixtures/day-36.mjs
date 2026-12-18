import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/36.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[
  [
    "sync 0 1",
    "after 0 2",
    "micro 2",
    "micro 2"
  ],
  [
    "0,0,255,255",
    "255,0,0,255"
  ],
  [
    "2,1",
    "513",
    "3"
  ],
  [
    "true",
    "false",
    "false",
    "false"
  ]
];
