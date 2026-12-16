"use strict";
const box = document.getElementById('box');
const markup = '<b>北</b>';
function report() {
  console.log('content', box.children.length, box.textContent);
  console.log('hidden', box.hidden, box.isConnected);
}
document.getElementById('text').addEventListener('click', () => {
  box.textContent = markup;
  report();
});
document.getElementById('markup').addEventListener('click', () => {
  box.innerHTML = markup;
  report();
});
document.getElementById('hide').addEventListener('click', () => {
  box.hidden = !box.hidden;
  report();
});
