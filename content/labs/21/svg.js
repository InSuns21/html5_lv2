"use strict";
const scene = document.getElementById('scene');
const original = document.getElementById('shape');
const ns = 'http://www.w3.org/2000/svg';
const marker = document.createElementNS(ns, 'circle');
marker.setAttribute('cx', '4');
marker.setAttribute('cy', '4');
marker.setAttribute('r', '2');
marker.setAttribute('fill', '#bb4400');
scene.append(marker);
function update() {
  const x = Number(document.getElementById('position').value);
  const scale = Number(document.getElementById('scale').value);
  original.setAttribute('x', String(x));
  scene.setAttribute('width', String(80 * scale));
  scene.setAttribute('height', String(40 * scale));
  console.log('svg', scene.querySelector('rect') === original,
    marker.namespaceURI === ns, original.x.baseVal.value,
    original.getBBox().width, original.getBoundingClientRect().width);
}
document.getElementById('update').addEventListener('click', update);
update();
