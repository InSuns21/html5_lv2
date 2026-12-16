"use strict";
function makeCounter(step) {
  let n = 0;
  return function() { n += step; return n; };
}
const first = makeCounter(1);
const second = makeCounter(2);
console.log("counters", first(), first(), second(), first(), second());
const shared = [], separate = [];
for (var i = 0; i < 3; i++) shared.push(function() { return i; });
for (let j = 0; j < 3; j++) separate.push(function() { return j; });
console.log("var", shared.map(function(f) { return f(); }).join(","));
console.log("let", separate.map(function(f) { return f(); }).join(","));
function makePair() {
  let value = 10;
  return {
    change: function() { value += 5; },
    read: function() { return value; }
  };
}
let pair = makePair();
const read = pair.read;
pair.change();
pair = null;
console.log("retained", read());
