import fs from 'node:fs';
export const doc=JSON.parse(fs.readFileSync(new URL('../../content/days/33.json',import.meta.url),'utf8'));
export const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
export const historicalExpected=[['UPDATEREADY','swap'],['switch','detach','InvalidStateError','InvalidStateError'],['initial','new-version']];
