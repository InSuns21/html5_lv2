"use strict";
console.log("division",1/0,-1/0,0/0);
console.log("typeof",typeof NaN,typeof Infinity);
console.log("NaN",NaN===NaN,Number.isNaN(NaN),Number.isNaN("NaN"),isNaN("NaN"));
console.log("limits",Number.MIN_VALUE>0,Number.MAX_VALUE*2===Infinity);
console.log("zero",0===-0,Object.is(0,-0),1/-0);
console.log("missing",null===undefined,typeof null);
