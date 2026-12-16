"use strict";
console.log("start");
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => {
  console.log("promise");
  queueMicrotask(() => console.log("nested"));
});
queueMicrotask(() => console.log("queued"));
console.log("end");
