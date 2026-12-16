"use strict";
function summary(label, ...values) {
  return `${label}:${values.join(",")}`;
}
const input = [2, 4];
console.log(summary("points", ...input));
const copy = [...input];
copy.push(6);
const [first, ...tail] = copy;
console.log("parts", first, tail.join(","));
console.log("original", input.length, input === copy);
