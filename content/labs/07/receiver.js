"use strict";
const obj = {
  n: 10,
  read: function(a, b) { return this.n + a + b; },
  make: function() { return () => this.n; }
};
const other = { n: 30 };
const detached = obj.read;
console.log("method", obj.read(1, 2), detached.call(other, 1, 2), detached.apply(other, [1, 2]));
try { detached(1, 2); } catch (e) { console.log("detached", e.name); }
const bound = detached.bind(obj, 1);
console.log("bound", bound(2), bound.call(other, 2));
const arrow = obj.make();
console.log("arrow", arrow.call(other), arrow.bind(other)());
