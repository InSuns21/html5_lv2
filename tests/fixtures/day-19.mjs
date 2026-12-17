import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/19.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
