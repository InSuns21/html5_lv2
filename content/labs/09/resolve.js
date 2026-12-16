"use strict";
console.log("start");
let finish;
const p = new Promise(resolve => {
  console.log("executor");
  finish = resolve;
});
const q = new Promise((resolve, reject) => {
  resolve(p);
  reject("ignored");
});
q.then(v => console.log("outer", v));
finish(5);
console.log("end");
