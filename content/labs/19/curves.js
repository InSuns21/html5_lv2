"use strict";
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D unavailable');
const ccw = document.getElementById('ccw');
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  ctx.moveTo(45, 45);
  ctx.arc(45, 45, 30, 0, Math.PI / 2, ccw.checked);
  ctx.closePath();
  ctx.fillStyle = '#0000ff';
  ctx.fill();
  console.log('sector', ccw.checked,
    ctx.isPointInPath(55, 55), ctx.isPointInPath(55, 35));

  ctx.beginPath();
  ctx.moveTo(100, 30);
  ctx.arcTo(140, 30, 140, 70, 12);
  ctx.lineTo(140, 70);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(10, 110);
  ctx.quadraticCurveTo(45, 70, 80, 110);
  ctx.bezierCurveTo(110, 135, 170, 70, 205, 110);
  ctx.strokeStyle = '#008000';
  ctx.stroke();
}
document.getElementById('draw').addEventListener('click', draw);
draw();
