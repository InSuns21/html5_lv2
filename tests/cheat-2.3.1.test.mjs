import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.3.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.3.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.3.1 fixed answer keys, IDs, coverage and links',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["getContext","CanvasRenderingContext2D","100","ビットマップ","JavaScript","beginPath()","moveTo","lineTo","stroke","fill","rect","false","false","fillRect","strokeRect","clearRect","255,0,0,255","0,0,0,0","残る","arc","0,10","IndexSizeError","arcTo","quadraticCurveTo","bezierCurveTo","font","measureText","fillText","strokeText","基準線","変更しない","save()","restore()","戻さない","clip","戻らない","戻る","残る","translate","scale","rotate","30,25","50,45","setTransform","移動しない","globalAlpha","1","0.5","globalCompositeOperation","source-over","透明","drawImage()","描画先","画像元","createImageData","8","Uint8ClampedArray","128","putImageData","SecurityError"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const [i,h] of holes.entries()){assert.equal(h.id,'CHEAT-2.3.1-h'+String(i+1).padStart(2,'0'));assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.ok(h.relatedIds.includes('REF-2.3.1'));assert.ok(['LAB-19','LAB-20'].includes(h.labId));}
});
