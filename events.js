'use strict';
all('[data-start]').forEach(b=>b.onclick=()=>location.href="office.html#employee");all('[data-report]').forEach(b=>b.onclick=()=>report());
function demoLink(){if(location.hash==="#interview"||location.hash==="#sample"){const sample=location.hash==="#sample";history.replaceState(null,"",location.pathname+location.search);sample?report():start()}} window.addEventListener("hashchange",demoLink);demoLink();
$('#view').onclick=()=>mode==='hr'?report():location.assign('office.html#employee');
;(()=>{
const tasks=Array.from(document.querySelectorAll('.role-options button'));
const people=Array.from(document.querySelectorAll('.role-people button'));
const example=document.querySelector('#role-example');
const cases=[
[1,example.querySelector('p').textContent],
[0,'Вспомните сбой, который было трудно воспроизвести. Как вы нашли причину и убедились, что исправление сработало?'],
[2,'На обучении вы разобрали порядок возврата. Клиент оплатил заказ дважды. Что вы проверите и как объясните ему дальнейшие шаги?'],
[3,'На линии стало больше брака. Какие данные вы соберёте в первую очередь и как проверите свою гипотезу?']
];
function showRole(i){
const [j,question]=cases[i];
tasks.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
people.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));
example.querySelector('strong').textContent=people[j].getAttribute('aria-label');
example.querySelector('p').textContent=question;
}
cases.forEach(([j],i)=>{for(const b of [tasks[i],people[j]]) b.addEventListener('click',()=>showRole(i))});
})();

;(()=>{const tabs=document.querySelectorAll('.ev-menu button');
tabs.forEach(t=>t.addEventListener('click',()=>tabs.forEach(b=>{
 b.setAttribute('aria-pressed',String(t===b));
 document.getElementById(b.getAttribute('aria-controls')).hidden=t!==b;
})))})();

;(()=>{
 all('.hero-modes button:not(.testing)').forEach((b,k)=>b.onclick=()=>{location.href='office.html#'+(k?'video':'chat')});
})();
