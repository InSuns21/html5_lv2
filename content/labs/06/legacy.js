const outer = "outside";
const box = {outer: "inside"};
with (box) { console.log("with", outer); }
console.log("outside", outer);
delete box.outer;
with (box) { console.log("fallback", outer); }
const fixed = Object.freeze({n: 1});
function sloppy(o) { o.n = 2; return o.n; }
function strict(o) { "use strict"; o.n = 2; }
console.log("sloppy", sloppy(fixed));
try { strict(fixed); } catch (e) { console.log("strict", e.name); }
