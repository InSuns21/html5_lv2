"use strict";
const values=[undefined,null,true,42,"42",Symbol("id"),42n,{},[],function(){}];
console.log("types",values.map(v=>typeof v).join(", "));
let x=4;
console.log("before",x,typeof x);
x="4";
console.log("after",x,typeof x);
console.log("array",Array.isArray([]),Array.isArray({}));
