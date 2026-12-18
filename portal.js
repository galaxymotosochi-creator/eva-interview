'use strict';
(()=>{
const root=document.querySelector('#portal'), key='eva.salon.1';
const initial=()=>({weights:[5,3,2],title:'Администратор салона',rule:'При двойной записи проверьте свободных мастеров. Предложите клиенту выбор и подтвердите новое время.',cadence:14,training:30,stage:0,done:[],tests:{},custom:[],invited:false});
let d=initial();
try{d=JSON.parse(sessionStorage.getItem(key))||d}catch{}
function save(){try{sessionStorage.setItem(key,JSON.stringify(d))}catch{}}
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const a=(to,t,alt=false)=>'<a class="act '+(alt?'alt':'')+'" href="#'+to+'">'+t+'</a>';
const b=(id,t,alt=false)=>'<button type="button" class="act '+(alt?'alt':'')+'" data-do="'+id+'">'+t+'</button>';
const box=(title,body,cls='sheet')=>'<div class="'+cls+'"><h2>'+title+'</h2>'+body+'</div>';
const row=(t,x)=>'<div class="workrow"><strong>'+t+'</strong>'+x+'</div>';
const links=(...args)=>'<div class="links">'+args.join('')+'</div>';
const badge=t=>'<span class="badge">'+t+'</span>';
const sub=t=>'<p class="sub">'+t+'</p>';
const navs={
 employer:{employer:'Обзор',vacancy:'Вакансия',candidate:'Кандидаты',constructorTest:'Тесты',knowledge:'База знаний',staff:'Сотрудники',analytics:'Пульс команды'},
 applicant:{applicant:'Мои отклики',test:'Тест для вакансии',practice:'Симуляция',offer:'Приглашение'},
 work:{work:'Мой план',guide:'Наставник',cert:'Аттестация',pulse:'Пульс',feedback:'Обратная связь'}
};
const titles={employer:'Работодатель',applicant:'Поиск работы',work:'Работа в компании'};
const stageNames=['Приглашение на отбор','Отбор начат','Приглашение в команду','В команде'];
const skills=['Клиентский сервис','Внимательность','Расчёты'];
const bank={
 test:[
 ['Два гостя пришли на одно время. Как начнёте разговор?',['Попрошу второго гостя подождать без объяснений','Извинюсь, проверю запись и предложу варианты','Покажу гостям записи друг друга'],1,'Важно предложить решение и сохранить приватность гостей.'],
 ['Анна работает с 10:00 до 11:30. Когда можно записать к ней следующего клиента без перерыва?',['11:30','11:00','10:45'],0,'В 11:30 предыдущее обслуживание уже закончится.'],
 ['Услуга стоит 4 500 ₽. Скидка 15%. Мастер получает 40% от оплаты. Сколько получит мастер?',['1 800 ₽','1 350 ₽','1 530 ₽'],2,'После скидки клиент платит 3 825 ₽. Умножаем на 0,4 и получаем 1 530 ₽.']],
 cert:[
 ['Клиент согласился на перенос. Что нужно сделать?',['Оставить прежнюю запись','Сохранить новое время и подтвердить его клиенту'],1,'Обновите календарь и проверьте, что клиент получил подтверждение.'],
 ['Когда сверять оплату за смену?',['При закрытии смены','Только при жалобе'],0,'До закрытия сравните оплаты с отчётом по смене.']]
};
const extra=[
 ['В CRM уже есть карточка гостя с тем же телефоном. Что делать?',['Создать ещё одну','Сверить данные и использовать существующую карточку при совпадении','Удалить прежнюю карточку'],1,'Сначала проверьте совпадение, чтобы сохранить историю визитов.'],
 ['В 12:00 свободны два мастера. Только Ирина делает окрашивание, обе делают стрижку. Нужны обе услуги разным гостям одновременно. Как распределить запись?',['Окрашивание Ирине, стрижку второй','Обе записи Ирине','Стрижку Ирине, окрашивание второй'],0,'Сначала назначьте услугу, которую может выполнить только один мастер.'],
 ['Перед закрытием не сходится касса. Ваш первый шаг?',['Перенести разницу на завтра','Изменить сумму продажи','Сверить оплаты с отчётом и сообщить старшему администратору'],2,'Проверьте документы и сообщите о расхождении, сохранив исходные данные.']
];
function tasks(kind){return bank[kind].concat(kind==='test'&&d.form?extra:[],d.custom.filter(x=>x.kind===kind).map(x=>x.task))}
function score(marks,w){return Math.round(marks.reduce((s,v,i)=>s+(v?w[i]:0),0)*100/w.reduce((s,v)=>s+v,0))}
function sliders(){
 return '<div class="pair">'+box('Важность навыков',skills.map((n,i)=>'<label><span class="lineup">'+n+'<output>'+d.weights[i]+' из 5</output></span><input type="range" min="1" max="5" data-weight="'+i+'" value="'+d.weights[i]+'"></label>').join(''))+
 box('Пример результата','<span class="metric" data-score>'+score([1,1,0],d.weights)+'%</span>Верны первые два ответа. В расчёте ошибка.'+sub('Чем выше важность навыка, тем больше его вклад в итог. Изменения применятся к следующей попытке в демо.')+links(a('test','Пройти тест'),a('vacancy','К вакансии',true)),'welcome')+'</div>'
}
document.querySelector('#weights').innerHTML=sliders();
document.addEventListener('input',e=>{
 if(!e.target.matches('[data-weight]'))return;
 const i=e.target.dataset.weight;d.weights[i]=+e.target.value;save();
 document.querySelectorAll('[data-weight="'+i+'"]').forEach(x=>{x.value=d.weights[i];x.parentNode.querySelector('output').textContent=x.value+' из 5'});
 document.querySelectorAll('[data-score]').forEach(x=>x.textContent=score([1,1,0],d.weights)+'%')
});
document.querySelector('.testing').onclick=()=>location.href='office.html#employee';
function options(name,list,check=false){return list.map((t,i)=>'<label class="opt"><input type="'+(check?'checkbox':'radio')+'" name="'+name+'" value="'+i+'" '+(check?'':'required')+'>'+safe(t)+'</label>').join('')}
function summary(kind){
 const r=d.tests[kind];if(!r)return sub('Пока нет результата');
 return '<span class="metric">'+r.total+'%</span>'+sub('Верных ответов '+r.marks.filter(Boolean).length+' из '+r.marks.length+'. '+(kind==='test'?'Итог учитывает важность навыков на момент прохождения.':'Все задания равноценны.'))+r.questions.map(([q,opts,c,hint],i)=>row((r.marks[i]?'Верно':'Повторить')+' — '+safe(q),'<p>Ваш выбор — '+safe(opts[r.answers[i]])+'</p>'+safe(hint))).join('')
}
let retry='';
function quiz(kind){
 const recruit=kind==='test',r=current==='try'&&!d.guidedTest?null:d.tests[kind];
 if(r&&retry!==kind&&!(kind==='cert'&&d.assigned))return box(recruit?'Результат отбора':'Итоги аттестации',summary(kind)+links(b('redo','Повторить'),a(recruit?'applicant':'work','В кабинет',true),a(recruit?'candidate':'staff','Вид работодателя',true)));
 return box(recruit?safe(d.title):'Стандарты смены',sub(recruit?'Отбор в салон «Линия». Результат будет виден в демо работодателя.':'Проверка знаний действующего сотрудника. Результат не влияет на отбор.')+'<form id="quiz">'+tasks(kind).map(([q,o],i)=>'<fieldset><legend>'+(i+1)+'. '+safe(q)+'</legend>'+options('q'+i,o)+'</fieldset>').join('')+'<button class="act">Посмотреть результат</button></form>')
}
const plan=['День 1 — знакомство с салоном','День 3 — запись клиентов','День 7 — закрытие смены'];
function progress(){return '<p>Завершено '+d.done.length+' из 3 уроков</p><progress value="'+d.done.length+'" max="3"></progress>'}
function schedule(k){return '<select name="'+k+'">'+[7,14,30,90].map(n=>'<option value="'+n+'" '+(d[k]===n?'selected':'')+'>Раз в '+n+' дней</option>').join('')+'</select>'}
function step(){
 if(!d.demoUser)return 0;
 if(!d.form)return 1;
 if(!d.interview)return 2;
 if(!d.tests.test||!d.guidedTest||retry==='test')return 3;
 if(!d.scenario)return 4;
 return 5
}
function received(){
 if(!d.form)return '';
 return box('Анкета Анны',badge(step()===5?'Отбор завершён':'Отклик получен')+
 row('Контакт','anna@example.com')+row('Город',safe(d.form.city))+row('Опыт',safe(d.form.exp))+row('Желаемый доход',safe(d.form.pay)+' ₽')+row('График',safe(d.form.shift))+
 (d.scenario?row('Симуляция',safe(d.scenario)):'')+links(a('try','Вернуться к прохождению',true)))
}
function walk(){
 const at=step();
 const intro='<div class="center journey"><div class="lineup">'+badge('Салон «Линия»')+'<span class="sub">Сочи</span></div><h1>Администратор салона</h1>';
 const meter=at?'<progress max="5" value="'+at+'"></progress><p class="sub">Шаг '+at+' из 5</p>':'';
 let body;
 if(!at)body=box('Тестовый вход', '<p>Примерьте роль Анны Смирновой. Данные для входа общие и открытые. Личный пароль здесь не нужен.</p><form id="passDemo" autocomplete="off"><label>Демологин<input type="text" name="user" autocomplete="off" required maxlength="20" autocapitalize="none"></label><label>Демопароль<input type="text" name="code" autocomplete="off" required maxlength="16" autocapitalize="none"></label><output role="status"></output>'+links('<button class="act">Войти в демо</button>',b('prefill','Заполнить за меня',true))+'</form>','welcome')+sub('Далее вы увидите вакансию, заполните анкету, пройдёте интервью, тесты и симуляцию. Прогресс хранится только в этой вкладке.');
 if(at===1)body=box('80 000 – 120 000 ₽','<p>График 2/2. Встречайте гостей, ведите запись, принимайте оплату и помогайте решать спорные ситуации. Обучим работе с программой салона.</p>'+badge('Можно без опыта'),'welcome')+
 box('Анкета соискателя',sub('Учебный профиль — Анна Смирнова, anna@example.com. Выберите вымышленные данные. После отправки анкета появится в демокабинете работодателя.')+
 '<form id="applyEva">'+[['city','Город',['Сочи','Адлер','Краснодар']],['exp','Опыт работы',['Без опыта','До года','1–3 года','Больше 3 лет']],['pay','Желаемый доход в рублях',['80 000','90 000','100 000','120 000']],['shift','График',['Подходит 2/2','Хочу обсудить']]].map(([name,t,values])=>'<label>'+t+'<select name="'+name+'">'+values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>').join('')+'<label class="opt"><input type="checkbox" required>Показать анкету и результаты в кабинете тестового работодателя</label><button class="act">Отправить анкету</button></form>');
 if(at===2)body=box('Анкета принята','<p>Теперь выберите один формат интервью. Ева задаст три вопроса о работе с гостями.</p>'+links(b('chat','В чате'),b('video','По видео',true)),'welcome')+sub('Для видео понадобятся камера и микрофон. После закрытия интервью записи и переписка удалятся. В отклике останется только отметка о прохождении.')+a('candidate','Проверить отклик у работодателя',true);
 if(at===3)body=box('Интервью пройдено','<p>Проверим сервис, внимательность, расчёты, работу с CRM, логику и знание обязанностей. После теста вас ждёт разговор с гостем.</p>','pale sheet')+quiz('test');
 if(at===4)body=box('Тест пройден','<p>Последний этап — два решения в разговоре с гостем. Симуляция разбирается отдельно от баллов теста.</p>','welcome')+view('practice');
 if(at===5)body=box('Отбор завершён','<p>Анна, ваш отклик уже в демокабинете салона. Ниже можно разобрать ошибки или посмотреть отклик глазами работодателя.</p>'+links(a('candidate','Увидеть мой отклик',true),a('applicant','Мой кабинет',true)),'welcome')+
 box('Разбор заданий',summary('test')+row('Симуляция',safe(d.scenario))+links(b('redoWalk','Повторить тест',true),b('repeatInterview','Повторить интервью',true)))+
 box('Что после найма?',sub('Можно отдельно попробовать обучение и аттестацию сотрудника. Эти результаты не влияют на отбор.')+links(a('guide','Уроки'),a('cert','Аттестация',true),a('pulse','Пульс команды',true)));
 return intro+meter+body+'</div>'
}
function view(id){
 if(id==='try')return walk();
 const title=safe(d.title),status=stageNames[d.stage];
 switch(id){
 case 'entry':return links(a('try','Пройти весь путь соискателя ↗'))+'<div class="center"><h1>Куда войти?</h1><p>Два кабинета связаны на примере салона «Линия». Выберите, с чьей стороны посмотреть процесс.</p><br><div class="pair">'+
 '<a class="choicebox pale" href="#employer">'+badge('Для бизнеса')+'<h2>Работодатель ↗</h2><p>Подбор, тесты, адаптация и аналитика команды</p></a><a class="choicebox" href="#applicant">'+badge('Для себя')+'<h2>Мой кабинет ↗</h2><p>Отклики, приглашения и обучение после найма</p></a></div>'+a('work','Посмотреть кабинет сотрудника',true)+'</div>';
 case 'employer':return box('Салон «Линия»', '<p>Одна демовакансия и один кандидат. Настройте отбор, затем посмотрите приглашение глазами Анны.</p>'+links(a('vacancy','Настроить отбор'),a('applicant','Вид соискателя',true)),'welcome')+
 '<div class="pair">'+box('Подбор',row(title,status)+links(a('candidate','Карточка Анны',true)))+box('Обучение',progress()+links(a('staff','К сотрудникам',true)))+'</div>'+box('Настроение команды',sub('Сводный пример по 12 ответам. Личные ответы в карточку сотрудника не попадают.')+a('analytics','Открыть аналитику',true));
 case 'vacancy':return box('Портрет сотрудника','<p>Для администратора важны работа с гостями, точность записи и расчёт оплаты. Демо использует готовый сценарий для салона.</p>'+links(a('constructorTest','Изменить задания'),a('knowledge','Материалы компании',true)))+sliders()+box('Приглашение на отбор',sub('Доступны чат, видео и тест. Демо-приглашение появится в кабинете Анны в этой вкладке.')+links(d.invited?badge('Назначено'):b('assign','Назначить Анне'),a('applicant','Посмотреть приглашение',true)));
 case 'candidate':return received()+box('Анна Смирнова','<p>'+title+'</p>'+badge(status)+sub('Интервью — '+(d.interview||'ещё не пройдено')+'. Для интервью сохраняется только отметка о прохождении, без текста и записи.')+links(a('applicant','Открыть отклик',true),d.stage<2?b('hire','Пригласить в команду'):a(d.stage===2?'offer':'staff',d.stage===2?'Принять от лица Анны':'Открыть адаптацию')),'welcome')+box('Проверка навыков',summary('test')+sub('Решение принимает руководитель. Результаты теста не меняют статус автоматически.'));
 case 'constructorTest':return ['test','cert'].map(k=>box(k==='test'?'Отбор кандидатов':'Аттестация сотрудников',tasks(k).map(([q],i)=>row((i+1)+'. '+safe(q),'')).join('')+links(a(k,'Открыть тест',true)))).join('')+
 box('Добавить свой вопрос','<form id="addTask"><label>Кому<select name="kind"><option value="test">Кандидатам</option><option value="cert">Сотрудникам</option></select></label>'+['Вопрос по регламенту','Правильный вариант','Неверный вариант','Объяснение ответа'].map((l,i)=>'<label>'+l+'<input type="text" name="f'+i+'" required pattern=".*\\S.*" maxlength="240"></label>').join('')+sub('Вес дополнительного вопроса — 1. Изменения действуют со следующей попытки.')+'<button class="act">Добавить в тест</button></form>');
 case 'practice':return box('Симуляция рабочего дня','<p>Вы администратор салона. Попробуйте провести разговор с клиентом. Выбор меняет следующую реплику.</p><div id="scene"><div class="ask">Я записана на 15:00, а мастер занят. Мне через час нужно быть на встрече!</div>'+links(b('wait','Попросить подождать',true),b('help','Проверить свободных мастеров'))+'</div>');
 
 case 'knowledge':return box('Инструкция по записи','<form id="rule"><label>Материал для второго урока<textarea name="rule" maxlength="1600" required>'+safe(d.rule)+'</textarea></label><p>Используйте учебный текст без персональных данных. После сохранения он появится у сотрудника.</p><button class="act">Сохранить и открыть уроки</button></form>')+box('Проверка знаний',a('constructorTest','Составить вопрос по инструкции',true));
 case 'staff':return box('Анна Смирнова',badge(d.stage===3?'В команде':'Пример после найма')+progress()+links(a('work','Открыть план Анны'),a('knowledge','Обновить инструкцию',true)),'welcome')+box('Аттестация',summary('cert')+links(b('train',d.assigned?'Назначено повторно':'Назначить проверку'),a('cert','Вид сотрудника',true)))+box('Периодичность','<form id="frequency"><label>Проверка знаний'+schedule('training')+'</label><label>Опрос команды'+schedule('cadence')+'</label>'+sub('В демо план сохраняется в этой вкладке. Рассылки не запускаются.')+'<button class="act">Сохранить план</button><output></output></form>');
 case 'analytics':return box('Пульс салона',badge('Пример данных')+'<p>12 ответов за месяц. Опрос раз в '+d.cadence+' дней.</p>'+[['Поддержка коллег',92],['Понятность задач',75],['Комфортная нагрузка',58]].map(([n,v])=>row(n+' — '+v+'%','<progress max="100" value="'+v+'"></progress>')).join('')+sub('Доля положительных ответов. Это иллюстрация отчёта, ответы из демо сюда не поступают.'))+box('Что можно изменить','<p>Обсудить распределение вечерних смен и через две недели повторно спросить команду о нагрузке.</p>'+links(a('pulse','Попробовать опрос'),a('staff','Изменить частоту',true)),'welcome');
 case 'applicant':return links(a('try','Пройти весь отбор'))+box('Анна, здравствуйте!',badge(d.invited?'Приглашение от салона «Линия»':'Демоотклик в салон «Линия»')+'<h3>'+title+'</h3><p>'+status+'</p>'+links(d.stage>=2?a('offer','К приглашению'):a('candidate','Вид работодателя',true),d.stage===3?a('work','Перейти к работе'):''),'welcome')+
 box('Собеседование',sub(d.interview?'Пройдено — '+d.interview:'Выберите один удобный формат. Видеозапись начинается вручную.')+links(b('chat','В чате'),b('video','По видео',true)))+
 box('Тест для вакансии',sub(d.tests.test?'Ваш результат '+d.tests.test.total+'%':'Ответьте на вопросы о работе с клиентами и расчётах.')+a('test',d.tests.test?'Разбор ответов':'Пройти тест'));
 case 'offer':return box('Салон «Линия»',d.stage===3?'<p>Вы приняли приглашение. Отклики остались в разделе поиска работы.</p>'+a('work','Начать адаптацию'):d.stage===2?'<p>Вас приглашают в команду на должность «'+title+'». После подтверждения откроются уроки и задания.</p>'+b('join','Принять приглашение'):'<p>Предложения о работе пока нет. В демо можно перейти в кабинет работодателя и пригласить Анну.</p>'+a('candidate','К карточке кандидата'),'welcome');
 case 'test':case 'cert':return (id==='cert'?sub((d.assigned?'Назначена проверка. ':'')+'Периодичность — раз в '+d.training+' дней.'):'')+quiz(id);
 case 'work':return box('Добро пожаловать в «Линию»',progress()+links(a('guide','Открыть уроки'),a('cert',d.assigned?'Назначена аттестация':'Проверить знания',true)),'welcome')+
 box('Первая неделя',plan.map((t,i)=>row(t,d.done.includes(i)?'Пройдено':'Предстоит')).join(''))+box('Как прошла смена?',sub('Добровольный опрос раз в '+d.cadence+' дней. Можно пропустить.')+a('pulse','Поделиться впечатлениями',true));
 case 'guide':return box('Ева Наставник','<p>Выберите тему. В демо Ева показывает готовые ответы из учебных материалов.</p>'+plan.map((t,i)=>'<details '+(!d.done.includes(i)?'open':'')+'><summary>'+t+'</summary><p>'+['Перед сменой познакомьтесь со старшим администратором. У него можно уточнить доступы и расписание.',safe(d.rule),'Сравните суммы оплат с отчётом по смене. Если есть расхождение, сообщите старшему администратору.'][i]+'</p>'+b('lesson'+i,d.done.includes(i)?'Пройдено ✓':'Отметить пройденным',true)+'</details>').join('')+progress()+a('cert','К аттестации'))+box('Частые вопросы','<details><summary>Что делать при двойной записи?</summary><p>'+safe(d.rule)+'</p></details><details><summary>К кому обратиться с вопросом?</summary><p>Обратитесь к старшему администратору смены.</p></details>');
 case 'pulse':return box('Как прошла неделя?',sub('Добровольный демоопрос. Ответы не сохраняются и не передаются работодателю. Можно пропустить любой вопрос.')+'<form id="survey">'+options('mood',['Хорошо','По-разному','Было тяжело'])+'<div id="follow"></div>'+links('<button class="act">Завершить</button>',a('work','Пропустить',true))+'</form>');
 case 'feedback':return box('Предложить изменение',sub('Учебный черновик. Руководителю ничего не отправляется. Не вводите личные данные.')+'<form id="draft"><label>Что стоит улучшить?<textarea name="note" required maxlength="600"></textarea></label><button class="act">Предпросмотр</button></form><div id="preview"></div>');
 }
}
let current='',interviewPending=false;
function draw(){
 const id=location.hash.slice(1);
 const area=Object.keys(navs).find(k=>Object.hasOwn(navs[k],id));
 const show=!!area||id==='entry'||id==='try';
 if(current!==id)retry='';
 current=id;
 document.body.classList.toggle('inDesk',show);root.hidden=!show;
 if(!show){root.replaceChildren();if(id)document.getElementById(id)?.scrollIntoView();return}
 const bar='<div class="portalbar"><a class="brand" href="#home"><img src="images/logo.svg" width="36" alt="">ева</a><small>Демо в одной вкладке</small><a href="#home">На сайт</a><a href="#entry">Кабинеты ↗</a></div>';
 const nav=area?'<div class="adminnav"><b>'+titles[area]+'</b>'+Object.entries(navs[area]).map(([k,v])=>'<a href="#'+k+'" '+(k===id?'aria-current="page"':'')+'>'+v+'</a>').join('')+(area==='employer'?'':'<a href="#'+(area==='work'?'applicant':'work')+'">↔ '+(area==='work'?'Поиск работы':d.stage===3?'Работа в компании':'Пример после найма')+'</a>')+'</div>':'';
 root.innerHTML='<div class="wrap">'+bar+sub('Учебное демо. Обе роли доступны в этой вкладке. Используйте только вымышленные данные.')+(area?'<div class="board">'+nav+'<div class="workspace">'+badge(titles[area])+'<h1>'+navs[area][id]+'</h1>'+(area==='work'&&d.stage!==3?sub('Предпросмотр после найма. Анна ещё не приняла приглашение.'):'')+view(id)+'</div></div>':view(id))+'<div class="foot">Сценарии и подсказки подготовлены заранее.<button data-do="reset">Сбросить демо</button></div></div>';
 window.scrollTo({top:0,behavior:'instant'})
}
function go(id){save();if(id===current)draw();else location.hash=id}
root.addEventListener('click',e=>{
 const action=e.target.closest('[data-do]')?.dataset.do;if(!action)return;
 if(action==='prefill'){const form=root.querySelector('#passDemo');form.elements.user.value='anna';form.elements.code.value='Eva2026';return}
 if(action==='redoWalk'){retry='test';delete d.scenario;return go('try')}
 if(action==='repeatInterview'){delete d.interview;delete d.scenario;d.guidedTest=false;return go('try')}
 if(action==='reset'){if(!confirm('Сбросить прогресс и настройки демо в этой вкладке?'))return;d=initial();retry='';document.querySelector('#weights').innerHTML=sliders();return go('entry')}
 if(['wait','help','fix','promise'].includes(action)){
 const scene=root.querySelector('#scene');
 if(current==='try'&&['wait','help'].includes(action))d.firstMove=action;
 if(current==='try'&&['fix','promise'].includes(action)){
 d.scenario=(d.firstMove==='help'?'Вы предложили замену. ':'Вы попросили подождать. Лучше сразу предложить замену. ')+(action==='fix'?'Вы проверили длительность процедуры и оставили решение за клиентом.':'Сначала уточните время у мастера и только потом обещайте клиенту результат.');
 return go('try')
 }
 if(action==='wait'||action==='help'){
 scene.innerHTML='<div class="ask">'+(action==='wait'?'Мне не подходит ожидание. Почему вы не предложили замену?':'Я могу пойти к другому мастеру. Вы уверены, что я успею?')+'</div>'+links(b('promise','Пообещать, что успеем',true),b('fix','Уточнить длительность и предложить выбор'));
 }else{
 scene.innerHTML='<p>'+(action==='fix'?'Вы проверили время и оставили решение за клиентом. После согласования обновите запись.':'Если время не проверено, есть риск снова подвести клиента. Сначала уточните длительность процедуры.')+'</p>'+links(b('restartScene','Ещё раз',true),a('applicant','К отклику'));
 }return
 }
 if(action==='restartScene')return draw();
 if(action==='redo'){retry=current;return draw()}
 if(action==='assign'){d.invited=true;return go('vacancy')}
 if(action==='hire'){d.stage=2;return go('candidate')}
 if(action==='join'){d.stage=3;d.done=[];delete d.tests.cert;return go('work')}
 if(action==='train'){d.assigned=true;return go('staff')}
 if(action.startsWith('lesson')){const i=+action.slice(-1);if(!d.done.includes(i))d.done.push(i);return go('guide')}
 if(action==='chat'||action==='video'){
 resetDemo();videoMode=action==='video';interviewPending=true;
 if(videoMode){choose();document.querySelectorAll('.vacancies button').forEach((el,i)=>{if(i!==1)el.hidden=true});document.querySelector('#switchMode').onclick=()=>dlg.close()}
 else{role=1;question()}
 }
});
dlg.addEventListener('close',()=>{interviewPending=false});
window.addEventListener('eva-complete',e=>{
 if(interviewPending&&e.detail.role===1){d.interview=e.detail.video?'По видео':'В чате';d.stage=Math.max(1,d.stage);save();if(current==='applicant'||current==='try')draw()}
});
root.addEventListener('change',e=>{
 if(e.target.name==='mood')root.querySelector('#follow').innerHTML='<fieldset><legend>'+(e.target.value==='0'?'Что особенно помогло?':'Что хотелось бы улучшить?')+'</legend>'+options('reason',['График','Поддержка коллег','Распределение задач','Обучение'],true)+'</fieldset>'
});
root.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,data=new FormData(f);
 switch(f.id){
 case 'passDemo':{
 if(data.get('user').trim().toLowerCase()!=='anna'||data.get('code').trim()!=='Eva2026'){f.querySelector('output').textContent='Нажмите «Заполнить за меня», чтобы использовать демоданные.';return}
 d.demoUser=true;return go('try')}
 case 'applyEva':{
 d.form=Object.fromEntries(['city','exp','pay','shift'].map(k=>[k,data.get(k)]));
 d.stage=Math.max(1,d.stage);if(d.tests.test)retry='test';delete d.scenario;return go('try')}
 case 'quiz':{
 const kind=current==='try'?'test':current;
 const questions=tasks(kind),answers=questions.map((_,i)=>Number(data.get('q'+i))),marks=questions.map((x,i)=>x[2]===answers[i]);
 const w=marks.map((_,i)=>kind==='test'?(d.weights[i]||1):1);
 d.tests[kind]={questions,answers,marks,total:score(marks,w)};
 if(kind==='test'){d.stage=Math.max(d.stage,1);if(d.form)d.guidedTest=true}else d.assigned=false;
 retry='';return go(current)}
 case 'rule':if(!data.get('rule').trim())return;d.rule=data.get('rule').trim();d.done=d.done.filter(i=>i!==1);return go('guide');
 case 'addTask':{
 const [question,yes,no,hint]=[0,1,2,3].map(i=>data.get('f'+i).trim());
 if(yes===no)return alert('Укажите разные варианты ответа');
 const c=d.custom.length%2;d.custom.push({kind:data.get('kind'),task:[question,c?[no,yes]:[yes,no],c,hint]});return go(current)}
 case 'frequency':d.training=+data.get('training');d.cadence=+data.get('cadence');save();f.querySelector('output').textContent=' План сохранён';break;
 case 'survey':f.innerHTML='<p>Демо завершено. Ответы не сохранены.</p>'+links(a('work','Вернуться к плану'),a('analytics','Пример сводки',true));break;
 case 'draft':root.querySelector('#preview').innerHTML=row('Черновик',safe(data.get('note')));break
 }
});
window.addEventListener('hashchange',draw);draw()
})();
