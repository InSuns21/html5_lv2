"use strict";
let count = 0;
function next() { return ++count; }
console.log("AND", false && next(), count);
console.log("OR", "ok" || next(), count);
console.log("OR zero", 0 || next(), count);
console.log("nullish zero", 0 ?? next(), count);
console.log("nullish null", null ?? next(), count);
console.log("条件", false ? next() : "B", count);
