import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/26.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["8","8 8","2 4 2","2 true","1 4"],["10,99,30,40","99,30 true","20,77 false","10,20,30,40"],["255,0,1,2,3","0,255,255,2,4","127,-128,-1","0,100,200"],["258 513","1,18,52,0","1,52,18,0","RangeError","RangeError"],["2 text/plain","BC 65,90,67","66,67"],["true","AB","TypeError","AB"]];
