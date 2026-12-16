"use strict";
function Item(x) { this.x = x; }
Item.prototype.read = function() { return this.x; };
const old = new Item(4);
console.log("created", old.read(), Object.hasOwn(old, "read"), old.constructor === Item);
function Result() { this.x = 2; return 7; }
console.log("return", new Result().x);
Item.prototype = { kind: "new" };
const fresh = new Item(6);
console.log("instanceof", old instanceof Item, fresh instanceof Item);
console.log("chain", typeof old.read, typeof fresh.read, fresh.kind);
