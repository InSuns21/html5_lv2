"use strict";
function start(label) {
  console.log("start", label);
  return Promise.resolve().then(() => {
    console.log("done", label);
    return label;
  });
}
async function run() {
  const a = await start("A");
  const b = start("B");
  const values = await Promise.all([a, b]);
  console.log("result", values.join(""));
}
run();
