import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples} from './fixtures/lab-14.mjs';
import {normalizeSource} from '../src/playground/model.js';
for(const {example,source} of examples)test(example.id+' fixed source contract',()=>{
 assert.equal(example.mode,'iframe');
 assert.equal(normalizeSource(example.mode,source).html,source.html);
 assert.equal(normalizeSource(example.mode,source).js,source.js);
 new vm.Script(source.js);
 assert.ok(example.expected.logLines.length>0);
 for(const line of example.expected.logLines)assert.ok(line.startsWith('log: '));
 assert.ok(example.reset.includes('iframe'));
});
