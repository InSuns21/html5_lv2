import fs from 'node:fs';
export const doc=JSON.parse(fs.readFileSync(new URL('../../content/days/30.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[['start','35.5 139.5 12','done'],['registered number','position 35.5','stopped'],['error 2'],['30 20 -10 false'],['2 9.8','15 20']];
