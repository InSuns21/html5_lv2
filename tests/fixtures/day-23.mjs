import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/23.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["null","string","7","8","null"],["[object Object]","A:3"],["true","false","true","true"],["2","a,b","null","0"],["dark"]];
