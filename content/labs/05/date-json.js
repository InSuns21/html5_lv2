"use strict";
const date = new Date(Date.UTC(2025, 0, 2, 3, 4, 5));
console.log("date", date.toISOString(), date.getUTCMonth());
const original = { nested: { x: 1 } };
const copy = Object.assign({}, original);
copy.nested.x = 9;
console.log("copy", original === copy, original.nested === copy.nested, original.nested.x);
const obj = { date, missing: undefined, values: [undefined, NaN, Infinity] };
const encoded = JSON.stringify(obj);
const decoded = JSON.parse(encoded);
console.log("json", encoded);
console.log("types", typeof decoded.date, "missing" in decoded, decoded.values[0] === null);
try { JSON.parse("{x:1}"); } catch(e) { console.log("invalid", e.name); }
try { new Date(NaN).toISOString(); } catch(e) { console.log("invalid date", e.name); }
