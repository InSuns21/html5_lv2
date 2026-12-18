"use strict";
const button = document.getElementById('start');
const result = document.getElementById('result');
function run() {
  if (button.disabled) return;
  button.disabled = true;
  const cancel = document.getElementById('cancel').checked;
  let count = 0;
  result.textContent = '予約中';
  requestAnimationFrame(() => {
    count++;
    const next = requestAnimationFrame(() => { count++; });
    if (cancel) cancelAnimationFrame(next);
    // この観測用コールバックは、nextと同じ次の描画更新に予約します。
    requestAnimationFrame(() => {
      result.textContent = String(count);
      console.log('cancel', cancel, count);
      button.disabled = false;
    });
  });
}
button.addEventListener('click', run);
run();
