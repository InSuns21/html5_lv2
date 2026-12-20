import test from 'node:test';
import assert from 'node:assert/strict';
import {migrationRows} from '../scripts/lab-public-migration.mjs';
test('all 34 labs and 96 examples have a unique migration decision and exact source evidence',async()=>{
 const rows=await migrationRows();
 assert.equal(rows.length,96);assert.equal(new Set(rows.map(r=>r.docId)).size,34);
 const counts={};for(const row of rows){
  counts[row.mode]=(counts[row.mode]??0)+1;
  assert.ok(row.context&&row.requirements.length&&row.reset&&row.expected&&row.references.length&&row.reason&&row.risks);
  assert.ok(Object.values(row.sources).every(s=>/^[0-9a-f]{64}$/.test(s.sha256)));
  assert.equal(!!row.pin,['candidate-worker','candidate-fixed-dom'].includes(row.mode));
  assert.equal(row.publication,'read-only; independent release review pending');
 }
 assert.deepEqual(counts,{'candidate-worker':36,'candidate-fixed-dom':31,local:27,device:1,legacy:1});
});
