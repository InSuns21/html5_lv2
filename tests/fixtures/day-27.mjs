import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/27.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["0","1","4 200","fixture 42","fixed"],["load 4 200 true","load 4 404 false"],["true","42","InvalidStateError","true"],["loadstart,abort,loadend","0 0"],["load 200 fixed","error 0 null"],["404 false","fixture error"]];
