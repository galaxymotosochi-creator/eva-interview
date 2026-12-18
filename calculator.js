'use strict';
const ranges=[['Собеседований в месяц',1,500,50],['Одно собеседование',10,60,30],['Чтение отчёта',1,10,5]];
$('.fields').innerHTML=ranges.map(([n,min,max,v],i)=>'<label><span class="group">'+n+'<output></output></span><input type="range" aria-label="'+n+'" min="'+min+'" max="'+max+'" value="'+v+'"></label>').join('');
function time(n){return Math.floor(n/60)+' ч'+(n%60?' '+n%60+' мин':'')}
function calculate(){
 const [n,a,b]=all('input').map((x,i)=>{const label=x.value+(i?' мин':'');x.previousElementSibling.querySelector('output').value=label;x.setAttribute('aria-valuetext',label);return +x.value});
 $('#manual').textContent=time(a*n);$('#with').textContent=time(b*n);$('#saved').value=time((a-b)*n);$('.meter div').style.width=(1-b/a)*100+'%';
}
$('.fields').oninput=calculate;calculate();
