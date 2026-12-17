import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/16.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const expected=[['true','false','false'],['before','after','receive:7'],['local:9','DataCloneError','received:7'],['sent','right'],['SecurityError','reply:fixture-pong']];
