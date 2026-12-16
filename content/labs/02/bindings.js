"use strict";
function demo(){
 console.log("var before",a);
 var a=1;
 try{console.log(typeof b);}catch(e){console.log("let before",e.name);}
 let b=2;
 if(true){var a=3;let b=4;console.log("inside",a,b);}
 console.log("outside",a,b);
 const obj={n:1};
 obj.n=2;
 try{obj={n:3};}catch(e){console.log("const",e.name);}
 console.log("property",obj.n);
}
demo();
