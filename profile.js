'use strict';
const experienceOptions=['Без опыта','До 1 года','От 1 до 3 лет','От 3 до 5 лет','Более 5 лет'];
const axes=[['По инструкции','Самостоятельно'],['В команде','Индивидуально'],['Стабильность','Частые изменения'],['Мягкие продажи','Активные продажи']];
const workTopics=[
 { title:'Самостоятельность и ответственность', question:'Какие решения сотрудник может принимать сам и за какой результат отвечает?', options:['Выполняет задачи по инструкции','Сам выбирает способ выполнения','Согласовывает нестандартные решения','Предупреждает о риске для срока или результата','Ведёт задачу от начала до результата'] },
 { title:'Работа с изменениями', question:'Как сотрудник должен действовать, когда меняются планы или информации пока мало?', options:['Перестраивает порядок задач при смене приоритетов','Уточняет, что срочно и что можно отложить','Продолжает работу в пределах известных условий','Сообщает, как изменения повлияют на сроки'] },
 { title:'Взаимодействие с людьми', question:'Какого общения требует эта должность?', options:['Согласовывает действия с коллегами','Понятно передаёт незавершённые дела','Объясняет сложное простыми словами','Спокойно обсуждает разногласия','Уточняет, что может пообещать и что нужно согласовать'] },
 { title:'Освоение нового', question:'Как сотрудник будет учиться на этой работе?', options:['Осваивает задачу по инструкции','Учится на примере с наставником','Задаёт вопросы, если что-то непонятно','Пробует выполнить задачу после объяснения','Применяет обратную связь в следующей попытке'] },
 { title:'Подход к качеству', question:'Что сотрудник должен проверять и как действовать, если заметил ошибку?', options:['Проверяет свою работу перед сдачей','Сверяется с чек-листом или стандартом','Перепроверяет критичные детали','Исправляет ошибку в пределах своих полномочий','Сообщает об ошибке, если она затрагивает других'] },
 { title:'Рабочий ритм', question:'Как на этой должности обычно проходит рабочий день?', options:['Много коротких задач','Длительная работа над одной задачей','Частые переключения','Повторяющиеся операции','Пиковые часы','Несколько задач с разными сроками'] }
];
const decisionLabels=[['decides','Что решает сам'],['agrees','Что согласовывает']];
const pools=[
'Инициативность Ответственность Самостоятельность Коммуникабельность Стрессоустойчивость Обучаемость Дисциплинированность Эмпатия Настойчивость'.split(' ').concat('Ориентация на результат'),
['Высокий заработок','Карьерный рост','Стабильность','Признание результатов','Профессиональное развитие','Свобода действий'],
['Невыполнение договорённостей','Нарушение регламентов','Перекладывание ответственности','Давление на клиента','Сокрытие ошибок','Игнорирование обратной связи'],[],...workTopics.map(topic=>topic.options)];
const optionPrompts=['Название личного качества','Что мотивирует сотрудника?','Что недопустимо?','Какой стиль работы важен?',...workTopics.map(topic=>'Свой вариант — '+topic.title)];
const generalSkillTemplates=[
 'Понимание задачи','Расстановка приоритетов','Работа по стандартам',
 'Проверка результата','Рабочая коммуникация','Освоение новых процессов'
];
const skillPriorities=['Нужно на старте','Будет плюсом','Обучим'];
function initProfile(j){
 const isExample=j.title.trim().toLowerCase()==='менеджер по продажам'&&!j.newJob;
 const f=j.profile??={names:[],tags:isExample?[['Ответственность','Инициативность'],['Профессиональное развитие'],['Давление на клиента']]:[[],[],[]],text:''};
 f.skillGroups??=f.names.map(()=>'role');
 f.skillDetails??=f.names.map((_,i)=>({priority:f.stars?.[i]>=4?0:1}));
 delete f.stars;
 f.customOptions??=[[],[],f.extra??[],[]];
 delete f.extra;
 pools.forEach((_,i)=>{f.tags[i]??=[];f.customOptions[i]??=[]});
 f.decisionLimits??={};
 return f;
}
function hasSkill(f,name){
 return f.names.some(n=>n.toLowerCase()===name.toLowerCase());
}
const skillGroupLabels=['Общие рабочие навыки','Навыки по должности'];
let activeSkillGroup=0;
function skillsView(f){
 const group=activeSkillGroup===0?'general':'role';
 const suggestions=activeSkillGroup===0?generalSkillTemplates.map((name,i)=>hasSkill(f,name)?'':btn('addSuggestedSkill:'+i,'+ '+e(name),'white')).filter(Boolean):[];
 const cards=f.names.map((name,i)=>{
  if(f.skillGroups[i]!==group)return '';
  const d=f.skillDetails[i], key='ed.profile.skillDetails.'+i+'.';
  const priorities=skillPriorities.map((label,j)=>'<button type="button" aria-pressed="'+(j===d.priority)+'" data-a="skillPriority:'+j+'">'+e(label)+'</button>').join('');
  return '<details class="skill-card" name="profile-skill" data-skill="'+i+'"><summary><span class="skill-name">'+e(name)+'</span><span class="pill skill-priority" data-priority="'+d.priority+'">'+e(skillPriorities[d.priority])+'</span></summary>'+
    '<div class="skill-card-body"><div class="chips skill-priority-picker" role="group" aria-label="Важность навыка">'+priorities+'</div>'+
    field('Что сотрудник должен уметь',key+'expectation',d.expectation,true)+
    field('Вопрос или рабочая ситуация',key+'question',d.question,true)+
    field('Признаки хорошего ответа',key+'evidence',d.evidence,true)+
    act(btn('addSkillQuestion:'+i,'Добавить вопрос в интервью'),'<button type="button" class="btn white" aria-label="Удалить навык '+e(name)+'" data-a="dropSkill:'+i+'">Удалить навык</button>')+'</div></details>';
 }).join('');
 const groups=skillGroupLabels.map((label,i)=>'<button type="button" aria-pressed="'+(i===activeSkillGroup)+'" data-a="skillGroup:'+i+'">'+e(label)+'</button>').join('');
 return '<div class="skill-workbench"><div class="switch skill-switch" role="group" aria-label="Группа навыков">'+groups+'</div>'+
   (cards||hint('Добавьте навыки, которые хотите увидеть у кандидата.'))+
   (suggestions.length?'<div class="skill-templates" role="group" aria-label="Добавить из шаблонов"><strong>Добавить из шаблонов</strong>'+act(...suggestions)+'</div>':'')+
   '<div class="skill-add">'+
   '<label>Название навыка<input id="profile-skill-name" type="text" maxlength="100"></label>'+btn('newSkill:'+activeSkillGroup,'+ Добавить навык','lime')+'</div>'+
   '<details class="skill-example"><summary>Пример — работа с возражениями</summary>'+
   '<p><strong>Нужно на старте.</strong> Прежде чем предложить скидку, уточняет, с чем клиент сравнивает цену.</p>'+
   '<p><strong>Как проверим.</strong> Клиент говорит: «У конкурента такой же скутер дешевле». Что уточните и что предложите?</p>'+
   '<p><strong>Хороший ответ.</strong> Сверяет модель, комплектацию и условия покупки. Предлагает решение в рамках своих полномочий.</p></details></div>';
}
function appendProfileSkill(f,name,group,details={priority:1}){
 const index=f.names.length;
 f.names.push(name);f.skillDetails.push(details);f.skillGroups.push(group);
 return index;
}
function openProfileSkill(index){
 render();
 const card=document.querySelector('.skill-card[data-skill="'+index+'"]');
 if(card){card.open=true;card.querySelector('summary').focus()}
}
function checkDuty(i){
 const duty=editor.duties[i], what=duty.what.trim();
 if(!what)return notify('Сначала опишите обязанность');
 const f=initProfile(editor), name=what.slice(0,100);
 let index=f.names.findIndex(n=>n.toLowerCase()===name.toLowerCase());
 if(index<0)index=appendProfileSkill(f,name,'role',{priority:0,expectation:[what,duty.when.trim()].filter(Boolean).join(' — ')});
 activeSkillGroup=f.skillGroups[index]==='role'?1:0;
 tab=1;
 openProfileSkill(index);
 notify('Добавьте вопрос для проверки этой обязанности');
}
function describe(j){
 const f=initProfile(j);
 const style=(f.style?axes.map(([a,b],i)=>f.style[i]===3?a+' / '+b:f.style[i]<3?a:b):[]).concat(f.tags[3]);
 const labelTags=(label,i)=>f.tags[i].length?label+' — '+f.tags[i].join(', '):'';
 return ['Опыт — '+j.experience,f.names.length?'Навыки — '+f.names.map((n,i)=>n+' — '+skillPriorities[f.skillDetails[i].priority]).join(', '):'',...['Качества','Мотивация','Недопустимо'].map(labelTags),style.length?'Стиль — '+style.join(', '):'',...workTopics.map((topic,i)=>labelTags(topic.title,i+4)),...decisionLabels.map(([key,label])=>f.decisionLimits[key]?.trim()?label+' — '+f.decisionLimits[key].trim():''),f.text].filter(Boolean).join('\n')
}
function portraitView(j){
 const f=initProfile(j), section=(n,t,b)=>'<section class="prof"><h3><span>0'+n+'</span>'+t+'</h3>'+b+'</section>';
 function tags(i){
 return '<div class="chips">'+pools[i].concat(f.customOptions[i]).map((t,k)=>'<button type="button" aria-pressed="'+f.tags[i].includes(t)+'" data-a="tag'+i+':'+k+'">'+e(t)+'</button>').join('')+'</div>'+act(btn('newOption:'+i,'+ Свой вариант','white'))
 }
 const workStyle=workTopics.map(({title,question},i)=>'<details class="work-topic" data-topic="'+(i+4)+'"><summary>'+e(title)+' <span class="pill" data-topic-count>'+f.tags[i+4].length+'</span></summary>'+p(question)+tags(i+4)+
 (i===0?decisionLabels.map(([key,label])=>field(label+' (необязательно)','ed.profile.decisionLimits.'+key,f.decisionLimits[key])).join(''):'')+'</details>').join('');
 const previousStyle=f.style||f.tags[3].length||f.customOptions[3].length?'<details class="work-topic" data-topic="3"><summary>Ранее сохранённый стиль работы</summary>'+
 (f.style?axes.map(([a,b],i)=>'<label>'+row(e(a),'<output>'+f.style[i]+'</output><span>'+e(b)+'</span>')+'<input type="range" min="1" max="5" value="'+f.style[i]+'" data-k="ed.profile.style.'+i+'"></label>').join(''):'')+tags(3)+'</details>':'';
 let exp=[...new Set([...experienceOptions,j.experience])];
 return '<div class="portrait"><div class="eva-intro"><img src="images/logo.svg" width="36" height="36" alt=""><p>Опишите, кого вы ищете. Ева поможет проверить навыки кандидата с помощью тестов и вопросов на интервью.</p></div>'+
 section(1,'Опыт работы','<div class="chips">'+exp.map((t,i)=>'<button data-a="exp:'+i+'" aria-pressed="'+(j.experience===t)+'">'+e(t||'Не указан')+'</button>').join('')+'</div>')+
 section(2,'Что сотрудник должен уметь',skillsView(f))+
 section(3,'Личные качества',tags(0))+
 section(4,'Стиль работы',workStyle+previousStyle)+
 section(5,'Что мотивирует сотрудника?',tags(1))+
 section(6,'Что недопустимо в работе?',tags(2))+
 section(7,'Своими словами',field('Какие задачи и привычки особенно важны?','ed.profile.text',f.text,true))+'</div>'
}
function profileAction(op,i,el){
 const j=editor,f=initProfile(j);
 if(op==='skillGroup'){
 activeSkillGroup=i;render();
 document.querySelector('[data-a="skillGroup:'+i+'"]')?.focus();return;
 }
 if(op==='skillPriority'){
 const card=el.closest('.skill-card'), details=f.skillDetails[+card.dataset.skill];
 details.priority=i;
 const badge=card.querySelector('.skill-priority');
 badge.textContent=skillPriorities[i];badge.dataset.priority=i;
 card.querySelectorAll('.skill-priority-picker button').forEach(button=>button.setAttribute('aria-pressed',String(button===el)));
 return;
 }
 if(op==='addSkillQuestion'){
 const question=f.skillDetails[i].question?.trim();
 if(!question)return notify('Сначала запишите вопрос или рабочую ситуацию');
 if(j.interview.some(q=>q.trim()===question))return notify('Этот вопрос уже есть в интервью');
 j.interview.push(question);
 return notify('Вопрос добавлен в черновик интервью');
 }
 if(op==='exp')j.experience=experienceOptions[i]??j.experience;
 if(op==='dropSkill'){f.names.splice(i,1);f.skillDetails.splice(i,1);f.skillGroups.splice(i,1)}
 if(op.startsWith('tag')){
 const k=+op.slice(3),t=pools[k][i]??f.customOptions[k][i-pools[k].length],a=f.tags[k];
 if(a.includes(t))a.splice(a.indexOf(t),1);else a.push(t);
 el.setAttribute('aria-pressed',String(a.includes(t)));
 const count=el.closest('[data-topic]')?.querySelector('[data-topic-count]');
 if(count)count.textContent=a.length;
 return;
 }
 if(op==='newSkill'||op==='addSuggestedSkill'){
 const group=op==='newSkill'&&i===1?'role':'general';
 const name=op==='addSuggestedSkill'?generalSkillTemplates[i]:document.querySelector('#profile-skill-name')?.value.trim().slice(0,100);
 if(!name){document.querySelector('#profile-skill-name')?.focus();return notify('Введите название навыка')}
 if(hasSkill(f,name))return notify('Уже есть в списке');
 openProfileSkill(appendProfileSkill(f,name,group));
 return;
 }
 if(op==='newOption'){
 const t=prompt(optionPrompts[i])?.trim().slice(0,100);
 if(!t)return;
 const choices=pools[i].concat(f.customOptions[i],i===3?axes.flat():[]);
 if(choices.some(name=>name.toLowerCase()===t.toLowerCase()))return notify('Уже есть в списке');
 f.customOptions[i].push(t);f.tags[i].push(t);
 const openTopics=Array.from(app.querySelectorAll('.work-topic[open]'),topic=>topic.dataset.topic);
 render();
 for(const topic of openTopics)document.querySelector('.work-topic[data-topic="'+topic+'"]').open=true;
 document.querySelector('[data-a="tag'+i+':'+(pools[i].length+f.customOptions[i].length-1)+'"]')?.focus();return;
 }
 render()
}
