import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/13.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[
  [
    "before",
    "ready",
    "after"
  ],
  [
    "parent capture:1",
    "child capture:2",
    "child bubble:2",
    "parent bubble:3"
  ],
  [
    "capture",
    "target"
  ],
  [
    "save/panel"
  ],
  [
    "first",
    "second"
  ],
  [
    "false/true",
    "true/false"
  ],
  [
    "hit"
  ],
  [
    "once",
    "abortable"
  ],
  [
    "A:3"
  ],
  [
    "false",
    "true",
    "submit:true"
  ]
];
export const nodeIndices=[0,5,7];
