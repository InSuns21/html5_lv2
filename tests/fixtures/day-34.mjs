import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/34.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[['true','false','false','false'],['200 42','TypeError'],['200','fixed','application/json; charset=utf-8'],['omit 200','include TypeError'],['opaque 0','null']];
