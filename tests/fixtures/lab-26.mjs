import {readFileSync} from 'node:fs';
const root=new URL('../../content/labs/26/',import.meta.url);
export const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
export const examples=doc.examples.map(e=>({example:e,source:readFileSync(new URL(e.source.js,root),'utf8')}));
export const edits=[["views","const copy = bytes.slice(1, 3);","const copy = bytes.subarray(1, 3);","sharedCopy"],["endian","const little = true;","const little = false;","bigEndian"],["convert","[-1, 256, 2.5, 3.5]","[0, 255, 1.5, 2.5]","ties"],["blob","bytes.subarray(1)","bytes.subarray(0)","whole"]];
