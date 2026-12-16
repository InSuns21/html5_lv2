"use strict";
const list = document.getElementById('list');
const snapshot = list.querySelectorAll('.pick');
const live = list.getElementsByClassName('pick');
const a = snapshot[0];
function report() {
  console.log('counts', snapshot.length, live.length);
  console.log('snapshot', Array.from(snapshot, el => el.textContent).join('/'));
  console.log('parent', a.parentNode === list);
}
document.getElementById('inspect').addEventListener('click', report);
document.getElementById('add').addEventListener('click', () => {
  const c = document.createElement('li');
  c.className = 'pick';
  c.textContent = 'C';
  list.appendChild(c);
  report();
});
document.getElementById('change').addEventListener('click', () => {
  a.classList.remove('pick');
  a.textContent = 'X';
  report();
});
document.getElementById('remove').addEventListener('click', () => {
  if (a.parentNode === list) list.removeChild(a);
  report();
});
