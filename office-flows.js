'use strict';

function jobDuties(job) {
 return job.duties??(job.tasks?.trim()?[{what:job.tasks,when:''}]:[]);
}

function dutiesMarkup(job) {
 const duties=jobDuties(job).filter(duty=>duty.what.trim());
 return duties.length?'<ul class="duty-list">'+duties.map(({what,when})=>'<li>'+e(what)+(when.trim()?'<small>'+e(when)+'</small>':'')+'</li>').join('')+'</ul>':'';
}

function dutiesEditor(job) {
 job.duties??=jobDuties(job);
 return '<section class="duties-editor"><h3>Что нужно делать на работе</h3>'+
 '<details><summary>Пример для администратора</summary><ul class="duty-list"><li>Встречать клиентов и подтверждать запись<small>В течение смены</small></li><li>Протирать стойку и полки<small>Перед открытием</small></li><li>Проверять запись на завтра<small>В конце смены</small></li></ul></details>'+
 job.duties.map((duty,i)=>'<div class="duty-card">'+field('Что делать','ed.duties.'+i+'.what',duty.what,true)+field('Когда (необязательно)','ed.duties.'+i+'.when',duty.when)+
 act(btn('checkDuty:'+i,'Проверить на интервью'),btn('removeDuty:'+i,'Удалить обязанность','white'))+'</div>').join('')+
 act(btn('addDuty','+ Добавить обязанность','white'))+'</section>';
}

function vacancyWorkspace(job) {
 const count = tasks(job).length;
 return card('', '<h2>'+e(job.title)+'</h2>'+p([job.salary,job.city,job.hours].filter(Boolean).join(' / '))+act(btn('edit','Редактировать вакансию','white'),go('invite','Ссылка кандидату','white'),go('sticker','Создать QR-код','lime')), 'banner')+
   '<div class="vacancy-actions">'+
   card('Тесты для кандидатов',p(count ? 'Назначено заданий: '+count : 'Тесты не назначены')+btn('edit:4','Назначить тесты','lime'))+
   card('Обучение по должности',p(learningData().assignments.filter(a=>a.target==='position'&&normalizePosition(a.position)===normalizePosition(job.title)).length+' программ назначено')+
   btn('learningAssignJob','Назначить обучение'))+'</div>';
}

function syncPublicVacancy() {
 const token = new URLSearchParams(location.hash.slice(1)).get('vacancy');
 if(!token||!/^[A-Za-z0-9_-]{1,22000}$/.test(token))return false;
 try {
   const bytes = Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0));
   const values = JSON.parse(new TextDecoder().decode(bytes));
   if(!Array.isArray(values)||![5,6].includes(values.length)||values.slice(0,5).some(v=>typeof v!=='string'||v.length>220)||!values[0].trim())return false;
   const [title,city,salary,hours,caption,duties=[]] = values;
   if(!Array.isArray(duties)||duties.some(d=>!d||typeof d.what!=='string'||!d.what.trim()||d.what.length>2500||typeof d.when!=='string'||d.when.length>220))return false;
   const existing = state.jobs.findIndex(job=>job.publicToken===token);
   if(existing>=0)state.index=existing;
   else state.index=state.jobs.push({...jobTemplate(),title,city,salary,hours,caption,duties,address:'',publicToken:token})-1;
   return true;
 }catch{return false}
}

function inviteSettings(job) {
 try {
   const url=candidateLink(job);
   return card('Приглашение на вакансию',p(job.title)+
     '<label>Ссылка для кандидата<input id="candidate-link" type="url" readonly value="'+e(url)+'"></label>'+
     act(btn('copyVacancy','Скопировать ссылку','lime'),'<a class="btn white" href="'+e(url)+'" target="_blank" rel="noopener">Открыть как кандидат ↗</a>')+
     hint('Скопируйте ссылку и отправьте её в удобном вам мессенджере.'))+
     card('Что увидит кандидат',item('Вакансия','Должность, зарплата, город, график и обязанности')+
       item('Учебный отбор','Анкета, интервью и задания по продажам')+
       hint('Отклики в демо остаются в браузере кандидата. Для передачи откликов в кабинет работодателя потребуется сервер.'));
 } catch(error) {
   return card('Ссылка для кандидата',p(error.message)+btn('edit','Редактировать вакансию'));
 }
}

function stickerSettings(job) {
 return card('Текст наклейки',field('Призыв к кандидату','stickerText',job.stickerText??'Сканируйте, чтобы узнать условия и попробовать отбор')+
   hint('По QR открывается короткое объявление с названием, городом, зарплатой и графиком. Чтобы отправить обязанности, используйте «Ссылка кандидату» в вакансии.')+
   act(btn('copyVacancy','Скопировать ссылку','white'),btn('printSticker','Печать наклейки','lime')))+
   '<section id="vacancy-sticker" class="vacancy-sticker" aria-label="Макет наклейки"></section>';
}

function vacancyLink(job, includeDuties) {
 const payload = [job.title,job.city,job.salary,job.hours,''];
 const duties=includeDuties?jobDuties(job).filter(duty=>duty.what.trim()):[];
 if(duties.length)payload.push(duties);
 const bytes = new TextEncoder().encode(JSON.stringify(payload));
 const token = btoa(Array.from(bytes,c=>String.fromCharCode(c)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 if(token.length>(includeDuties?22000:1300))throw new Error(includeDuties?'Сократите текст вакансии: ссылка получилась слишком длинной.':'Сократите название, город, зарплату или график вакансии.');
 return new URL('office.html#vacancy='+token,location.href).href;
}

const candidateLink=job=>vacancyLink(job,true);
const stickerLink=job=>vacancyLink(job,false);

function renderSticker(job) {
 const target = document.querySelector('#vacancy-sticker');
 if(!target)return false;
 try {
   const qr = qrcode(0,'M');
   qr.addData(stickerLink(job),'Byte');
   qr.make();
   const svg=qr.createSvgTag({cellSize:4,margin:16,scalable:true});
   target.innerHTML='<div class="sticker-head"><div class="sticker-brand"><img class="sticker-logo" src="images/logo.svg" alt="">ева</div>'+
     '<div class="sticker-kicker">Ищем сотрудника</div><h2>'+e(job.title)+'</h2>'+
     (job.salary?'<div class="sticker-salary"><small>Зарплата</small><strong>'+e(job.salary)+'</strong></div>':'')+
     p([job.city,job.hours].filter(Boolean).join(' · '))+'</div>'+
     '<div class="sticker-bottom"><div class="sticker-qr" role="img" aria-label="QR-код вакансии">'+svg+'</div>'+
     p(job.stickerText??'Сканируйте, чтобы узнать условия и попробовать отбор')+'</div>';
   return true;
 }catch(error){target.textContent=error instanceof Error?error.message:'Не удалось создать QR-код';return false}
}
