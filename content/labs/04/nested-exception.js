"use strict";
const shared = Array(2).fill([0, 0]);
shared[0][1] = 9;
console.log("shared", shared[1][1], shared[0] === shared[1]);
const independent = Array.from({length: 2}, () => [0, 0]);
independent[0][1] = 9;
console.log("independent", independent[1][1], independent[0] === independent[1]);
const steps = [];
try {
  steps.push("try");
  throw new Error("problem");
  steps.push("after");
} catch (error) {
  steps.push(error.message);
} finally {
  steps.push("finally");
}
steps.push("end");
console.log("steps", steps.join(","));
