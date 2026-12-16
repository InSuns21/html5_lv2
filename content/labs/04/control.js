"use strict";
const selected = [];
switch (2) {
  case "2": selected.push("string"); break;
  case 2: selected.push("number");
  case 3: selected.push("next"); break;
  default: selected.push("other");
}
console.log("switch", selected.join(","));
const visited = [];
for (let i = 0; i < 5; i++) {
  console.log("i", i);
  if (i === 1) continue;
  if (i === 3) break;
  visited.push(i);
}
console.log("visited", visited.join(","));
let n = 0;
do { n++; } while (n < 0);
console.log("do", n);
