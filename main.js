'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const menu=$('#menu'),links=$('nav');
function toggle(open){menu.setAttribute('aria-expanded',open);links.classList.toggle('show',open)}
document.addEventListener('click',e=>toggle(menu.contains(e.target)&&!links.classList.contains('show')));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
const steps={
 hr:[
 ['Вы задаёте требования','Выберите вакансию и укажите, какие навыки важно обсудить на первой встрече.','Какие задачи вы хотите поручить новому сотруднику?'],
 ['Ева проводит интервью','Кандидат выбирает чат или видео. Ева спрашивает об опыте и просит привести примеры из практики.','Расскажите о сделке, которую вам было особенно сложно закрыть.'],
 ['Вы получаете отчёт','Прочитайте ответы, отметьте, что хотите уточнить, и решите, кого пригласить на личную встречу.','На следующей встрече можно подробнее обсудить работу с возражениями.']],
 person:[
 ['Вы открываете приглашение','Откройте ссылку с телефона или компьютера. Выберите удобный формат интервью — в чате или по видео.','Здравствуйте! Я Ева, ваш ИИ-интервьюер. Начнём?'],
 ['Рассказываете о себе','Опишите ситуацию из своей практики. Расскажите, что сделали лично вы и какой результат получили.','Вспомните, как вы помогли недовольному клиенту. Что сработало?'],
 ['Завершаете собеседование','В демо вы сразу увидите пример отчёта. В реальном процессе о следующем этапе сообщает работодатель.','Спасибо за беседу! Можете сохранить ответы для подготовки к встрече.']]
};
const paths=['M10 6H5v22h22V6h-5M11 4h10v5H11zM10 15h12m-12 6h7','M4 23v5l6-4h14q5 0 5-5V9q0-5-5-5H8Q3 4 3 9v10q0 3 1 4M10 13v3m6-6v9m6-6v3','M7 3h12l7 7v19H7zM18 3v9h8M12 20l3 3 6-7'];
let mode='hr';
function select(i){
 all('.row').forEach((el,j)=>{el.setAttribute('aria-expanded',j===i);el.nextElementSibling.hidden=j!==i});
 $('#quote').textContent=steps[mode][i][2];
}
function setMode(m){
 mode=m;all('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.mode===m));
 $('#rows').innerHTML=steps[m].map(([title,desc],i)=>'<div class="item"><button class="row"><svg viewBox="0 0 32 32" width="32" height="32" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'+title+'</button><p>'+desc+'</p></div>').join('');
 all('.row').forEach((el,i)=>el.onclick=()=>select(i));select(0);
 $('#view').textContent=m==='hr'?'Открыть кабинет работодателя':'Пройти демо-интервью';
}
all('[data-mode]').forEach(x=>x.onclick=()=>setMode(x.dataset.mode));setMode(mode);
