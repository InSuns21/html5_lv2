"use strict";
const box = document.getElementById('box');
const cancel = document.getElementById('cancel-toggle');
box.addEventListener('click', e => {
  if (cancel.checked) e.preventDefault();
  console.log('in listener', box.checked, e.defaultPrevented);
});
document.getElementById('inspect').addEventListener('click', () => {
  console.log('after', box.checked);
});
