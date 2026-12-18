import fs from 'node:fs';
export const doc=JSON.parse(fs.readFileSync(new URL('../../content/days/31.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["sent","42"],["99 6 false"],["0","7"],["DataCloneError","undefined undefined object"],["true true true"]];
