import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/17.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[['https://example.test:8443/items?q=7#top','https:','example.test:8443','example.test','8443','/items','?q=7','#top'],['/','#initial','true'],[],[],[],['1','1','2','1','true'],['1:#one','0:#zero','1:#one'],['SecurityError','DataCloneError']];
