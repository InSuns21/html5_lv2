"use strict";
const input = "12.5px";
console.log("Number", String(Number(input)));
console.log("parse", String(parseInt(input, 10)), String(parseFloat(input)));
console.log("NaN", isNaN(input), Number.isNaN(input));
console.log("finite", isFinite("12"), Number.isFinite("12"));
console.log("Boolean", Boolean("false"), Boolean(new Boolean(false)));
console.log("round", Math.floor(-2.7), Math.ceil(-2.7), Math.trunc(-2.7), Math.round(-2.5));
console.log("String", "JavaScript".slice(-6), "😀".length, [..."😀"].length);
