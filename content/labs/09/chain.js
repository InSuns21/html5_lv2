"use strict";
Promise.resolve(2)
  .then(v => { console.log("value", v); throw new Error("fail"); })
  .catch(e => { console.log("caught", e.message); return 7; })
  .finally(() => { console.log("cleanup"); return 99; })
  .then(v => console.log("result", v));
