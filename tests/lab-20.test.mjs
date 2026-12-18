import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples} from './fixtures/lab-20.mjs';
import {normalizeSource} from '../src/playground/model.js';
for(const {example,source} of examples)test(example.id+' fixed source contract',()=>{
 assert.equal(example.mode,'iframe');
 const normalized=normalizeSource(example.mode,source);
 assert.equal(normalized.html,source.html);
 assert.equal(normalized.js,source.js);
 assert.match(source.html,/<canvas id="canvas" width="220"/);
 new vm.Script(source.js);
 assert.ok(example.expected.logLines.length>0);
 for(const lines of [example.expected.logLines,...Object.values(example.expected.alternatives)])for(const line of lines)assert.ok(line.startsWith('log: '));
 assert.ok(example.reset.includes('iframe'));
});
