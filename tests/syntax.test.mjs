import test from 'node:test';
import assert from 'node:assert/strict';
import Prism from 'prismjs';
import {normalizeLanguage,inferQuestionLanguage,tokenizeCode} from '../src/syntax.js';
const flatten=t=>typeof t==='string'?t:Array.isArray(t)?t.map(flatten).join(''):flatten(t.content);
const types=t=>typeof t==='string'?[]:Array.isArray(t)?t.flatMap(types):[t.type,...types(t.content)];
test('nested HTML, CSS and JavaScript tokens retain exact source',()=>{
 const code='<style>.active { color: red; }</style>\n<script>const n = 1; console.log("あ");</script>\n<p id="x">&amp;</p>';
 const tokens=tokenizeCode(code,'html',Prism);
 assert.equal(flatten(tokens),code);
 for(const name of ['tag','attr-name','keyword','number','string','property','selector'])assert.ok(types(tokens).includes(name),name);
});
test('language aliases, quiz context and unknown fallback',()=>{
 assert.equal(normalizeLanguage('JS'),'javascript');assert.equal(normalizeLanguage('svg'),'markup');assert.equal(normalizeLanguage('css'),'css');
 assert.equal(normalizeLanguage('constructor'),null);
 assert.equal(inferQuestionLanguage('<p>A</p>'),'html');
 assert.equal(inferQuestionLanguage('const x = "<b>";'),'js');
 assert.equal(inferQuestionLanguage('1 + 2','classic script'),'js');
 assert.equal(inferQuestionLanguage('HTTP/1.1 200 OK'),null);
 for(const [source,lang,prism] of [['raw \n','unknown',Prism],['x','js',{}],['x'.repeat(50001),'js',Prism],['x','js',{languages:{javascript:{}},tokenize(){throw Error('fallback');}}]])assert.deepEqual(tokenizeCode(source,lang,prism),[source]);
});
test('JS regex, template interpolation and comment preserve original text',()=>{
 const code='// 日本語\nconst regex = /a+/g;\nconst s = '+String.fromCharCode(96)+'value '+String.fromCharCode(36)+'{1 + 2}'+String.fromCharCode(96)+';\nconsole.log(s);';
 const tokens=tokenizeCode(code,'js',Prism);
 assert.equal(flatten(tokens),code);
 for(const name of ['comment','regex','template-string','interpolation','number','function'])assert.ok(types(tokens).includes(name),name);
});
