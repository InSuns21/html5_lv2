"use strict";
console.log("declared", declared());
console.log("var before", expr);
try { expr(); } catch (e) { console.log("call before", e.name); }
function declared() { return 7; }
var expr = function() { return 8; };
console.log("var after", expr());
let value = 10;
{
  try { console.log(value); } catch (e) { console.log("TDZ", e.name); }
  let value = 20;
  console.log("inner", value);
}
console.log("outer", value);
var day06WorkerVar = 1;
let day06WorkerLet = 2;
console.log("global properties", Object.hasOwn(globalThis, "day06WorkerVar"), Object.hasOwn(globalThis, "day06WorkerLet"));
