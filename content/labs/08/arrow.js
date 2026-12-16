"use strict";
const counter = {
  n: 5,
  make() { return () => this.n; }
};
const f = counter.make();
console.log("receiver", f.call({ n: 99 }));
const implicit = n => n * 2;
const block = n => { n * 2; };
const record = n => ({ value: n });
console.log("returns", implicit(3), block(3), record(3).value);
try { new implicit(3); } catch (e) { console.log("new", e.name); }
