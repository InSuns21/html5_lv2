"use strict";
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D unavailable');
const size = document.getElementById('size');
ctx.font = '20px sans-serif';
const baseWidth = ctx.measureText('Map').width;
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  const px = Number(size.value);
  ctx.font = px + 'px sans-serif';
  ctx.fillStyle = '#000000';
  ctx.strokeStyle = '#0000ff';
  ctx.lineWidth = 1;
  ctx.fillText('Map', 10, 40);
  ctx.strokeText('Map', 10, 85);
  const width = ctx.measureText('Map').width;
  document.getElementById('width').value = width.toFixed(2);
  console.log('text', px, width > 0, width > baseWidth,
    ctx.isPointInPath(20, 30));
}
document.getElementById('draw').addEventListener('click', draw);
draw();
