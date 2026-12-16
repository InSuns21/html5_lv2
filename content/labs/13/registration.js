"use strict";
const fire = document.getElementById('fire');
const target = new EventTarget();
const fn = () => console.log('hit');
target.addEventListener('notice', fn);
target.addEventListener('notice', fn);
target.addEventListener('notice', () => console.log('once'), {once:true});
fire.addEventListener('click', () => target.dispatchEvent(new Event('notice')));
document.getElementById('wrong').addEventListener('click', () => {
  target.removeEventListener('notice', () => console.log('hit'));
  console.log('different callback');
});
document.getElementById('remove').addEventListener('click', () => {
  target.removeEventListener('notice', fn);
  console.log('removed');
});
document.getElementById('restore').addEventListener('click', () => {
  target.addEventListener('notice', fn);
  console.log('registered');
});
