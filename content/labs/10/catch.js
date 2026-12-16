"use strict";
async function load() {
  try {
    return await Promise.reject("NG");
  } catch (reason) {
    console.log("catch", reason);
    return "fallback";
  } finally {
    console.log("finally");
  }
}
load().then(
  value => console.log("fulfilled", value),
  reason => console.log("rejected", reason)
);
console.log("caller");
