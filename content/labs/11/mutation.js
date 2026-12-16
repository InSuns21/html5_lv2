"use strict";
const list = document.getElementById('list');
const b = document.createElement('li');
b.textContent = 'B';
const attr = document.createAttribute('data-code');
attr.value = '2';
function report() {
  console.log('order', Array.from(list.children, el => el.textContent).join(''));
  console.log('attr', String(b.getAttribute('data-code')), attr.ownerElement === b);
  console.log('connected', b.isConnected);
}
document.getElementById('insert').addEventListener('click', () => {
  b.setAttributeNode(attr);
  list.insertBefore(b, list.lastElementChild);
  report();
});
document.getElementById('move').addEventListener('click', () => {
  list.appendChild(b);
  report();
});
document.getElementById('remove').addEventListener('click', () => {
  if (b.parentNode === list) list.removeChild(b);
  b.removeAttribute('data-code');
  report();
});
