"use strict";
const x = "4";
console.log("加算", x + 2, typeof (x + 2));
console.log("減算", x - 2, typeof (x - 2));
console.log("等価", x == 4, x === 4);
console.log("null", null == 0, null <= 0, null == undefined);
console.log("配列", [] == 0, Boolean([]));
const obj = {valueOf() { return 7; }};
console.log("オブジェクト", obj + 1);
