"use strict";
const panel = document.getElementById('panel');
const elements = panel.children;
const nodes = panel.childNodes;
const span = panel.firstElementChild;
document.getElementById('inspect').addEventListener('click', () => {
  console.log('counts', elements.length, nodes.length);
  console.log('first', panel.firstChild.nodeType);
  console.log('parent', span.parentNode === panel);
});
document.getElementById('remove').addEventListener('click', () => {
  if (span.parentNode === panel) panel.removeChild(span);
});
