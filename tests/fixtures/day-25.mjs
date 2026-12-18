import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/25.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[['2','a.txt','true','true'],['true note.txt 0','3 5 text/plain','3 あ','5 1 0'],['AB','2 65,66','data:text/plain;base64,QUI='],['0 null null','true 1','InvalidStateError','load 2 ok','end','2 true'],['abort 2 null','end','after 2 null']];
