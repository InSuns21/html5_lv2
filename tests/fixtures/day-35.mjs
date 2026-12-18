import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/days/35.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const digest='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
export const expected={
 https:[['https: true','object function'],[digest]],
 http:[['http: false','undefined function'],['unavailable']],
 loopback:[['http: true','object function'],[digest]],
 frame:[['https: false','undefined function'],['unavailable']]
};
