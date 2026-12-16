"use strict";
async function run() {
  console.log("A");
  const value = await 7;
  console.log("C", value);
}
run();
console.log("B");
