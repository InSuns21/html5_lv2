"use strict";
const cancelled = setTimeout(() => console.log("cancelled"), 0);
clearTimeout(cancelled);
let count = 0;
const id = setInterval(() => {
  console.log("tick", ++count);
  if (count === 2) clearInterval(id);
}, 0);
