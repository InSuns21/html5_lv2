"use strict";
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D unavailable');
const pixel = (x,y) => ctx.getImageData(x,y,1,1).data;
function draw() {
  canvas.width = 220;
  const order = document.getElementById('order').value;
  if (order === 'ts') {
    ctx.translate(40,10);
    ctx.scale(2,2);
  } else {
    ctx.scale(2,2);
    ctx.translate(40,10);
  }
  const p = ctx.getTransform().transformPoint(new DOMPoint(10,10));
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(10,10,15,15);
  ctx.setTransform(1,0,0,1,0,0);
  console.log('transform',order,p.x,p.y,pixel(65,35)[3],pixel(105,45)[3]);
}
document.getElementById('draw').addEventListener('click',draw);
draw();
