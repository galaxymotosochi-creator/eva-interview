'use strict';
const experienceOptions=['Без опыта','До 1 года','От 1 до 3 лет','От 3 до 5 лет','Более 5 лет'];
const axes=[['По инструкции','Самостоятельно'],['В команде','Индивидуально'],['Стабильность','Частые изменения'],['Мягкие продажи','Активные продажи']];
const pools=[
'Инициативность Ответственность Самостоятельность Коммуникабельность Стрессоустойчивость Обучаемость Дисциплинированность Эмпатия Настойчивость'.split(' ').concat('Ориентация на результат'),
['Высокий заработок','Карьерный рост','Стабильность','Признание результатов','Профессиональное развитие','Свобода действий'],
['Невыполнение договорённостей','Нарушение регламентов','Перекладывание ответственности','Давление на клиента','Сокрытие ошибок','Игнорирование обратной связи'],[]];
const optionPrompts=['Название личного качества','Что мотивирует сотрудника?','Что недопустимо?','Какой стиль работы важен?'];
const generalSkillTemplates=[
 'Понимание задачи','Расстановка приоритетов','Работа по стандартам',
 'Проверка результата','Рабочая коммуникация','Освоение новых процессов'
];
const skillPriorities=['Нужно на старте','Будет плюсом','Обучим'];
function initProfile(j){
 const isExample=j.title.trim().toLowerCase()==='менеджер по продажам'&&!j.newJob;
 const f=j.profile??={names:[],style:[3,2,3,isExample?4:3],tags:isExample?[['Ответственность','Инициативность'],['Профессиональное развитие'],['Давление на клиента']]:[[],[],[]],text:''};
 f.skillGroups??=f.names.map(()=>'role');
 f.skillDetails??=f.names.map((_,i)=>({priority:f.stars?.[i]>=4?0:1}));
 delete f.stars;
 f.customOptions??=[[],[],f.extra??[],[]];
 delete f.extra;
 f.tags[3]??=[];
 return f;
}
function hasSkill(f,name){
 return f.names.some(n=>n.toLowerCase()===name.toLowerCase());
}
function skillsView(f){
 const suggestions=generalSkillTemplates.map((name,i)=>hasSkill(f,name)?'':btn('addSuggestedSkill:'+i,'+ '+e(name),'white')).filter(Boolean);
 const listed={general:[],role:[]};
 f.names.forEach((name,i)=>{
  const d=f.skillDetails[i], key='ed.profile.skillDetails.'+i+'.';
  listed[f.skillGroups[i]].push('<details class="skill-card" data-skill="'+i+'"><summary><span class="skill-name">'+e(name)+'</span><span class="pill skill-priority">'+e(skillPriorities[d.priority])+'</span></summary>'+
    sel('Важность',key+'priority',skillPriorities,d.priority)+
    field('Что сотрудник должен уметь',key+'expectation',d.expectation,true)+
    field('Как проверим: вопрос или рабочая ситуация',key+'question',d.question,true)+
    field('Что считаем хорошим ответом',key+'evidence',d.evidence,true)+
    act('<button type="button" class="btn white" aria-label="Удалить навык '+e(name)+'" data-a="dropSkill:'+i+'">Удалить навык</button>')+'</details>');
 });
 return '<details class="skill-example"><summary>Пример — работа с возражениями</summary>'+
 '<p><strong>Нужно на старте.</strong> Прежде чем предложить скидку, уточняет, с чем клиент сравнивает цену.</p>'+
 '<p><strong>Как проверим.</strong> Клиент говорит: «У конкурента такой же скутер дешевле». Что уточните и что предложите?</p>'+
 '<p><strong>Хороший ответ.</strong> Сверяет модель, комплектацию и условия покупки. Предлагает решение в рамках своих полномочий.</p></details>'+
 '<section class="item"><h4>Общие рабочие навыки</h4>'+listed.general.join('')+
 (suggestions.length?'<details open><summary>Выбрать из шаблонов</summary>'+act(...suggestions)+'</details>':'')+
 act(btn('newSkill:0','+ Свой общий навык','white'))+'</section>'+
 '<section class="item"><h4>Навыки по должности</h4>'+listed.role.join('')+
 act(btn('newSkill:1','+ Свой навык по должности','white'))+'</section>';
}
function describe(j){
 const f=initProfile(j);
 const style=axes.map(([a,b],i)=>f.style[i]===3?a+' / '+b:f.style[i]<3?a:b);
 return ['Опыт — '+j.experience,f.names.length?'Навыки — '+f.names.map((n,i)=>n+' — '+skillPriorities[f.skillDetails[i].priority]).join(', '):'',...['Качества','Мотивация','Недопустимо'].map((n,i)=>f.tags[i].length?n+' — '+f.tags[i].join(', '):''),'Стиль — '+style.concat(f.tags[3]).join(', '),f.text].filter(Boolean).join('\n')
}
function portraitView(j){
 const f=initProfile(j), section=(n,t,b)=>'<section class="prof"><h3><span>0'+n+'</span>'+t+'</h3>'+b+'</section>';
 function tags(i){
 return '<div class="chips">'+pools[i].concat(f.customOptions[i]).map((t,k)=>'<button type="button" aria-pressed="'+f.tags[i].includes(t)+'" data-a="tag'+i+':'+k+'">'+e(t)+'</button>').join('')+'</div>'+act(btn('newOption:'+i,'+ Свой вариант','white'))
 }
 let exp=[...new Set([...experienceOptions,j.experience])];
 return '<div class="portrait"><div class="eva-intro"><img src="images/logo.svg" width="36" height="36" alt=""><p>Опишите, кого вы ищете и какие навыки важно проверить при отборе.</p></div>'+
 section(1,'Опыт работы','<div class="chips">'+exp.map((t,i)=>'<button data-a="exp:'+i+'" aria-pressed="'+(j.experience===t)+'">'+e(t||'Не указан')+'</button>').join('')+'</div>')+
 section(2,'Что сотрудник должен уметь',skillsView(f))+
 section(3,'Личные качества',tags(0))+
 section(4,'Стиль работы',axes.map(([a,b],i)=>'<label>'+row(e(a),'<output>'+f.style[i]+'</output><span>'+e(b)+'</span>')+'<input type="range" min="1" max="5" value="'+f.style[i]+'" data-k="ed.profile.style.'+i+'"></label>').join('')+tags(3))+
 section(5,'Что мотивирует сотрудника?',tags(1))+
 section(6,'Что недопустимо в работе?',tags(2))+
 section(7,'Своими словами',field('Какие задачи и привычки особенно важны?','ed.profile.text',f.text,true))+'</div>'
}
function profileAction(op,i){
 const j=editor,f=initProfile(j);
 if(op==='exp')j.experience=experienceOptions[i]??j.experience;
 if(op==='dropSkill'){f.names.splice(i,1);f.skillDetails.splice(i,1);f.skillGroups.splice(i,1)}
 if(op.startsWith('tag')){
 const k=+op.slice(3),t=pools[k][i]??f.customOptions[k][i-pools[k].length],a=f.tags[k];
 if(a.includes(t))a.splice(a.indexOf(t),1);else a.push(t)
 }
 if(op==='newSkill'||op==='addSuggestedSkill'){
 const group=op==='newSkill'&&i===1?'role':'general';
 const name=op==='addSuggestedSkill'?generalSkillTemplates[i]:prompt(group==='general'?'Название общего навыка':'Название навыка по должности')?.trim().slice(0,100);
 if(!name)return;
 if(hasSkill(f,name))return notify('Уже есть в списке');
 f.names.push(name);f.skillDetails.push({priority:1});f.skillGroups.push(group);
 render();
 const card=document.querySelector('.skill-card[data-skill="'+(f.names.length-1)+'"]');
 if(card)card.open=true;
 return;
 }
 if(op==='newOption'){
 const t=prompt(optionPrompts[i])?.trim().slice(0,100);
 if(!t)return;
 const choices=pools[i].concat(f.customOptions[i],i===3?axes.flat():[]);
 if(choices.some(name=>name.toLowerCase()===t.toLowerCase()))return notify('Уже есть в списке');
 f.customOptions[i].push(t);f.tags[i].push(t);
 }
 render()
}
