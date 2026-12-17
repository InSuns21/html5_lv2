'use strict';
const result=document.querySelector('#result');
function subtotal(price,count){
 const amount=price*count;
 debugger;
 return amount;
}
document.querySelector('#pause').addEventListener('click',()=>{
 const value=subtotal(120,3);
 console.log('subtotal',value);
 result.textContent='小計 '+value;
});
function calculate(){
 let sum=0;
 for(let i=1;i<=1000000;i++)sum+=i;
 return sum;
}
document.querySelector('#profile').addEventListener('click',()=>{
 const supported=typeof console.profile==='function'&&typeof console.profileEnd==='function';
 if(supported)console.profile('lab18-sum');
 try{
  const sum=calculate();
  console.log('sum',sum);
  result.textContent='合計 '+sum+(supported?'（profile APIあり）':'（profile APIなし）');
 }finally{if(supported)console.profileEnd('lab18-sum');}
});
