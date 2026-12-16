import {readFileSync} from 'node:fs';
const root=new URL('../../content/labs/06/',import.meta.url);
export const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
export const examples=doc.examples.map(e=>({example:e,source:readFileSync(new URL(e.source.js,root),'utf8')}));
