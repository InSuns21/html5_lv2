import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/29.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["start 0","open 1","1 event-1","2 event-2","3 event-3","closed 2"],["open 1 1","data 1 event-1","data 2 event-2","data 3 event-3","error 0","open 2 1","data 1 event-1","stop 2"],["start 0","error 2"]];
