"use strict";
class Shape {
  constructor(n) { this.n = n; }
  measure() { return this.n; }
  static kind() { return "base"; }
}
class Square extends Shape {
  constructor(n) { super(n); this.n += 1; }
  measure() { return super.measure() ** 2; }
}
const s = new Square(3);
console.log("size", s.n, s.measure(), s instanceof Shape);
console.log("method", Object.hasOwn(s, "measure"), Object.getPrototypeOf(Square.prototype) === Shape.prototype);
console.log("static", Square.kind(), typeof s.kind, Object.hasOwn(Square, "kind"));
