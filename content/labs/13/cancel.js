"use strict";
const parent = document.getElementById('parent');
const send = document.getElementById('send');
const cancel = document.getElementById('cancel');
send.addEventListener('save', e => {
  if (cancel.checked) e.preventDefault();
  console.log('target', e.detail.count, e.defaultPrevented);
});
parent.addEventListener('save', e => console.log('parent', e.defaultPrevented));
send.addEventListener('click', () => {
  const result = send.dispatchEvent(new CustomEvent('save', {
    bubbles: true, cancelable: true, detail: {count:2}
  }));
  console.log('returned', result);
});
