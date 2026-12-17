'use strict';
const page = {'/location-a':'A','/location-b':'B','/location-c':'C'}[location.pathname];
document.querySelector('#stage').textContent = 'ページ ' + page;
const parts = document.querySelector('#parts');
for (const key of ['href','protocol','host','hostname','port','pathname','search','hash']) {
 const dt = document.createElement('dt'), dd = document.createElement('dd');
 dt.textContent = key; dd.textContent = location[key] || '(空文字)'; dd.id = key;
 parts.append(dt, dd);
}
const button = id => document.getElementById(id);
button('assign').disabled = page !== 'A';
button('assign-href').disabled = page !== 'A';
button('replace').disabled = page !== 'B';
button('assign').addEventListener('click', () => location.assign('/location-b?q=7#target'));
button('assign-href').addEventListener('click', () => { location.href = '/location-b?q=7#target'; });
button('replace').addEventListener('click', () => location.replace('/location-c?q=9#end'));
button('reload').addEventListener('click', () => location.reload());
