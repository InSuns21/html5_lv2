'use strict';
const result=document.querySelector('#result');
document.querySelector('#levels').addEventListener('click',()=>{
 console.log('start');console.debug('detail');console.info('info');console.warn('warning');console.error('error');console.log('end');
 result.textContent='レベル比較完了';
});
document.querySelector('#assertions').addEventListener('click',()=>{
 let n=0;
 console.assert(++n===1,'true condition');
 console.assert(++n===3,'false condition');
 console.log('continued',n);
 result.textContent='n='+n;
});
const target=document.querySelector('#target');
function report(event){
 console.log(event.type,event.currentTarget===target);
 console.dirxml(target);
 tracePath();
 result.textContent='イベント処理完了';
}
function tracePath(){console.trace('event path');}
target.addEventListener('click',report);
