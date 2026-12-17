'use strict';
const output = document.querySelector('#output');
const status = document.querySelector('#status');
const button = id => document.getElementById(id);
const originalDocument = document;
let baseLength, stage = 0, pending = false;
const log = text => { output.textContent += text + '\n'; };
function controls() {
 const n = history.state?.lab17;
 button('init').disabled = stage !== 0;
 button('one').disabled = pending || stage !== 1;
 button('two').disabled = pending || stage !== 2;
 button('replace').disabled = pending || stage !== 3;
 button('back').disabled = pending || stage !== 4 || n !== 3;
 button('forward').disabled = pending || stage !== 4 || n !== 1;
 button('go').disabled = pending || stage !== 4 || n !== 3;
 button('errors').disabled = pending || stage !== 4;
}
function report(action) {
 const text = 'state=' + history.state.lab17 + '; hash=' + location.hash +
   '; delta=' + (history.length - baseLength) + '; same=' + (document === originalDocument);
 status.textContent = text;
 log(action + ': ' + text);
 controls();
}
button('init').addEventListener('click', () => {
 baseLength = history.length;
 history.replaceState({lab17:0}, '', '#zero');
 stage = 1; report('init');
});
button('one').addEventListener('click', () => {
 const model = {lab17:1};
 history.pushState(model, '', '#one');
 model.lab17 = 99;
 stage = 2; report('push');
});
button('two').addEventListener('click', () => {
 history.pushState({lab17:2}, '', '#two');
 stage = 3; report('push');
});
button('replace').addEventListener('click', () => {
 history.replaceState({lab17:3}, '', '#three');
 stage = 4; report('replace');
});
function traverse(fn) { pending = true; controls(); fn(); }
button('back').addEventListener('click', () => traverse(() => history.back()));
button('forward').addEventListener('click', () => traverse(() => history.forward()));
button('go').addEventListener('click', () => traverse(() => history.go(-2)));
window.addEventListener('popstate', e => {
 pending = false;
 if (stage !== 4 || ![0,1,3].includes(e.state?.lab17)) {
  status.textContent = '実験外の履歴です。タブを閉じてやり直してください。';
  for (const b of document.querySelectorAll('button')) b.disabled = true;
  return;
 }
 report('popstate');
});
button('errors').addEventListener('click', () => {
 try { history.pushState({}, '', 'https://example.invalid/'); }
 catch (e) { log(e.name); }
 try { history.replaceState(() => 1, '', '#bad'); }
 catch (e) { log(e.name); }
});
