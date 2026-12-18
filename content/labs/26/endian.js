"use strict";
const bytes = new Uint8Array([1, 2, 0, 0]);
const view = new DataView(bytes.buffer);
const little = true;
console.log("read", view.getUint16(0, little));
view.setUint16(1, 0x1234, little);
console.log("bytes", bytes.join(","));
try { view.getUint16(3, little); }
catch (e) { console.log("boundary", e.name); }
try { new Uint16Array(bytes.buffer, 1, 1); }
catch (e) { console.log("alignment", e.name); }
