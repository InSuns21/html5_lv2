"use strict";
const ball = document.getElementById('ball');
const state = document.getElementById('state');
const startButton = document.getElementById('start');
let frameId = null;
function start() {
  if (frameId !== null) return;
  const distance = Number(document.getElementById('distance').value);
  let first;
  ball.setAttribute('cx', '10');
  state.textContent = '移動中';
  startButton.disabled = true;
  function step(timestamp) {
    if (first === undefined) first = timestamp;
    const elapsed = timestamp - first;
    const moved = Math.min(distance, 100 * elapsed / 1000);
    ball.setAttribute('cx', String(10 + moved));
    if (moved < distance) {
      frameId = requestAnimationFrame(step);
    } else {
      frameId = null;
      state.textContent = '完了';
      startButton.disabled = false;
      console.log('motion', distance, ball.cx.baseVal.value,
        elapsed >= distance * 10);
    }
  }
  frameId = requestAnimationFrame(step);
}
startButton.addEventListener('click', start);
start();
