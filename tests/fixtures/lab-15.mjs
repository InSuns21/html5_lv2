import {readFileSync} from 'node:fs';
const root=new URL('../../content/labs/15/',import.meta.url);
export const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
export const examples=doc.examples.map(example=>({example,source:Object.fromEntries(Object.entries(example.source).map(([key,path])=>[key,readFileSync(new URL(path,root),'utf8')]))}));
