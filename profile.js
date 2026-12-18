'use strict';
const experienceOptions=['Без опыта','До 1 года','От 1 до 3 лет','От 3 до 5 лет','Более 5 лет'];
const axes=[['По инструкции','Самостоятельно'],['В команде','Индивидуально'],['Стабильность','Частые изменения'],['Мягкие продажи','Активные продажи']];
const pools=[
'Инициативность Ответственность Самостоятельность Коммуникабельность Стрессоустойчивость Обучаемость Дисциплинированность Эмпатия Настойчивость'.split(' ').concat('Ориентация на результат'),
['Высокий заработок','Карьерный рост','Стабильность','Признание результатов','Профессиональное развитие','Свобода действий'],
['Невыполнение договорённостей','Нарушение регламентов','Перекладывание ответственности','Давление на клиента','Сокрытие ошибок','Игнорирование обратной связи']];
const profNames=['Холодные продажи','Работа с возражениями','Владение CRM','Презентации','Ведение переговоров','Аналитика продаж'];
const salesCases=[
[0,'Владелец магазина отвечает на первый звонок «У меня минута». Как начнёте?',['Перечислю все тарифы','Уточню, можно ли задать один вопрос об учёте остатков','Попрошу сразу назначить встречу'],1,'Получите разрешение и выясните задачу до презентации.'],
[1,'Клиент говорит «Слишком дорого». Что уточнить первым?',['С чем сравниваете и что входит в предложение?','Вам выслать счёт со скидкой?','Когда вы увеличите бюджет?'],0,'Сравните состав предложений до обсуждения уступок.'],
[3,'Клиент просит перезвонить в пятницу в 11. Что занести в CRM?',['Только сумму сделки','Закрыть как отказ','Задачу с датой, временем, целью и ответственным'],2,'Конкретная задача позволяет проверить договорённость.'],
[4,'Клиент теряет время на сверке остатков. На показ есть пять минут. Что показать?',['Обзор всех модулей','Сверку на примере его товара и проверку расхождений','Только отзывы'],1,'Демонстрация должна отвечать на заявленную задачу.'],
[1,'Закупщик просит скидку выше вашего лимита. Что предложите?',['Уточню объём и срок, согласую условия и назову срок ответа','Пообещаю скидку сразу','Прекращу переговоры'],0,'Согласуйте условия до обещания клиенту.'],
[2,'За месяц из 80 демонстраций оплачены 12 сделок. Какова конверсия в процентах?','%',15,'12 / 80 × 100 = 15%']];
function initProfile(j){
 return j.profile??={names:[...profNames],stars:[5,5,3,4,5,2],style:[3,2,3,4],tags:[['Ответственность','Инициативность'],['Профессиональное развитие'],['Давление на клиента']],extra:[],text:'',edited:false}
}
function describe(j){
 const f=j.profile;
 return ['Опыт — '+j.experience,'Навыки — '+f.names.map((n,i)=>n+' '+f.stars[i]+'/5').join(', '),...['Качества','Мотивация','Недопустимо'].map((n,i)=>f.tags[i].length?n+' — '+f.tags[i].join(', '):''),'Стиль — '+axes.map(([a,b],i)=>f.style[i]===3?a+' / '+b:f.style[i]<3?a:b).join(', '),f.text].filter(Boolean).join('\n')
}
function portraitView(j){
 const f=initProfile(j), section=(n,t,b)=>'<section class="prof"><h3><span>0'+n+'</span>'+t+'</h3>'+b+'</section>';
 function tags(i){
 return '<div class="chips">'+pools[i].concat(i===2?f.extra:[]).map((t,k)=>'<button type="button" aria-pressed="'+f.tags[i].includes(t)+'" data-a="tag'+i+':'+k+'">'+e(t)+'</button>').join('')+'</div>'
 }
 let exp=[...new Set([...experienceOptions,j.experience])];
 return '<div class="portrait"><div class="eva-intro"><img src="images/logo.svg" width="36" height="36" alt=""><p>Расскажите Еве, какого человека вы ищете. На основании ваших предпочтений Ева подготовит интервью, тестирование и критерии оценки.</p></div>'+
 section(1,'Опыт работы','<div class="chips">'+exp.map((t,i)=>'<button data-a="exp:'+i+'" aria-pressed="'+(j.experience===t)+'">'+e(t||'Не указан')+'</button>').join('')+'</div>'+hint('Этот опыт будет указан в вакансии.'))+
 section(2,'Профессиональные навыки',hint('От 1 до 5 звёзд по важности для вашей команды')+f.names.map((t,i)=>'<div class="skill"><strong>'+e(t)+'</strong><div>'+[1,2,3,4,5].map(n=>'<button aria-label="'+e(t)+' '+n+' из 5" data-a="star'+n+':'+i+'" class="'+(n<=f.stars[i]?'lit':'')+'">★</button>').join('')+(i>=6?btn('dropSkill:'+i,'×','white'):'')+'</div></div>').join('')+act(btn('newSkill','+ Свой навык','white')))+
 section(3,'Личные качества',tags(0))+
 section(4,'Стиль работы',axes.map(([a,b],i)=>'<label>'+row(e(a),'<output>'+f.style[i]+'</output><span>'+e(b)+'</span>')+'<input type="range" min="1" max="5" value="'+f.style[i]+'" data-k="ed.profile.style.'+i+'"></label>').join(''))+
 section(5,'Что мотивирует сотрудника?',tags(1))+
 section(6,'Что недопустимо в работе?',tags(2)+act(btn('newRisk','+ Свой вариант','white')))+
 section(7,'Своими словами',field('Какие задачи и привычки особенно важны?','ed.profile.text',f.text,true)+act(btn('dictate','Продиктовать','white'))+hint('При диктовке браузер может передавать звук службе распознавания речи.'))+
 hint('В демо Ева подбирает материалы для продаж по правилам и ключевым словам. Проверьте предложения перед применением.')+
 act(btn('buildProfile','✦ Сформировать портрет с Евой','lime'))+'<div id="proposal"></div>'+ (f.applied?hint(f.edited?'Портрет изменился. Обновите предложения, чтобы изменить отбор.':'Последние предложения применены к черновику вакансии.'):'')+'</div>'
}
function recommend(j){
 const f=j.profile, tags=f.tags, styles=axes.map(([a,b],i)=>f.style[i]===3?'':f.style[i]<3?a:b).filter(Boolean);
 const rank=f.stars.slice(0,6).map((v,i)=>v+Number([/холодн/,/возраж/,/crm|срм/i,/презентац/,/переговор/,/аналитик|марж/][i].test(f.text.toLowerCase()))*2);
 const order=rank.map((_,i)=>i).sort((a,b)=>rank[b]-rank[a]);
 const tests=order.slice(0,2).map(i=>structuredClone(salesCases[i]));
 const weights=[rank[0],Math.max(rank[1],rank[4]),rank[5],rank[2],rank[3]].map(v=>v*10);
 const qs=[/Без опыта|До 1/.test(j.experience)?'Вспомните учебную или бытовую ситуацию, когда вам удалось убедить собеседника. Как вы действовали?':'Какую сделку вы провели лично? Расскажите о сумме, сроках и вашей роли.',
 ...[...order.slice(0,2),...f.names.map((_,i)=>i).slice(6)].map(i=>'Навык «'+f.names[i]+'». Опишите конкретную задачу, ваши действия и измеримый результат.'),
 ...tags[0].map(t=>'Приведите пример, когда вам помогло такое качество, как '+t.toLowerCase()+'. Что изменилось для клиента?'),
 ...tags[2].map(t=>'Ситуация в отделе продаж — «'+t+'». Как вы поступите и как предотвратите повторение?')];
 if(styles.length)qs.push('В отделе приняты такие подходы — '+styles.join(', ').toLowerCase()+'. Как организуете неделю, если план пока выполнен только наполовину?');
 if(tags[1].length)qs.push('Что для вас значат такие условия, как '+tags[1].join(', ').toLowerCase()+'? Приведите пример из своего опыта.');
 const game=structuredClone(scenes);
 if(f.style[3]>3)game[0]=['Я сейчас на кассе, говорить некогда.', ['Когда удобно перезвонить на пять минут?', 'Я быстро расскажу о тарифах.', 'Тогда сразу пришлю договор.'],0,'Согласуйте время, уважая занятость клиента.'];
 else if(f.style[3]<3)game[0]=['Мне бы просто посмотреть, как это работает.', ['Сначала подпишите договор.', 'Какую операцию из вашей смены разберём вместе?', 'Отправлю все инструкции.'],1,'Выберите знакомую клиенту задачу.'];
 if(f.style[0]<3)game[1]=['Сделайте скидку 15% прямо сейчас. Ваш лимит 5%.',['Подтверждаю 15%.','Согласую запрос и отвечу до 16 часов.','Обсудим после оплаты.'],1,'Соблюдайте лимит и договоритесь о сроке ответа.'];
 return {qs,tests,weights,game,follow:'Что именно вы сделали сами и чем подтвердите результат по направлению «'+f.names[order[0]]+'»?'}
}
function proposal(j){
 const r=recommend(j);
 return '<h3>План отбора</h3><p style="white-space:pre-line">'+e(describe(j))+'</p>'+hint('Качества и мотивацию обсуждаем на встрече. Баллы начисляются только за тесты.')+
 '<details open><summary>Дополнить интервью ('+r.qs.length+')</summary>'+r.qs.map(p).join('')+'</details><details open><summary>Добавить задания</summary>'+r.tests.map(x=>p(x[1])+hint(x[4])).join('')+'</details><details><summary>Деловая игра</summary>'+r.game.map(x=>p(x[0])).join('')+'</details>'+p('Предлагаемые веса')+skills.map((n,i)=>item(n,pill(r.weights[i]))).join('')+p('Уточнить на встрече')+p(r.follow)+hint('Обновятся веса и сценарий игры. Ранее добавленные Евой вопросы и тесты без ручных правок заменятся новыми. Разделы с новыми заданиями включатся. Формат интервью останется прежним.')+act(btn('useProfile','Применить к отбору','lime'))
}
function profileAction(op,i){
 const j=editor,f=initProfile(j),box=document.querySelector('#proposal');
 if(op==='dictate'){
 const Voice=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Voice)return notify('Диктовка недоступна. Используйте микрофон клавиатуры.');
 const v=new Voice();v.lang='ru-RU';
 v.onerror=()=>notify('Не удалось распознать речь. Проверьте доступ к микрофону.');
 v.onresult=ev=>{if(editor===j&&page==='edit'&&tab===1){f.text=(f.text+' '+ev.results[0][0].transcript).trim().slice(0,2500);f.edited=true;render()}};
 try{v.start();notify('Говорите, Ева слушает')}catch{notify('Микрофон недоступен')}return
 }
 if(op==='buildProfile'){box.innerHTML=proposal(j);box.scrollIntoView({block:'start'});return}
 if(op==='useProfile'){
 const r=recommend(j),old=f.applied;
 j.interview=j.interview.filter(q=>!old?.qs.includes(q)).concat(r.qs);
 j.quiz=j.quiz.filter(q=>!old?.tests.some(t=>JSON.stringify(t)===JSON.stringify(q))).concat(r.tests);
 r.tests.forEach(t=>j.enabled[t[0]]=true);
 j.weights=r.weights;j.gamePlan=r.game;j.simulation=true;j.follow=r.follow;f.applied=structuredClone(r);f.edited=false;
 j.portrait=describe(j);render();notify('План применён. Проверьте настройки и сохраните вакансию.');return
 }
 if(op==='exp')j.experience=experienceOptions[i]??j.experience;
 if(op.startsWith('star'))f.stars[i]=+op.slice(4);
 if(op==='dropSkill'){f.names.splice(i,1);f.stars.splice(i,1)}
 if(op.startsWith('tag')){
 const k=+op.slice(3),t=pools[k][i]??f.extra[i-pools[k].length],a=f.tags[k];
 if(a.includes(t))a.splice(a.indexOf(t),1);else a.push(t)
 }
 if(op==='newSkill'||op==='newRisk'){
 const skill=op==='newSkill',t=prompt(skill?'Название навыка':'Что недопустимо?')?.trim().slice(0,100);
 if(!t)return;
 if((skill?f.names:pools[2].concat(f.extra)).includes(t))return notify('Уже есть в списке');
 if(skill){f.names.push(t);f.stars.push(3)}else{f.extra.push(t);f.tags[2].push(t)}
 }
 f.edited=true;render()
}
