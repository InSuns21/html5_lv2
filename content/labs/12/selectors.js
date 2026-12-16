"use strict";
const root = document.getElementById('menu');
const mode = document.getElementById('mode');
document.getElementById('inspect').addEventListener('click', () => {
  const target = mode.value === 'all' ? document : root;
  const selector = mode.value === 'direct' ? ':scope > .pick' :
    mode.value === 'missing' ? '.missing' : '.pick';
  const first = target.querySelector(selector);
  const all = target.querySelectorAll(selector);
  console.log('first', first ? first.textContent : null);
  console.log('all', all.length, Array.from(all, el => el.textContent).join('/'));
});
