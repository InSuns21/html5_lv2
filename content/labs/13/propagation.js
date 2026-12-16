"use strict";
const outer = document.getElementById('outer');
const inner = document.getElementById('inner');
const mode = document.getElementById('stop-mode');
function log(label, e) {
  console.log(label, e.eventPhase, e.target.id, e.currentTarget.id);
}
outer.addEventListener('click', e => log('parent capture', e), true);
inner.addEventListener('click', e => log('child capture', e), true);
inner.addEventListener('click', e => {
  log('child first', e);
  if (mode.value === 'propagation') e.stopPropagation();
  if (mode.value === 'immediate') e.stopImmediatePropagation();
});
inner.addEventListener('click', e => log('child second', e));
outer.addEventListener('click', e => log('parent bubble', e));
