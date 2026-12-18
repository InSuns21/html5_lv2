import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/24.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[["pending true true","InvalidStateError","0 1 versionchange","done true","true 1 notes","true"],["1 true true","first","second","true","complete"],["first success","ConstraintError","abort ConstraintError","readonly","ReadOnlyError","true"],["versionchange 1 2","2 new","VersionError"]];
