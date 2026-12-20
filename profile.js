'use strict';
const experienceOptions=['Без опыта','До 1 года','От 1 до 3 лет','От 3 до 5 лет','Более 5 лет'];
const axes=[['По инструкции','Самостоятельно'],['В команде','Индивидуально'],['Стабильность','Частые изменения'],['Мягкие продажи','Активные продажи']];
const pools=[
'Инициативность Ответственность Самостоятельность Коммуникабельность Стрессоустойчивость Обучаемость Дисциплинированность Эмпатия Настойчивость'.split(' ').concat('Ориентация на результат'),
['Высокий заработок','Карьерный рост','Стабильность','Признание результатов','Профессиональное развитие','Свобода действий'],
['Невыполнение договорённостей','Нарушение регламентов','Перекладывание ответственности','Давление на клиента','Сокрытие ошибок','Игнорирование обратной связи']];
const profNames=['Холодные продажи','Работа с возражениями','Владение CRM','Презентации','Ведение переговоров','Аналитика продаж'];
const skillTemplates=[
 [/продаж/iu,profNames],
 [/бухгалтер/iu,['Первичные документы','Сверка расчётов','Закрытие периода','Работа в 1С']],
 [/кладовщик|комплектовщик|сотрудник склада/iu,['Приёмка товара','Комплектация заказов','Инвентаризация','Работа с ТСД']],
 [/разработчик|программист/iu,['Чтение и отладка кода','Работа с Git','Написание тестов','Ревью кода']],
 [/администратор салона/iu,['Запись клиентов','Составление расписания','Работа с кассой','Обработка обращений']]
];
function initProfile(j){
 const isExample=j.title.trim().toLowerCase()==='менеджер по продажам'&&!j.newJob;
 return j.profile??={names:isExample?[...profNames]:[],stars:isExample?[5,5,3,4,5,2]:[],style:[3,2,3,isExample?4:3],tags:isExample?[['Ответственность','Инициативность'],['Профессиональное развитие'],['Давление на клиента']]:[[],[],[]],extra:[],text:''}
}
function suggestedSkills(j){
 return skillTemplates.find(([role])=>role.test(j.title))?.[1]??[];
}
function skillsView(j,f){
 const suggestions=suggestedSkills(j).map((name,i)=>f.names.some(n=>n.toLowerCase()===name.toLowerCase())?'':btn('addSuggestedSkill:'+i,'+ '+e(name),'white')).filter(Boolean);
 const listed=f.names.map((name,i)=>'<div class="skill"><strong>'+e(name)+'</strong><div class="skill-actions">'+[1,2,3,4,5].map(n=>'<button type="button" aria-label="'+e(name)+' '+n+' из 5" aria-pressed="'+(n===f.stars[i])+'" data-a="star'+n+':'+i+'" class="'+(n<=f.stars[i]?'lit':'')+'">★</button>').join('')+'<button type="button" class="btn white skill-remove" aria-label="Удалить навык '+e(name)+'" data-a="dropSkill:'+i+'">×</button></div></div>').join('');
 return (listed?hint('От 1 до 5 звёзд по важности для вашей команды')+listed:hint('Добавьте навыки, которые нужны для этой должности.'))+
 (suggestions.length?'<details'+(listed?'':' open')+'><summary>Навыки для этой должности</summary>'+act(...suggestions)+'</details>':'')+act(btn('newSkill','+ Свой навык','white'));
}
function describe(j){
 const f=j.profile;
 return ['Опыт — '+j.experience,f.names.length?'Навыки — '+f.names.map((n,i)=>n+' '+f.stars[i]+'/5').join(', '):'',...['Качества','Мотивация','Недопустимо'].map((n,i)=>f.tags[i].length?n+' — '+f.tags[i].join(', '):''),'Стиль — '+axes.map(([a,b],i)=>f.style[i]===3?a+' / '+b:f.style[i]<3?a:b).join(', '),f.text].filter(Boolean).join('\n')
}
function portraitView(j){
 const f=initProfile(j), section=(n,t,b)=>'<section class="prof"><h3><span>0'+n+'</span>'+t+'</h3>'+b+'</section>';
 function tags(i){
 return '<div class="chips">'+pools[i].concat(i===2?f.extra:[]).map((t,k)=>'<button type="button" aria-pressed="'+f.tags[i].includes(t)+'" data-a="tag'+i+':'+k+'">'+e(t)+'</button>').join('')+'</div>'
 }
 let exp=[...new Set([...experienceOptions,j.experience])];
 return '<div class="portrait"><div class="eva-intro"><img src="images/logo.svg" width="36" height="36" alt=""><p>Опишите, кого вы ищете и какие навыки важно проверить при отборе.</p></div>'+
 section(1,'Опыт работы','<div class="chips">'+exp.map((t,i)=>'<button data-a="exp:'+i+'" aria-pressed="'+(j.experience===t)+'">'+e(t||'Не указан')+'</button>').join('')+'</div>')+
 section(2,'Профессиональные навыки',skillsView(j,f))+
 section(3,'Личные качества',tags(0))+
 section(4,'Стиль работы',axes.map(([a,b],i)=>'<label>'+row(e(a),'<output>'+f.style[i]+'</output><span>'+e(b)+'</span>')+'<input type="range" min="1" max="5" value="'+f.style[i]+'" data-k="ed.profile.style.'+i+'"></label>').join(''))+
 section(5,'Что мотивирует сотрудника?',tags(1))+
 section(6,'Что недопустимо в работе?',tags(2)+act(btn('newRisk','+ Свой вариант','white')))+
 section(7,'Своими словами',field('Какие задачи и привычки особенно важны?','ed.profile.text',f.text,true))+'</div>'
}
function profileAction(op,i){
 const j=editor,f=initProfile(j);
 if(op==='exp')j.experience=experienceOptions[i]??j.experience;
 if(op.startsWith('star'))f.stars[i]=+op.slice(4);
 if(op==='dropSkill'){f.names.splice(i,1);f.stars.splice(i,1)}
 if(op.startsWith('tag')){
 const k=+op.slice(3),t=pools[k][i]??f.extra[i-pools[k].length],a=f.tags[k];
 if(a.includes(t))a.splice(a.indexOf(t),1);else a.push(t)
 }
 if(op==='newSkill'||op==='newRisk'||op==='addSuggestedSkill'){
 const skill=op!=='newRisk';
 const t=op==='addSuggestedSkill'?suggestedSkills(j)[i]:prompt(skill?'Название навыка':'Что недопустимо?')?.trim().slice(0,100);
 if(!t)return;
 if((skill?f.names:pools[2].concat(f.extra)).some(name=>name.toLowerCase()===t.toLowerCase()))return notify('Уже есть в списке');
 if(skill){f.names.push(t);f.stars.push(3)}else{f.extra.push(t);f.tags[2].push(t)}
 }
 render()
}
