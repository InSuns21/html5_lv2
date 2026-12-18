"use strict";
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D unavailable');
function report(label) {
  const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
  console.log(label, alpha(25, 25), alpha(95, 25),
    ctx.isPointInPath(25, 25), ctx.isPointInPath(95, 25));
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  ctx.rect(10, 10, 40, 40);
  ctx.fillStyle = '#ff0000';
  ctx.fill();
  ctx.fillStyle = '#0000ff';
  ctx.fillRect(80, 10, 40, 40);
  ctx.strokeStyle = '#008000';
  ctx.lineWidth = 4;
  ctx.strokeRect(150, 10, 40, 40);
  ctx.fillStyle = '#ff0000';
  report('draw');
}
document.getElementById('clear').addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  report('clear');
});
document.getElementById('fill').addEventListener('click', () => {
  ctx.fill();
  report('fill');
});
document.getElementById('begin').addEventListener('click', () => {
  ctx.beginPath();
  report('begin');
});
document.getElementById('draw').addEventListener('click', draw);
draw();
