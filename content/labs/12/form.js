"use strict";
const form = document.forms.namedItem('survey');
const city = form.elements.namedItem('city');
const count = form.elements.namedItem('count');
form.addEventListener('submit', event => {
  event.preventDefault();
  console.log('simulated submit', event.defaultPrevented);
});
document.getElementById('validate').addEventListener('click', () => {
  const valid = form.checkValidity();
  console.log('values', city.value, count.value, count.valueAsNumber);
  console.log('constraints', city.validity.valueMissing, count.validity.rangeOverflow, valid);
  if (valid) {
    // 合成イベントのみ。実際のフォーム送信は行わない。
    const result = form.dispatchEvent(new SubmitEvent('submit', {bubbles:true, cancelable:true}));
    console.log('dispatch', result);
  }
});
document.getElementById('reset-fields').addEventListener('click', () => form.reset());
