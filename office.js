'use strict';
const globalScenes=scenes;
const app=document.querySelector('#app'),key='eva.office.1';
const initial=()=>({hr:true,company:'Атлас',type:0,jobs:[jobTemplate()],index:0,materials:['Познакомьтесь с продуктом. Мы продаём программу учёта для розницы и сферы услуг. Выясните, как клиент ведёт учёт сейчас и что хочет улучшить.','После звонка укажите в CRM задачу клиента, договорённости, дату следующего контакта и ответственного. Проверьте отсутствие дубликатов.','Скидку до 5% менеджер согласует самостоятельно. Свыше 5% требуется согласование руководителя. Перед демонстрацией используйте учебную базу.'],days:14,period:30});
let state=initial(),persist=true;
try{state=JSON.parse(sessionStorage.getItem(key))||state}catch{persist=false}
let page='jobs',tab=0,idx=0,editor=null,media,rec,pending=false,token=0,timer,clips={},level=0;
const e=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=()=>state.jobs[state.index], current=()=>get().app, cfg=()=>current()?.config||get();
function notify(t){const el=document.querySelector('#toast');el.textContent=t;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',3600)}
function save(){try{sessionStorage.setItem(key,JSON.stringify(state))}catch{persist=false;notify('Не удалось сохранить в этой вкладке. Не обновляйте страницу.')}}
const icons=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 7h18v13H3zM8 7V4h8v3M3 12q9 5 18 0M12 12v4','M3 5h18v14H3zM3 6l9 7 9-7','M16 21v-2a6 6 0 00-12 0v2M14 7a4 4 0 11-8 0 4 4 0 018 0M17 4q6 4 0 7M18 14q4 1 4 6','M3 5h13v14H3zM16 10l5-3v10l-5-3','M5 4h14v17H5zM9 3h6v4H9zM8 13l3 3 5-6','M4 20V4h16v16H4M8 16v-3M12 16V8M16 16v-6','M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 5v15','M3 12h5l3-7 3 14 3-7h4','M4 7h16M4 17h16M9 4v6M15 14v6','M3 6h18M3 12h18M3 18h18','M5 5l14 14M19 5L5 19'];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>';
const btn=(a,t,c='')=>'<button type="button" class="btn '+c+'" data-a="'+a+'">'+t+'</button>';
const act=(...x)=>'<div class="actions">'+x.join('')+'</div>';
const pill=(x,c='')=>'<span class="pill '+c+'">'+e(x)+'</span>';
const card=(title,x,c='card')=>'<div class="'+c+'">'+(title?'<h2>'+e(title)+'</h2>':'')+x+'</div>';
const p=t=>'<p>'+e(t)+'</p>',hint=t=>'<p class="muted">'+e(t)+'</p>';
const row=(x,y)=>'<div class="row">'+x+y+'</div>';
const item=(x,y='')=>'<div class="item">'+row('<strong>'+e(x)+'</strong>',y)+'</div>';
const bars=n=>'<div class="line"><i style="width:'+n+'%"></i></div>';
const options=(a,v)=>a.map((x,i)=>'<option value="'+i+'" '+(+v===i?'selected':'')+'>'+e(x)+'</option>').join('');
const sel=(t,k,a,v)=>'<label>'+e(t)+'<select data-k="'+k+'">'+options(a,v)+'</select></label>';
const field=(t,k,v='',area=false)=>'<label>'+e(t)+(area?'<textarea maxlength="2500" data-k="'+k+'">'+e(v)+'</textarea>':'<input type="text" maxlength="220" data-k="'+k+'" value="'+e(v)+'">')+'</label>';
const check=(t,k,v)=>'<label class="pick"><input type="checkbox" data-k="'+k+'" '+(v?'checked':'')+'>'+e(t)+'</label>';
const choices=(list,v,k)=>list.map((x,i)=>'<label class="pick"><input type="radio" name="'+k+'" data-k="'+k+'" value="'+i+'" '+(String(i)===String(v)?'checked':'')+'>'+e(x)+'</label>').join('');
const go=(id,t,c)=>btn('go:'+id,t,c);
const person=n=>'<div class="avatar"><i>'+e(n.split(' ').map(x=>x[0]).join('').slice(0,2))+'</i><strong>'+e(n)+'</strong></div>';
const eva='<div class="avatar"><img class="face" alt="" src="images/eva.webp"><strong>Ева</strong></div>';
const hireMenu=[['jobs','Вакансии',1],['inbox','Отклики',2],['team','Команда',3],['learn','Обучение',7],['pulse','Пульс команды',8],['company','Настройки',9]];
const empMenu=[['job','Вакансия',1],['status','Мой отбор',0],['learn','Моё обучение',7],['pulse','Пульс команды',8]];
const modes=['Черновик','На рассмотрении','Личная встреча','В резерве','Отказ','Приглашение в команду','В команде'];
const panes=['Вакансия','Портрет','Анкета','Интервью','Тесты','Оценка','Предпросмотр'];
function tasks(j){return j.quiz.filter(q=>j.enabled[q[0]])}
function route(a=current()){
 if(!a)return 'form';
 const j=state.jobs.find(x=>x.app===a)||get();
 if(j.format!==4&&(!a.channel||!a.finished[a.channel]||(j.format===3&&!a.finished.video)))return 'talk';
 if(tasks(j).length&&!a.result)return 'tests';
 if(j.simulation&&!a.game)return 'case';
 return 'report'
}
const stage=a=>!a?'Нет отклика':a.status>1?modes[a.status]:({talk:'Интервью',tests:'Тестирование',case:'Деловая игра',report:'Отбор завершён'})[route(a)];
function stop(){
 token++;pending=false;
 if(rec?.state==='recording')rec.stop();rec=null;media?.getTracks().forEach(t=>t.stop());media=null;
 window.speechSynthesis?.cancel()
}
function nav(id){stop();page=id;idx=0;tab=0;level=0;render();window.scrollTo(0,0)}
function render(){
 const hr=state.hr,j=get(),menu=hr?hireMenu:empMenu;
 const title=({edit:'Настройка вакансии',vacancy:'Карточка вакансии',sticker:'QR-наклейка',talk:'Интервью',tests:'Тестирование',report:hr?'Отклик':'Мой результат',form:'Анкета',case:'Деловая игра',exam:'Аттестация'})[page]||menu.find(x=>x[0]===page)?.[1]||'Кабинет';
 const side=menu.map(x=>x.length===1?'<small>'+x[0]+'</small>':'<button class="'+(page===x[0]?'active':'')+'" data-a="go:'+x[0]+'">'+icon(x[2])+x[1]+'</button>').join('');
 app.className='';
 app.innerHTML='<div class="shade" data-a="drawer"></div><aside><a class="logo" href="./"><img src="images/logo.svg" alt="">ева<small>Демо</small></a><button aria-label="Закрыть" class="close" data-a="drawer">'+icon(11)+'</button>'+side+'<div class="bottom"><button data-a="reset">Сбросить демо</button><a href="./#try-eva">← Выйти из демо</a></div></aside><main><header><button class="hamb" aria-label="Меню" data-a="drawer">'+icon(10)+'</button><div class="role-label">'+(hr?'Кабинет работодателя':'Кабинет сотрудника')+'</div><div class="who">'+person(hr?state.company:current()?.form[0]||'Анна Смирнова')+'</div></header><div class="wrap"><div class="row"><span class="crumb">'+(hr?'Компания':'Личный кабинет')+' / '+e(state.company)+'</span>'+pill('Учебная среда')+'</div><h1>'+title+'</h1>'+
 (hr&&state.jobs.length>1&&['learn','sticker'].includes(page)?sel('Вакансия','index',state.jobs.map(x=>x.title),state.index):'')+
 screen(j,current())+'<p class="foot muted">Используйте вымышленные данные. '+(persist?'Прогресс сохраняется до закрытия вкладки.':'Прогресс не сохраняется при обновлении.')+' Видео доступно до обновления страницы. Внешних отправок нет.</p></div></main>';
 if(page==='sticker')renderSticker(j);
}
function jobInfo(j,preview=false){
 if(j.publicToken)return card('',pill('Объявление')+'<h2>'+e(j.title)+'</h2>'+p([j.city,j.salary,j.hours].filter(Boolean).join(' / '))+p(j.caption),'banner')+
   card('Учебный отбор',p('Можно пройти демо с вымышленными данными. Оно не отправит отклик работодателю.')+go(route(),j.app?'Продолжить демо':'Начать демо','lime'));
 return card('',pill(state.company)+'<h2>'+e(j.title)+'</h2>'+p(j.salary)+(j.caption?p(j.caption):'')+'<strong>'+e([j.city,j.address,j.hours].filter(Boolean).join(' / '))+'</strong>'+act(preview?btn('applyConfig','Сохранить настройки','lime'):go(route(),current()?'Продолжить отбор':'Откликнуться ↗','lime'),preview?'':'<a class="btn white" href="video-demo.html" target="_blank" rel="noopener">Попробовать звонок с Евой ↗</a>'),'banner')+
 '<div class="pair">'+card('О работе',['Обязанности','Требования','Условия','Опыт работы'].map((n,i)=>'<strong>'+n+'</strong>'+p([j.tasks,j.needs,j.terms,j.experience][i])).join(''))+card('Как проходит отбор',item('Анкета',pill(j.form.filter(Boolean).length+' полей'))+item(formats[j.format],pill(j.format===4?'Пропущено':j.interview.length+' вопросов'))+item('Тестирование',pill(tasks(j).length+' заданий'))+item('Симуляция',pill(j.simulation?'3 ситуации':'Нет'))+hint('Учебный отбор. Проверяются ответы на задания.'))+'</div>'
}
function editView(j){
 let body='';
 if(tab===0)body='<div class="fields">'+['Должность','Город','Адрес или удалённо','Зарплата','График','Опыт'].map((t,i)=>{const k=['title','city','address','salary','hours','experience'][i];return field(t,'ed.'+k,j[k])}).join('')+'</div>'+['Обязанности','Требования','Условия'].map((t,i)=>{const k=['tasks','needs','terms'][i];return field(t,'ed.'+k,j[k],true)}).join('');
 if(tab===1)body=portraitView(j);
 if(tab===2)body=hint('Имя обязательно. Для связи оставьте хотя бы один обязательный контакт.')+fields.map((t,i)=>i?sel(t,'ed.form.'+i,['Не спрашивать','По желанию','Обязательно'],j.form[i]):item(t,pill('Обязательно'))).join('')+field('Текст своего вопроса','ed.own',j.own);
 if(tab===3)body=(j.follow?field('Для встречи с руководителем','ed.follow',j.follow,true):'')+sel('Формат','ed.format',formats,j.format)+hint('Для комбинированного сценария вопросы делятся между чатом и видео. В демо ответы оценивает руководитель.')+j.interview.map((q,i)=>'<div class="item">'+field('Вопрос '+(i+1),'ed.interview.'+i,q,true)+btn('delQ:'+i,'Удалить','white')+'</div>').join('')+act(btn('addQ','+ Свой вопрос'));
 if(tab===4)body=act(btn('assignSales','Прикрепить тест по продажам','lime'),btn('removeTests','Убрать тесты','white'))+hint('Отметьте темы, которые нужно прикрепить к этой вакансии, затем сохраните настройки. С открытыми откликами создаётся новая версия вакансии.')+(j.gamePlan?'<details><summary>Редактировать деловую игру</summary>'+j.gamePlan.map(([q,o,c,h],i)=>field('Ситуация '+(i+1),'ed.gamePlan.'+i+'.0',q,true)+o.map((v,k)=>field('Ответ '+(k+1),'ed.gamePlan.'+i+'.1.'+k,v)).join('')+sel('Правильный ответ','ed.gamePlan.'+i+'.2',o,c)+field('Разбор','ed.gamePlan.'+i+'.3',h,true)).join('')+'</details>':'')+check('Добавить деловую игру','ed.simulation',j.simulation)+check('Разрешить повторное тестирование','ed.repeat',j.repeat)+hint('Снимите отметку у раздела, чтобы исключить его из отбора. Можно изменить задания и ключи ответов.')+skills.map((n,k)=>'<div class="item">'+check(n,'ed.enabled.'+k,j.enabled[k])+'<details><summary>Задания и ответы ('+j.quiz.filter(x=>x[0]===k).length+')</summary>'+j.quiz.map(([g,q,o,c,h],i)=>g===k?'<div class="item">'+field('Задание','ed.quiz.'+i+'.1',q,true)+(typeof o==='string'?field('Правильный ответ, '+o,'ed.quiz.'+i+'.3',c):o.map((v,l)=>field('Вариант '+(l+1),'ed.quiz.'+i+'.2.'+l,v)).join('')+sel('Правильный вариант','ed.quiz.'+i+'.3',o,c))+field('Пояснение','ed.quiz.'+i+'.4',h)+btn('delTask:'+i,'Удалить','white')+'</div>':'').join('')+act(btn('addTask:'+k,'+ Задание'))+'</details></div>').join('');
 if(tab===5)body=hint('Оценка каждого навыка равна доле верных ответов. Веса включённых навыков нормируются автоматически. Порог помогает разобрать результат без автоотказа.')+[...skills,'Порог в процентах'].map((n,i)=>'<label>'+row(n,'<output>'+(i===5?j.cut:j.weights[i])+'</output>')+'<input type="range" min="'+(i===5?0:1)+'" max="100" data-k="ed.'+(i===5?'cut':'weights.'+i)+'" value="'+(i===5?j.cut:j.weights[i])+'"></label>').join('');
 return '<div class="tabs">'+panes.map((t,i)=>'<button class="tab '+(i===tab?'active':'')+'" data-a="tab:'+i+'">'+t+'</button>').join('')+'</div>'+(tab===6?jobInfo(j,true):card(tab===1?'Портрет идеального сотрудника':panes[tab],body))+
 act(btn('cancel','Отмена','white'),tab?btn('tab:'+(tab-1),'Назад','white'):'',tab<6?btn('tab:'+(tab+1),'Далее →'):'',btn('applyConfig','Сохранить','lime'))+hint('Новая версия действует для новых откликов. При наличии отклика сохранится отдельная копия вакансии. Черновик настроек действует до переключения раздела.')
}
function formView(j,a){
 const f=j.draft||a?.form||[];
 return card(j.title,hint('Демо в одной вкладке. Заполните вымышленными данными или используйте пример.')+(!a?btn('fill','Заполнить примером'):'')+j.form.map((v,i)=>v?field((i===8?j.own:fields[i])+(v===2?' *':''),'form.'+i,f[i],i===8):'').join('')+(!a?check('Показать учебную анкету, ответы и результаты в роли работодателя','agree',j.agree):'')+act(btn('send',a?'Обновить анкету':'Отправить отклик','lime')))
}
function next(a){const k=route(a);return act(go(k,({form:'Заполнить анкету',talk:'К интервью',tests:'Пройти тесты',case:'К деловой игре',report:'Открыть отчёт'})[k]+' →','lime'))}
function interviewView(j,a){
 if(j.format===4)return card('Без интервью',next(a));
 if(a.finished.video||(a.finished.chat&&j.format!==3))return card('Интервью пройдено',next(a)+transcript(j,a));
 if(!a.channel)return card('Как пройдёт интервью',eva+p('Вас ждёт '+j.interview.length+' вопросов. Ответы видны работодателю в этой вкладке. Видеозапись запускается вручную и исчезнет при обновлении страницы.')+act(...(j.format===0?[0,1]:[j.format===2?1:0]).map(i=>btn('channel:'+i,i?'По видео':j.format===3?'Начать с чата':'В чате',i?'':'lime'))));
 const i=a.at,v=a.channel==='video';
 return card('Вопрос '+(i+1)+' из '+j.interview.length,bars((i+1)*100/j.interview.length)+
 (v?'<div class="videos"><img src="images/eva.webp" alt="Ева"><video muted playsinline autoplay id="live"></video></div>':eva)+
 '<div class="ask">'+e(j.interview[i])+'</div>'+act(btn('listen','Прослушать','white'),j.format===0&&!i?btn('channel:'+(v?0:1),'Сменить формат','white'):'')+
 (v?hint('Видео не отправляется на сервер. После обновления страницы потребуется повтор записи для просмотра.')+act(btn('camera','Включить камеру'),btn('record','Начать запись','lime'))+'<p id="cameraState" role="status">'+(clips[state.index+'-'+i]?'Ответ записан':'')+'</p>':field('Ваш ответ','answers.'+i,a.answers[i],true))+
 act(btn('answer',i+1===j.interview.length?'Завершить интервью':'Сохранить ответ →','lime')))
}
function transcript(j,a){
 return j.interview.map((q,i)=>a.answers[i]?'<details><summary>'+(i+1)+'. '+e(q)+'</summary>'+p(a.answers[i])+(state.hr?sel('Разбор ответа','review.'+i,['Не проверено','Есть конкретный пример','Уточнить на встрече','Недостаточно данных'],a.review?.[i]||0):'')+(clips[state.index+'-'+i]?'<video controls playsinline src="'+clips[state.index+'-'+i]+'"></video>':'')+'</details>':'').join('')
}
function testView(j,a){
 const list=tasks(j);
 if(!list.length)return card('Тест не назначен',next(a));
 if(a.result)return card('Результат теста',result(a.result,j)+next(a)+(j.repeat?act(btn('retry','Пройти заново','white')):''));
 const [k,q,o]=list[idx],v=a.test[idx],count=list.filter((_,i)=>String(a.test[i]??'').trim()).length;
 return card('',row(pill(skills[k]),'<strong>Заполнено '+count+' из '+list.length+'</strong>')+bars(count/list.length*100)+'<div class="rail">'+list.map((_,i)=>'<button class="step '+(i===idx?'active ':'')+(String(a.test[i]??'').trim()?'ok':'')+'" data-a="idx:'+i+'">'+(i+1)+'</button>').join('')+'</div><h2>'+e(q)+'</h2>'+(typeof o==='string'?field('Ответ, '+o,'test.'+idx,v):choices(o,v,'test.'+idx))+act(idx?btn('idx:'+(idx-1),'Назад','white'):'',idx<list.length-1?btn('idx:'+(idx+1),'Далее →','lime'):btn('submitTest','Завершить тест','lime')))
}
function result(r,j){
 let groups=r.groups.slice().sort((x,y)=>x.hits/x.n-y.hits/y.n);
 return '<div class="big">'+r.score+'%</div>'+pill((r.score>=j.cut?'Порог достигнут':'Ниже порога')+' / '+j.cut+'%',r.score>=j.cut?'ok':'warn')+hint('Верно '+r.rows.filter(x=>x.ok).length+' из '+r.rows.length+'. Балл учитывает веса навыков. Интервью и деловая игра разбираются отдельно.')+r.groups.map(g=>row('<strong>'+g.name+'</strong>',g.hits+' из '+g.n+' / вес '+g.w)+bars(g.hits/g.n*100)).join('')+
 '<div class="note">'+(groups[0].hits===groups[0].n?'Все задания выполнены верно. На встрече стоит проверить применение знаний на примере реальной сделки.':'Начните разбор с темы «'+groups[0].name+'». '+e(r.rows.find(x=>!x.ok&&x.k===groups[0].k).h))+'</div>'+feedback(r)+'<h3>Разбор по заданиям</h3>'+r.rows.map((x,i)=>'<details><summary>'+pill(x.ok?'Верно':'Ошибка',x.ok?'ok':'warn')+' '+(i+1)+'. '+e(x.q)+'</summary>'+p('Выбранный ответ — '+x.answer+'\nПравильный ответ — '+x.right+'\n'+x.h)+'</details>').join('')
}
function play(j,a){
 const scenes=j.gamePlan||globalScenes;
 if(!j.simulation)return card('Игра не назначена',next(a));
 if(a.game)return card('Переговоры завершены',gameReport(a)+next(a));
 const i=a.moves.length,[q,o]=scenes[i];
 return card('Продайте сервис владельцу магазина',pill('Ситуация '+(i+1)+' из 3')+'<div class="ask">'+e((i&&a.moves[i-1]!==scenes[i-1][2]?'Такой ответ меня пока не убедил. ':'')+q)+'</div>'+o.map((x,k)=>'<button class="pick" style="text-align:left;width:100%;margin-top:10px" data-a="move:'+k+'">'+e(x)+'</button>').join(''))
}
function gameReport(a){return (a.config?.gamePlan||cfg().gamePlan||scenes).map(([q,o,c,h],i)=>'<div class="item">'+pill(a.moves[i]===c?'Верно':'Обсудить',a.moves[i]===c?'ok':'warn')+p(q)+'<strong>'+e(o[a.moves[i]])+'</strong>'+hint(h)+'</div>').join('')}
function feedback(r){
 const advice=[
 ['Разобрать квалификацию нового клиента','Как вы проверите, кто согласует покупку и по каким критериям?'],
 ['Потренировать переговоры о цене и скидках','Какие различия в предложениях вы выясните до обсуждения скидки?'],
 ['Повторить расчёт маржи и вознаграждения','Объясните на примере, чем маржа отличается от наценки.'],
 ['Разобрать воронку и правила ведения CRM','Как вы найдёте этап с самыми большими потерями?'],
 ['Повторить стандарты сервиса','Как будете вести клиента, если решение проблемы задерживается?']];
 const missed=r.groups.filter(g=>g.n>g.hits).sort((a,b)=>b.w*(1-b.hits/b.n)-a.w*(1-a.hits/a.n));
 const best=r.groups.filter(g=>g.hits===g.n);
 return (best.length?item('Без ошибок в этом тесте',e(best.map(g=>g.name).join(', '))):'')+
 missed.map(g=>'<div class="item"><strong>'+advice[g.k][0]+'</strong>'+p(advice[g.k][1])+'</div>').join('')
}
function reportView(j,a){
 const ready=route(a)==='report';
 return card('',pill(stage(a))+'<h2>'+e(a.form[0])+'</h2>'+p(j.title)+act(btn('print','Печать / PDF','white'),state.hr?go('inbox','К откликам','white'):ready?go('status','Мой отбор','white'):go(route(a),'Продолжить','lime')),'banner')+
 (state.hr?card('Решение работодателя','<p style="white-space:pre-line">'+e(j.portrait)+'</p>'+(j.follow?p(j.follow):'')+(j.teach?hint('Обучение после найма — '+j.teach):'')+sel('Этап отбора','status',modes.slice(1),a.status-1)+field('Заметки для встречи','notes',a.notes,true)+field('Дата и время встречи','date',a.date)+act(btn('decision','Сохранить решение','lime'))+hint('Статус виден сотруднику. Заметки скрыты в его интерфейсе. Отправки писем нет.')):'')+
 card('Анкета',j.form.map((v,i)=>v?item(i===8?j.own:fields[i],e(a.form[i]||'—')):'').join(''))+
 card('Интервью',transcript(j,a)||hint('Ответов пока нет'))+
 card('Тестирование',a.result?result(a.result,j):hint('Результатов пока нет'))+
 (a.game?card('Деловая игра',gameReport(a)):'')
}
const periods=['Раз в неделю','Раз в две недели','Раз в месяц','Раз в квартал'];
const certs=[['Клиент просит 9% скидки.',['Согласовать с руководителем','Сразу предоставить'],0],['После звонка в CRM нужно сохранить',['Только сумму','Задачу, дату и ответственного'],1],['Для презентации используем',['Данные другого магазина','Учебную базу'],1]];
function teamPage(j,a){
 if(state.hr){
 if(page==='learn')return trainingSettings();
 if(page==='pulse')return card('Настройка опросов',sel('Как часто спрашивать о нагрузке','cadence',periods,state.cadence??1)+hint('Расписание демонстрационное. Личные ответы не записываются.')+btn('saveTeam','Сохранить','lime'))+card('Пример сводки за месяц',pill('Вымышленные данные')+p('12 ответов')+['Поддержка коллег','Ясность задач','Комфортная нагрузка'].map((t,i)=>item(t,[92,75,58][i]+'%')+bars([92,75,58][i])).join(''));
 return card('Адаптация сотрудников',state.jobs.map((x,i)=>x.app?.status===6?item(x.app.form[0],x.app.lessons.filter(Boolean).length+' из 3 уроков / аттестация '+(x.app.score??'—')+check('Назначить план первой недели','trainingPerson.'+i,x.app.training??x.training!==false)+act(btn('train:'+i,'Назначить аттестацию'))):'').join('')||p('Выберите «В команде» в карточке кандидата после подтверждения найма.'))
 }
 if(a?.status!==6)return card('После трудоустройства',p('Здесь откроются материалы, аттестация и добровольный опрос после подтверждения приглашения.')+go('status','Мой отклик'));
 if(page==='learn'&&!(a.training??j.training!==false))return card('Обучение пока не назначено',go('status','Мой отбор'));
 if(page==='learn')return card('План первой недели',bars(a.lessons.filter(Boolean).length/3*100)+state.materials.map((x,i)=>'<div class="item"><h3>День '+[1,3,7][i]+'</h3>'+p(x)+check('Урок пройден','lesson.'+i,a.lessons[i])+'</div>').join('')+act(go('exam','К аттестации','lime')));
 if(page==='exam')return card('Аттестация по стандартам',pill(periods[state.periodIndex??2])+certs.map(([q,o],i)=>'<div class="item"><strong>'+q+'</strong>'+choices(o,a.exam[i],'exam.'+i)+'</div>').join('')+act(btn('cert','Проверить','lime'))+(a.score?p('Верно '+a.score):''));
 return card('Как прошла неделя?',pill(periods[state.cadence??1])+hint('Опрос добровольный. Ответы не сохраняются и не влияют на аттестацию.')+choices(['Всё хорошо','Бывало сложно','Очень тяжело'],null,'mood')+'<div id="follow"></div>'+act(btn('finishPulse','Завершить'),go('learn','Пропустить','white')))
}
function screen(j,a){
 if(['team','learn','exam','pulse'].includes(page))return teamPage(j,a);
 if(state.hr){
 switch(page){
 case 'vacancy':return act(go('jobs','← Все вакансии','white'))+vacancyWorkspace(j);
 case 'sticker':return act(go('vacancy','← К вакансии','white'))+stickerSettings(j);
 case 'edit':return editView(editor);
 case 'jobs':return act(btn('new','+ Создать вакансию','lime'))+
   state.jobs.filter(job=>!job.publicToken).map(x=>{const i=state.jobs.indexOf(x);return card('',row('<h2>'+e(x.title)+'</h2>',pill(stage(x.app)))+p([x.salary,x.city,x.hours].filter(Boolean).join(' / '))+act(btn('vacancy:'+i,'Открыть вакансию'),btn('copy:'+i,'Дублировать','white')))}).join('');
 case 'inbox':return card('Отклики на вакансии',state.jobs.map((x,i)=>!x.app?'':'<div class="item">'+row(person(x.app.form[0]),pill(stage(x.app)))+p(x.title)+btn('review:'+i,'Открыть отклик ↗')+'</div>').join('')||p('В этой вкладке пока нет откликов.'));
 case 'tests':return card('Банк заданий',skills.map((n,k)=>item(n,pill(j.enabled[k]?j.quiz.filter(x=>x[0]===k).length+' заданий':'Выключено'))).join('')+act(btn('edit:4','Изменить тесты','lime'),btn('edit:5','Веса и порог')))+(a?.result?card('Результат',result(a.result,j)):'');
 case 'talk':return card('Видеозвонок с Евой',p('Попробуйте короткое интервью с говорящим аватаром.')+'<a class="btn lime" href="./video-demo.html" target="_blank" rel="noopener">Открыть тестовый звонок ↗</a>')+card('Сценарий',pill(formats[j.format])+j.interview.map((x,i)=>item((i+1)+'. '+x)).join('')+act(btn('edit:3','Настроить','lime')))+(a?card('Ответы',transcript(j,a)):'');
 case 'company':return card('Профиль работодателя',sel('Тип работодателя','type',['Компания','ИП','Физическое лицо'],state.type)+field('Название или имя','company',state.company)+act(btn('saveTeam','Сохранить','lime'))+hint('Учебный профиль без регистрации и внешней публикации.'));
 case 'report':return a?reportView(j,a):card('Нет отклика',go('inbox','К откликам'))
 }
 }
 if(page==='job')return jobInfo(j);
 if(page==='form')return formView(j,a);
 if(!a)return card('Начните с анкеты',p(j.title)+next(a));
 if(page==='status')return card(j.title,pill(stage(a))+p(modes[a.status])+(a.status===2?p(a.date):'')+(a.status===5?btn('join','Принять приглашение','lime'):a.status===6?go('learn','Начать обучение'):route(a)==='report'?go('report','Мой результат','lime'):next(a)));
 if(page==='report')return reportView(j,a);
 if(page==='talk')return interviewView(j,a);
 if(page==='tests'&&route()==='talk'||page==='case'&&['talk','tests'].includes(route()))return card('Сначала завершите предыдущий этап',next(a));
 if(page==='tests')return testView(j,a);
 return play(j,a)
}
let decision={};
function resetDecision(){const a=current();decision={notes:a?.notes||'',date:a?.date||'',status:a?.status||1}}
app.addEventListener('input',ev=>{
 const el=ev.target;if(!el.dataset.k)return;
 const [k,i,l,m]=el.dataset.k.split('.'),v=el.type==='checkbox'?el.checked:el.tagName==='SELECT'||el.type==='range'||el.type==='radio'?+el.value:el.value;
 const j=get(),a=current();
 if(k==='index'){state.index=v;save();resetDecision();return nav(page)}
 if(k==='ed'){
 let ref=editor;const path=[i,l,m,...el.dataset.k.split('.').slice(4)].filter(x=>x!==undefined);
 while(path.length>1)ref=ref[path.shift()];
 ref[path[0]]=v;
 if(editor.profile&&['experience','profile'].includes(i)){editor.profile.edited=true;const box=document.querySelector('#proposal');if(box)box.innerHTML=''}
 if(el.type==='range')el.parentNode.querySelector('output').textContent=v;
 return
 }
 if(k==='form'){j.draft??=[...(a?.form||[])];j.draft[i]=v}
 if(k==='agree')j.agree=v;
 if(k==='answers'||k==='test'||k==='exam')a[k][i]=v;
 if(k==='review'){a.review??=[];a.review[i]=v}
 if(k==='lesson')a.lessons[i]=v;
 if(k==='notes'||k==='date'||k==='status')decision[k]=k==='status'?v+1:v;
 if(k==='company'||k==='type'||k==='cadence')state[k]=v;
 if(k==='period')state.periodIndex=v;
 if(k==='training')state.jobs[i].training=v;
 if(k==='trainingPerson')state.jobs[i].app.training=v;
 if(k==='stickerText'){j.stickerText=v;renderSticker(j)}
 if(k==='material'){state.materials[i]=v;state.jobs.forEach(x=>{if(x.app)x.app.lessons[i]=false})}
 if(k==='mood'){document.querySelector('#follow').innerHTML=p(v?'Что стоит улучшить?':'Что помогло?')+choices(['Нагрузка','Поддержка','График','Обучение'],null,'reason');return}
 if(k!=='reason')save()
});
function begin(j,t=0){editor=structuredClone(j);delete editor.app;delete editor.draft;delete editor.agree;nav('edit');tab=t;render()}
function config(){
 const j=editor;
 if(j.profile)j.portrait=describe(j);
 if(!j.title.trim()||!j.salary.trim()||!j.tasks.trim())return notify('Укажите должность, зарплату и обязанности');
 if(!j.form.slice(1,3).includes(2)||j.form[8]&&!j.own.trim())return notify('Проверьте обязательный контакт и собственный вопрос');
 if(j.format!==4&&(!j.interview.length||j.interview.some(q=>!q.trim())||j.format===3&&j.interview.length<2))return notify('Проверьте вопросы интервью. Для двух форматов нужно минимум два вопроса');
 for(const [,q,o,c] of j.quiz)if(!q.trim()||(typeof o==='string'?String(c).trim()===''||!Number.isFinite(+c):o.some(x=>!x.trim())||new Set(o).size!==o.length))return notify('Проверьте задания, числа и варианты ответов');
 if(j.newJob||current()||get().draft){
 if(!j.newJob)j.title+=' (новая версия)';
 delete j.newJob;state.index=state.jobs.push(j)-1
 }else state.jobs[state.index]=j;
 editor=null;resetDecision();save();nav('vacancy');notify('Вакансия сохранена')
}
function send(){
 const j=get(),f=j.draft||current()?.form||[];
 if(j.form.some((x,i)=>x===2&&!f[i]?.trim()))return notify('Заполните все обязательные поля');
 if(j.form[1]&&f[1]&&f[1].replace(/\D/g,'').length<7)return notify('Проверьте номер телефона');
 if(j.form[2]&&f[2]&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f[2]))return notify('Проверьте адрес почты');
 if(!j.agree)return notify('Подтвердите показ учебных данных');
 if(!j.app)j.app={created:new Date().toLocaleString('ru-RU'),status:1,answers:[],at:0,finished:{},test:[],moves:[],lessons:[],exam:[]};
 if(!j.app.channel&&j.format===0&&['#chat','#video'].includes(location.hash))j.app.channel=location.hash.slice(1);
 j.app.form=f.map((x,i)=>j.form[i]?x:'');delete j.draft;
 save();resetDecision();nav(route());notify('Анкета в откликах работодателя')
}
async function camera(){
 if(pending||media)return;
 const id=++token;pending=true;
 try{
 if(!window.MediaRecorder)throw Error();
 const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true});
 if(id!==token){s.getTracks().forEach(t=>t.stop());return}
 media=s;document.querySelector('#live').srcObject=media;notify('Камера готова')
 }catch{if(token===id)notify('Нет доступа к камере или микрофону. Проверьте разрешения браузера.')}finally{if(id===token)pending=false}
}
function record(el){
 if(!media)return notify('Сначала включите камеру');
 if(rec?.state==='recording'){rec.stop();return}
 if(rec)return;
 const id=token,at=current().at,key=state.index+'-'+at,parts=[];
 try{
 window.speechSynthesis?.cancel();
 const r=rec=new MediaRecorder(media);
 r.ondataavailable=ev=>{if(ev.data.size)parts.push(ev.data)};
 r.onstop=()=>{
 if(token!==id)return;
 rec=null;el.textContent='Записать заново';
 if(!parts.length)return notify('Нет записи. Попробуйте ещё раз');
 if(clips[key])URL.revokeObjectURL(clips[key]);
 clips[key]=URL.createObjectURL(new Blob(parts,{type:r.mimeType||parts[0].type}));
 document.querySelector('#cameraState').textContent='Ответ записан'
 };
 r.start();el.textContent='Остановить запись';document.querySelector('#cameraState').textContent='Идёт запись до 2 минут';
 setTimeout(()=>{if(r.state==='recording')r.stop()},120000)
 }catch{rec=null;notify('Запись недоступна на этом устройстве')}
}
app.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-a]');if(!el)return;
 const [op,n]=el.dataset.a.split(':'),i=+n;
 const j=get(),a=current();
 if(page==='edit'&&['go','cancel'].includes(op)&&!confirm('Выйти из редактора без сохранения изменений?'))return;
 if(page==='edit'&&tab===1&&/^(exp|star[1-5]|tag[0-2]|dropSkill|newSkill|newRisk|dictate|buildProfile|useProfile)$/.test(op))return profileAction(op,i);
 if(op==='drawer')return app.classList.toggle('open');
 if(op==='go'){resetDecision();return nav(n)}
 if(op==='reset'){if(confirm('Удалить учебные данные этой вкладки?')){stop();sessionStorage.removeItem(key);location.reload()}return}
 if(op==='vacancy'||op==='review'){state.index=i;save();resetDecision();return nav(op==='review'?'report':'vacancy')}
 if(op==='copyVacancy'){
   try{navigator.clipboard.writeText(stickerLink(j)).then(()=>notify('Ссылка скопирована')).catch(()=>notify('Браузер заблокировал копирование'))}
   catch(error){notify(error.message)}
   return
 }
 if(op==='printSticker'){
   if(!renderSticker(j))return;
   document.body.classList.add('printing-sticker');
   try{window.print()}finally{document.body.classList.remove('printing-sticker')}
   return
 }
 if(op==='edit')return begin(j,i||0);
 if(op==='new')return begin({...jobTemplate(),newJob:true,training:false,title:''});
 if(op==='copy')return begin({...state.jobs[i],newJob:true,title:state.jobs[i].title+' (копия)'});
 if(op==='cancel')return nav('jobs');
 if(op==='applyConfig')return config();
 if(op==='tab'){tab=i;window.scrollTo(0,0)}
 if(op==='addQ')editor.interview.push('');
 if(op==='delQ')editor.interview.splice(i,1);
 if(op==='assignSales'){if(!editor.quiz.length)editor.quiz=structuredClone(questions);editor.enabled.fill(true)}
 if(op==='removeTests')editor.enabled.fill(false);
 if(op==='delTask')editor.quiz.splice(i,1);
 if(op==='addTask')editor.quiz.push([i,'',['','',''],0,'']);
 if(op==='fill')j.draft=[...sample];
 if(op==='send')return send();
 if(op==='channel'){stop();a.channel=i?'video':'chat'}
 if(op==='camera')return camera();
 if(op==='record')return record(el);
 if(op==='listen'){
 if(!window.speechSynthesis||rec)return notify('Озвучивание сейчас недоступно');
 const u=new SpeechSynthesisUtterance(j.interview[a.at]);u.lang='ru-RU';speechSynthesis.cancel();speechSynthesis.speak(u);return}
 if(op==='answer'){
 if(a.channel==='video'){
 if(rec||!clips[state.index+'-'+a.at])return notify('Запишите ответ и остановите запись');
 a.answers[a.at]='Видеоответ '+(a.at+1)
 }else if(!a.answers[a.at]?.trim())return notify('Введите ответ');
 stop();a.at++;
 if(a.at===j.interview.length){a.finished[a.channel]=true;save();return nav(route())}
 if(j.format===3&&a.at===Math.ceil(j.interview.length/2)){a.finished.chat=true;a.channel='video'}
 }
 if(op==='idx')idx=i;
 if(op==='submitTest'){
 const qs=tasks(j),miss=qs.findIndex(([, ,o],k)=>!String(a.test[k]??'').trim()||typeof o==='string'&&!Number.isFinite(Number(String(a.test[k]).replace(/\s/g,'').replace(',','.'))));
 if(miss>=0){idx=miss;render();return notify('Заполните задание '+(miss+1))}
 a.result=grade(qs,a.test,j.weights);save();return nav('tests')
 }
 if(op==='retry'&&j.repeat){if(!confirm('Начать тест заново? Текущий результат будет заменён.'))return;a.test=[];delete a.result;idx=0}
 if(op==='move'){a.moves.push(i);if(a.moves.length===3){a.game=true;save();return nav('report')}}
 if(op==='print'){const closed=app.querySelectorAll('details:not([open])');closed.forEach(t=>t.open=true);window.addEventListener('afterprint',()=>closed.forEach(t=>t.open=false),{once:true});return window.print()}
 if(op==='decision'){Object.assign(a,decision);notify('Решение сохранено')}
 if(op==='join'){a.status=6;save();return nav('learn')}
 if(op==='saveTeam')notify('Настройки сохранены');
 if(op==='train'){const x=state.jobs[i].app;x.exam=[];delete x.score;notify('Проверка назначена')}
 if(op==='cert'){if(certs.some((_,k)=>a.exam[k]==null))return notify('Ответьте на все вопросы');a.score=certs.filter((x,k)=>x[2]===a.exam[k]).length+' из 3'}
 if(op==='finishPulse'){nav('learn');return notify('Опрос завершён. Ответы не сохранены.')}
 save();render();
 if(op==='addTask'){
 const group=app.querySelectorAll('details')[i];group.open=true;group.querySelectorAll('textarea')[group.querySelectorAll('textarea').length-1].focus()
 }
 if(op==='addQ')app.querySelectorAll('textarea')[editor.interview.length-1].focus()
 if(['answer','idx','tab','move'].includes(op))window.scrollTo(0,0)
});
window.addEventListener('pagehide',stop);
const publicVacancy=syncPublicVacancy();
state.hr=!publicVacancy&&!['#employee','#video','#chat'].includes(location.hash);
if(state.hr&&get().publicToken)state.index=0;
resetDecision();nav(state.hr?'jobs':'job');
