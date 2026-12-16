"use strict";
const re = /a/g;
console.log("first", re.test("a"), re.lastIndex);
console.log("second", re.test("a"), re.lastIndex);
console.log("third", re.test("a"), re.lastIndex);
const match = /^([A-Z]+)-(\d+)$/.exec("AB-12");
console.log("capture", match[0], match[1], match[2]);
console.log("replace", "a1b22".replace(/\d+/g, "#"));
console.log("constructor", new RegExp("\\d+").test("x12"));
