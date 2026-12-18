import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/28.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["0 true","InvalidStateError","open 1","queued 6","message 地図","closing 2","close 3 1000 done"],["true 3","true 4,5,6"],["InvalidAccessError","SyntaxError","1","1000 true"],["error","close 3 1006 false"]];
