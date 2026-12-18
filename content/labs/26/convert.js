"use strict";
const numbers = [-1, 256, 2.5, 3.5];
console.log("uint8", new Uint8Array(numbers).join(","));
console.log("clamped", new Uint8ClampedArray(numbers).join(","));
console.log("int8", new Int8Array(numbers).join(","));
