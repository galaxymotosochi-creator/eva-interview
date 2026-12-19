'use strict';

function vacancyWorkspace(job) {
 const count = tasks(job).length;
 return card('', '<h2>'+e(job.title)+'</h2>'+p([job.salary,job.city,job.hours].filter(Boolean).join(' / '))+act(btn('edit','Редактировать вакансию','white')), 'banner')+
   '<div class="vacancy-actions">'+
   card('Тесты для кандидатов',p(count ? 'Назначено заданий: '+count : 'Тесты не назначены')+btn('edit:4','Назначить тесты','lime'))+
   card('Обучение после найма',p(job.training===false?'План не назначен':'План первой недели назначен')+go('learn','Настроить обучение'))+
   card('Наклейка о вакансии',p('Подготовьте объявление с QR-кодом для печати.')+go('sticker','Создать наклейку'))+'</div>';
}

function trainingSettings() {
 return card('Назначить обучение вакансии',state.jobs.map((job,index)=>
   '<div class="item">'+check(job.title,'training.'+index,job.training!==false)+'</div>').join('')+
   hint('План первой недели откроется после принятия приглашения. Индивидуальное назначение можно изменить в разделе «Команда».'))+
   card('План первой недели',state.materials.map((text,index)=>field('День '+[1,3,7][index],'material.'+index,text,true)).join('')+
   act(btn('saveTeam','Сохранить','lime')));
}

function syncPublicVacancy() {
 const token = new URLSearchParams(location.hash.slice(1)).get('vacancy');
 if(!token||!/^[A-Za-z0-9_-]{1,1300}$/.test(token))return false;
 try {
   const bytes = Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0));
   const values = JSON.parse(new TextDecoder().decode(bytes));
   if(!Array.isArray(values)||values.length!==5||values.some(v=>typeof v!=='string'||v.length>220)||!values[0].trim())return false;
   const [title,city,salary,hours,caption] = values;
   const existing = state.jobs.findIndex(job=>job.publicToken===token);
   if(existing>=0)state.index=existing;
   else state.index=state.jobs.push({...jobTemplate(),title,city,salary,hours,caption,address:'',publicToken:token})-1;
   return true;
 }catch{return false}
}

function stickerSettings(job) {
 return card('Текст наклейки',field('Призыв к кандидату','stickerText',job.stickerText??'Сканируйте QR-код, чтобы посмотреть вакансию.')+
   hint('По QR открывается объявление с названием, городом, зарплатой и графиком. Для теста на другом телефоне доступны учебные задания. Отклики по ссылке не пересылаются между устройствами.')+
   act(btn('copyVacancy','Скопировать ссылку','white'),btn('printSticker','Печать наклейки','lime')))+
   '<section id="vacancy-sticker" class="vacancy-sticker" aria-label="Макет наклейки"></section>';
}

function stickerLink(job) {
 const payload = [job.title,job.city,job.salary,job.hours,job.stickerText??'Сканируйте QR-код, чтобы посмотреть вакансию.'];
 const bytes = new TextEncoder().encode(JSON.stringify(payload));
 const token = btoa(Array.from(bytes,c=>String.fromCharCode(c)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 if(token.length>1300)throw new Error('Сократите условия вакансии или текст наклейки.');
 return new URL('office.html#vacancy='+token,location.href).href;
}

function renderSticker(job) {
 const target = document.querySelector('#vacancy-sticker');
 if(!target)return false;
 try {
   const qr = qrcode(0,'M');
   qr.addData(stickerLink(job),'Byte');
   qr.make();
   const svg=qr.createSvgTag({cellSize:4,margin:16,scalable:true});
   target.innerHTML='<img class="sticker-logo" src="images/logo.svg" alt="Ева">'+
     '<div class="sticker-kicker">Открыта вакансия</div><h2>'+e(job.title)+'</h2>'+
     p([job.city,job.salary,job.hours].filter(Boolean).join(' / '))+
     '<div class="sticker-qr" role="img" aria-label="QR-код вакансии">'+svg+'</div>'+
     p(job.stickerText??'Сканируйте QR-код, чтобы посмотреть вакансию.');
   return true;
 }catch(error){target.textContent=error instanceof Error?error.message:'Не удалось создать QR-код';return false}
}
