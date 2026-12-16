import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/15.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["true","true","/a"],["number","true","true"],["150","20"],["6"],["false","true"],["A","B","M","C"],["1","2","3"],["resize:number"]];
