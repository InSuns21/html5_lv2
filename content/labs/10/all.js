"use strict";
let finishA, finishB;
const a = new Promise(resolve => { finishA = resolve; });
const b = new Promise(resolve => { finishB = resolve; });
a.then(v => console.log("done", v));
b.then(v => console.log("done", v));
Promise.all([a, b]).then(values => console.log("all", values.join(",")));
finishB("B");
finishA("A");
