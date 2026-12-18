"use strict";
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D unavailable');
const pixel = (x,y) => ctx.getImageData(x,y,1,1).data;
function draw() {
  canvas.width = 220;
  ctx.fillStyle = '#ff0000';
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,0,60,80);
  ctx.clip();
  ctx.fillStyle = '#0000ff';
  ctx.fillRect(0,0,100,80);
  const restore = document.getElementById('restore').checked;
  if (restore) ctx.restore();
  ctx.fillRect(120,10,60,60);
  console.log('state',restore,pixel(30,30)[3],pixel(80,30)[3],
    pixel(150,30)[0],ctx.isPointInPath(30,30));
}
document.getElementById('draw').addEventListener('click',draw);
draw();
