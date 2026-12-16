"use strict";
const a = [], b = [];
for (let i = 0; i < 3; i++) a.push(() => i);
for (var j = 0; j < 3; j++) b.push(() => j);
console.log("let", a.map(f => f()).join(","));
console.log("var", b.map(f => f()).join(","));
const item = { count: 1 };
item.count += 2;
try { item = {}; } catch (e) { console.log("reassign", e.name); }
console.log("property", item.count);
