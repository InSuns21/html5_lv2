import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/14.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[
  [
    "property",
    "listener"
  ],
  [
    "init",
    "init"
  ],
  [
    "assigned",
    "input:A",
    "change:AB"
  ],
  [
    "invalid:false",
    "false",
    "true"
  ],
  [
    "A/KeyA/false",
    "A/KeyA/true",
    "up:A",
    "value:"
  ],
  [
    "true/true",
    "0/1/20"
  ],
  [
    "wheel:3/1"
  ],
  [
    "false",
    "A"
  ],
  [
    "touchstart:1/7",
    "touchend:0/7"
  ],
  [
    "42",
    "after"
  ]
];
