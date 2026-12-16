"use strict";
const input = "a&b / c";
console.log("URI", encodeURI(input));
console.log("component", encodeURIComponent(input));
console.log("decode", decodeURI("a%26b"), decodeURIComponent("a%26b"));
console.log("UTF8", encodeURIComponent("日"), decodeURIComponent("%E6%97%A5"));
console.log("legacy", escape("日"), unescape("%u65E5"));
try { console.log("decoded", decodeURIComponent("%ZZ")); } catch(e) { console.log("error", e.name); }
