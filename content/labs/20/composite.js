"use strict";
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D unavailable');
const pixel = (x,y) => ctx.getImageData(x,y,1,1).data;
function draw() {
  canvas.width = 220;
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(10,10,80,60);
  const op = document.getElementById('operation').value;
  ctx.globalCompositeOperation = op;
  ctx.fillStyle = '#0000ff';
  ctx.fillRect(50,10,80,60);
  const p = pixel(70,30);
  console.log('composite',op,p[0],p[2],p[3],pixel(25,30)[3],pixel(110,30)[3]);
}
document.getElementById('draw').addEventListener('click',draw);
draw();
