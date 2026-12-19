'use strict';

const learningSchedule = ['В своём темпе','По дням от старта','По конкретным датам'];
let learningView = 'programs', selectedCourse = '', learningPerson = '', teamAdding = false;
let learningStep=0, learningReceipt='';
let personDraft = {name:'',position:''}, assignmentDraft = {course:'',target:'position',position:'',person:'',start:'',deadline:''};
const learningId = () => Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const blankLesson = () => ({id:learningId(),title:'',text:'',link:'',day:1,date:'',files:[]});
const normalizePosition = value => String(value||'').trim().toLocaleLowerCase('ru');

function learningData(){
 if(state.learning)return state.learning;
 const course={id:'starter',title:'Первые шаги в продажах',schedule:1,lessons:state.materials.map((text,i)=>({
   ...blankLesson(),id:'starter-'+i,title:['Знакомство с продуктом','Работа с CRM','Практика по стандартам'][i],text,day:[1,3,7][i]
 }))};
 const assignments=state.jobs.filter(j=>!j.publicToken&&j.training!==false).map(j=>({
   id:learningId(),course:course.id,target:'position',position:j.title,person:'',start:'',deadline:''
 }));
 return state.learning={courses:[course],staff:[],assignments,progress:{}};
}

function learningPeople(){
 const data=learningData();
 return [...data.staff,...state.jobs.flatMap((job,i)=>job.app?.status===6&&!job.publicToken?[{
   id:'hire-'+i,name:job.app.form[0],position:job.title,app:job.app
 }]:[])];
}

function learningAssigned(person){
 const data=learningData(),result=new Map();
 for(const assignment of data.assignments){
   const matches=assignment.target==='person'?assignment.person===person.id:
     normalizePosition(assignment.position)===normalizePosition(person.position);
   if(!matches)continue;
   const earlier=result.get(assignment.course);
   if(!earlier||assignment.target==='person'||earlier.target==='position')result.set(assignment.course,assignment);
 }
 return [...result.values()];
}

function learningCompletion(person,course){
 const progress=learningData().progress[person.id]?.[course.id]||{};
 return course.lessons.filter(lesson=>progress[lesson.id]).length;
}

function courseNamed(id){
 return learningData().courses.find(course=>course.id===id);
}

function learningSelect(title,key,list,value){
 return '<label>'+e(title)+'<select data-l="'+key+'">'+list.map(([id,label])=>
   '<option value="'+e(id)+'" '+(String(id)===String(value)?'selected':'')+'>'+e(label)+'</option>').join('')+'</select></label>';
}

function learningField(title,key,value='',type='text'){
 return '<label>'+e(title)+(type==='textarea'?'<textarea maxlength="5000" data-l="'+key+'">'+e(value)+'</textarea>':
   '<input type="'+type+'" '+(type==='number'?'min="1" max="365"':type==='text'?'maxlength="220"':'')+' data-l="'+key+'" value="'+e(value)+'">')+'</label>';
}

function assignmentSettings(course=null){
 const data=learningData(),d=assignmentDraft,people=learningPeople();
 const positions=[...new Set([...state.jobs.filter(j=>!j.publicToken).map(j=>j.title),...people.map(p=>p.position)].filter(Boolean))];
 const program=course?p(course.title):learningSelect('Программа','assign.course',[
   ['','Выберите программу'],...data.courses.filter(c=>!c.draft).map(c=>[c.id,c.title||'Без названия'])
 ],d.course);
 const form=card(course?'3. Назначение':'Назначить программу',program+
   learningSelect('Кому','assign.target',[['position','По должности'],['person','Конкретному сотруднику']],d.target)+
   (d.target==='position'
     ?'<label>Должность<input data-l="assign.position" maxlength="160" list="learning-positions" value="'+e(d.position)+'"><datalist id="learning-positions">'+positions.map(x=>'<option value="'+e(x)+'"></option>').join('')+'</datalist></label>'+hint('Программу увидят сотрудники с этой должностью, в том числе принятые через кабинет Евы.')
     :learningSelect('Сотрудник','assign.person',[['','Выберите сотрудника'],...people.map(x=>[x.id,x.name+' / '+x.position])],d.person)+
       (people.length?'':hint('Сначала добавьте сотрудника в разделе «Команда».')))+
   '<div class="fields">'+learningField('Начало','assign.start',d.start,'date')+learningField('Срок завершения','assign.deadline',d.deadline,'date')+'</div>'+
   act(btn('learningAssignSave','Назначить программу','lime'),
     course?btn('learningTab:0','Сохранить без назначения','white'):''));
 if(course)return form;
 return form+
   card('Назначено',data.assignments.map((a,i)=>'<div class="item"><strong>'+e(courseNamed(a.course)?.title||'Программа')+'</strong>'+
     p(a.target==='position'?'Должность — '+a.position:'Сотрудник — '+(people.find(p=>p.id===a.person)?.name||'Сотрудник'))+
     hint([a.start?'Начало '+learningDateText(a.start):'',a.deadline?'Срок '+learningDateText(a.deadline):''].filter(Boolean).join(' / '))+
     btn('learningUnassign:'+i,'Снять назначение','white')+'</div>').join('')||p('Пока нет назначений.'));
}

function employerLearning(){
 const data=learningData();
 const course=courseNamed(selectedCourse);
 const tabs='<div class="tabs">'+['Программы','Назначения','Прогресс'].map((name,i)=>btn('learningTab:'+i,name,learningView===['programs','assign','progress'][i]?'lime':'white')).join('')+'</div>';
 if(learningReceipt)return card('Программа назначена',p(learningReceipt)+act(btn('learningTab:2','Открыть прогресс','lime'),btn('learningTab:0','К программам','white')));
 if(course)return courseEditor(course);
 if(learningView==='assign')return tabs+assignmentSettings();
 if(learningView==='progress'){
   const rows=learningPeople().flatMap(person=>learningAssigned(person).map(a=>{
     const c=courseNamed(a.course);if(!c)return '';
     const done=learningCompletion(person,c);
     const overdue=a.deadline&&a.deadline<learningToday()&&done<c.lessons.length;
     return '<div class="item">'+row('<strong>'+e(person.name)+'</strong>',pill(done+' из '+c.lessons.length+' уроков'))+p(c.title)+
       (a.deadline?pill((overdue?'Просрочено · ':'Срок до ')+learningDateText(a.deadline),overdue?'warn':''):'')+'</div>';
   }));
   return tabs+card('Прогресс сотрудников',rows.join('')||p('Здесь появится прогресс назначенных программ.'));
 }
 return tabs+act(btn('learningNew','+ Создать программу','lime'))+
   data.courses.map((c,i)=>card(c.title||'Новая программа',p((c.draft?'Черновик · ':'')+learningSchedule[c.schedule]+' · Уроков: '+c.lessons.length)+
     act(btn('learningEdit:'+i,c.draft?'Продолжить настройку':'Открыть программу',c.draft?'lime':'white'),c.draft?'':btn('learningAssign:'+i,'Назначить','lime')))).join('');
}

function courseEditor(course){
 const trail='<div class="learning-steps" aria-label="Шаги настройки">'+['Цель и график','Уроки и материалы','Назначение'].map((name,i)=>
   '<span'+(i===learningStep?' aria-current="step"':'')+'>'+(i+1)+'. '+name+'</span>').join('')+'</div>';
 const back=act(btn('learningTab:0','← Все программы','white'));
 if(learningStep===0)return back+trail+card('1. Цель и график',
   learningField('Название программы','course.title',course.title)+
   learningField('Что сотрудник должен уметь после обучения','course.goal',course.goal??'','textarea')+
   learningSelect('График','course.schedule',learningSchedule.map((x,i)=>[i,x]),course.schedule)+
   hint(course.schedule===1?'День 1 — день начала назначения.':course.schedule===2?'На следующем шаге укажите даты открытия уроков.':'Все уроки открываются в день начала назначения.')+
   act(btn('learningStep:1','Далее — уроки','lime')));
 if(learningStep===2)return back+trail+assignmentSettings(course)+act(btn('learningStep:1','← К урокам','white'));
 return back+trail+card('2. Уроки и материалы',p(course.title)+
   '<div class="learning-assist"><strong>Помощь Евы</strong>'+hint('Заполню пустой урок черновиком по названию и цели программы. Готовые уроки останутся в списке.')+
   btn('learningDraft','Подготовить черновик урока','white')+'</div>')+
   course.lessons.map((lesson,i)=>card(lesson.title||'Новый урок',
     learningField('Название урока','lesson.title.'+i,lesson.title)+
     (course.schedule===1?learningField('На какой день открыть','lesson.day.'+i,lesson.day,'number'):course.schedule===2?learningField('Дата открытия','lesson.date.'+i,lesson.date,'date'):'')+
     learningField('Инструкция','lesson.text.'+i,lesson.text,'textarea')+btn('learningPolish:'+i,'Структурировать инструкцию','white')+
     learningField('Ссылка на видео или материал (HTTPS)','lesson.link.'+i,lesson.link,'url')+
     '<label>Добавить файлы<input type="file" data-learning-files="'+i+'" multiple accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.pdf,.txt,.csv,.png,.jpg,.jpeg,.webp,.mp4,.zip"></label>'+
     (lesson.files.length?'<ul>'+lesson.files.map((file,k)=>'<li>'+e(file.name)+' '+btn('learningFile:'+i+'-'+k,'Скачать','white')+' '+btn('learningDetach:'+i+'-'+k,'Убрать','white')+'</li>').join('')+'</ul>':'')+
     act(i?btn('learningUp:'+i,'Поднять урок','white'):'',btn('learningDeleteLesson:'+i,'Удалить урок','white')))).join('')+
   act(btn('learningNewLesson','+ Добавить урок','white'),btn('learningStep:0','← Назад','white'),btn('learningStep:2','Далее — назначение','lime'))+
   hint('Файлы хранятся в этом браузере. Для доступа сотрудников с другого устройства понадобится сервер.');
}

function learningTeam(){
 const people=learningPeople();
 return (teamAdding?card('Добавить сотрудника',learningField('Имя и фамилия','person.name',personDraft.name)+
   learningField('Должность','person.position',personDraft.position)+act(btn('learningPersonSave','Добавить в команду','lime'),btn('learningPersonAdd','Отмена','white'))):
   '<div class="vacancy-toolbar">'+btn('learningPersonAdd','+ Добавить сотрудника','lime')+'</div>')+
   (people.length?people.map((person,i)=>card(person.name,p(person.position)+
     hint('Назначено программ: '+learningAssigned(person).length)+act(btn('learningAssignPerson:'+i,'Назначить обучение','lime')))).join(''):
     card('В команде пока никого нет',p('Добавьте действующего сотрудника или примите кандидата в команду через карточку отклика.')));
}

function learningToday(){
 const date=new Date();
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}

function learningDateText(date){
 return date.split('-').reverse().join('.');
}

function lessonAvailable(course,lesson,assignment){
 const start=assignment.start||assignment.created||learningToday();
 const today=learningToday();
 if(start>today)return start;
 if(course.schedule===2)return lesson.date>today?lesson.date:'';
 if(course.schedule===1){
   const [y,m,d]=start.split('-').map(Number);
   const opens=new Date(Date.UTC(y,m-1,d+Math.max(1,+lesson.day||1)-1)).toISOString().slice(0,10);
   return opens>today?opens:'';
 }
 return '';
}

function employeeLearning(){
 const data=learningData(),people=learningPeople();
 const own=current()?.status===6?'hire-'+state.index:'';
 const person=people.find(p=>p.id===(own||learningPerson));
 const chooser=own?'':people.length?learningSelect('Учебный профиль сотрудника','student',[
   ['','Выберите профиль'],...people.map(p=>[p.id,p.name+' / '+p.position])
 ],learningPerson)+hint('В демо можно открыть созданный профиль в этой вкладке.'):'';
 if(!person)return card('Моё обучение',chooser||p('Здесь появятся программы после назначения обучения сотруднику.'));
 const courses=learningAssigned(person).map(assignment=>{
   const course=courseNamed(assignment.course);if(!course)return '';
   const done=learningCompletion(person,course);
   return card(course.title,pill(done+' из '+course.lessons.length+' уроков')+
     (assignment.deadline?p('Завершить до '+learningDateText(assignment.deadline)):'')+
     course.lessons.map((lesson,i)=>{
       const opens=lessonAvailable(course,lesson,assignment);
       if(opens)return item(lesson.title||'Урок',pill('Откроется '+learningDateText(opens)));
       const viewed=data.progress[person.id]?.[course.id]?.[lesson.id];
       const external=safeLearningUrl(lesson.link);
       return '<details class="item"><summary>'+e(lesson.title||'Урок')+(viewed?' ✓':'')+'</summary>'+
         p(lesson.text)+(external?'<a class="btn white" href="'+e(external)+'" target="_blank" rel="noopener noreferrer">Открыть материал ↗</a>':'')+
         lesson.files.map((file,k)=>'<div>'+btn('learningStudentFile:'+course.id+'/'+i+'-'+k,'Скачать '+e(file.name),'white')+'</div>').join('')+
         act(btn('learningComplete:'+course.id+'/'+i,viewed?'Отменить отметку':'Отметить урок пройденным','lime'))+'</details>';
     }).join(''));
 }).join('');
 return (chooser?card(person.name,chooser):'')+(courses||card('Обучение пока не назначено',p('Назначенные программы появятся здесь.')))+(own?act(go('exam','К аттестации','white')):'');
}

function safeLearningUrl(raw){
 try{const url=new URL(raw);return url.protocol==='https:'?url.href:''}catch{return ''}
}

function learningInput(el) {
 const [group,field,index]=el.dataset.l.split('.');
 const value=el.value;
 if(group==='student'){learningPerson=value;render();return}
 if(group==='assign'){assignmentDraft[field]=value;if(field==='target')render();return}
 if(group==='person'){personDraft[field]=value;return}
 const course=courseNamed(selectedCourse);
 if(!state.hr||!course)return;
 if(group==='course'){course[field]=field==='schedule'?+value:value;if(field==='schedule')render()}
 if(group==='lesson'&&course.lessons[index])course.lessons[index][field]=value;
 save();
}

function validCourse(course){
 if(!course.title.trim()||!course.lessons.length||course.lessons.some(l=>!l.title.trim()))return 'Заполните название программы и названия уроков';
 if(course.schedule===1&&course.lessons.some(l=>!Number.isInteger(+l.day)||l.day<1||l.day>365))return 'Укажите дни открытия от 1 до 365';
 if(course.schedule===2&&course.lessons.some(l=>!l.date))return 'Укажите дату открытия каждого урока';
 if(course.lessons.some(l=>l.link&&!safeLearningUrl(l.link)))return 'Для ссылки на материал укажите полный адрес HTTPS';
 return '';
}

function learningAction(op,arg){
 const data=learningData(),i=+arg,course=courseNamed(selectedCourse);
 if(!state.hr){
   if(!['learningComplete','learningStudentFile'].includes(op))return;
   const [courseId,path]=arg.split('/'),[lessonIndex,fileIndex]=path.split('-').map(Number);
   const person=learningPeople().find(p=>p.id===(current()?.status===6?'hire-'+state.index:learningPerson));
   if(!person)return;
   const a=learningAssigned(person).find(a=>a.course===courseId);
   const c=courseNamed(courseId),l=c?.lessons[lessonIndex];
   if(!a||!l||lessonAvailable(c,l,a))return;
   if(op==='learningStudentFile')return downloadLearningFile(l.files[fileIndex]);
   const progress=data.progress[person.id]??={};
   const marks=progress[c.id]??={};
   marks[l.id]=!marks[l.id];save();render();return;
 }
 if(op==='learningTab'){learningReceipt='';learningView=['programs','assign','progress'][i];selectedCourse=''}
 if(op==='learningNew'){
   const newer={id:learningId(),title:'',goal:'',draft:true,schedule:0,lessons:[blankLesson()]};
   data.courses.push(newer);selectedCourse=newer.id;learningStep=0;
 }
 if(op==='learningEdit'){selectedCourse=data.courses[i]?.id||'';learningStep=0}
 if(op==='learningStep'&&course){
   if(i===1&&!course.title.trim())return notify('Сначала введите название программы');
   if(i===2){
     const error=validCourse(course);if(error)return notify(error);
     course.draft=false;
     assignmentDraft={course:course.id,target:'position',position:'',person:'',start:'',deadline:''};
   }
   learningStep=i;
 }
 if(op==='learningDraft'&&course){
   const lesson=course.lessons.find(l=>![l.title,l.text,l.link].some(v=>v.trim())&&!l.files.length)||blankLesson();
   if(!course.lessons.includes(lesson))course.lessons.push(lesson);
   lesson.title='Практика по теме «'+course.title.trim()+'»';
   const goal=course.goal?.trim()||'Применить изученное в рабочей ситуации.';
   lesson.text='Цель урока\n'+goal+'\n\n1. Изучите материалы урока.\n2. Выполните рабочее задание по теме программы.\n3. Запишите, что получилось и что осталось непонятным.';
   notify('Черновик добавлен. Уточните задание и приложите материалы.');
 }
 if(op==='learningPolish'&&course?.lessons[i]){
   const lesson=course.lessons[i];
   const content=lesson.text.trim();
   if(!content)return notify('Добавьте текст инструкции');
   if(/(^|\n)\s*(\d+[.)]|[•–-])\s/.test(content))return notify('В инструкции уже есть список шагов');
   const parts=content.split(/\n+/).flatMap(line=>[...new Intl.Segmenter('ru',{granularity:'sentence'}).segment(line)].map(x=>x.segment.trim())).filter(Boolean);
   if(parts.length<2)return notify('Добавьте ещё один шаг, чтобы собрать инструкцию в список');
   lesson.text=parts.map((step,n)=>(n+1)+'. '+step).join('\n');
   notify('Инструкция разбита на шаги');
 }
 if(op==='learningNewLesson'&&course)course.lessons.push(blankLesson());
 if(op==='learningDeleteLesson'&&course&&confirm('Удалить урок из программы?'))course.lessons.splice(i,1);
 if(op==='learningUp'&&course&&i>0)[course.lessons[i-1],course.lessons[i]]=[course.lessons[i],course.lessons[i-1]];
 if(op==='learningFile'||op==='learningDetach'){
   const [l,f]=arg.split('-').map(Number);
   if(op==='learningFile')return downloadLearningFile(course?.lessons[l]?.files[f]);
   course?.lessons[l]?.files.splice(f,1);
 }
 if(op==='learningAssign'||op==='learningAssignPerson'||op==='learningAssignJob'){
   assignmentDraft={course:op==='learningAssign'?data.courses[i]?.id||'':'',target:op==='learningAssignPerson'?'person':'position',
     person:op==='learningAssignPerson'?learningPeople()[i]?.id||'':'',position:op==='learningAssignJob'?get().title:'',start:'',deadline:''};
   selectedCourse='';learningView='assign';
   if(page!=='learn')return nav('learn');
 }
 if(op==='learningAssignSave'){
   const d=assignmentDraft,c=courseNamed(d.course);
   if(!c||!(d.target==='person'?d.person:d.position.trim()))return notify('Выберите программу и укажите, кому её назначить');
   const error=validCourse(c);if(error)return notify(error);
   if(d.deadline&&d.deadline<(d.start||learningToday()))return notify('Срок завершения должен быть не раньше начала');
   const entry={...d,position:d.position.trim(),created:learningToday(),id:learningId()};
   const same=a=>a.course===d.course&&a.target===d.target&&(a.target==='person'?a.person===d.person:normalizePosition(a.position)===normalizePosition(d.position));
   const previous=data.assignments.findIndex(same);
   if(previous>=0)data.assignments[previous]=entry;else data.assignments.push(entry);
   learningReceipt=c.title+' · '+(d.target==='person'?learningPeople().find(p=>p.id===d.person)?.name:d.position.trim());
   selectedCourse='';

 }
 if(op==='learningUnassign'&&confirm('Снять это назначение?'))data.assignments.splice(i,1);
 if(op==='learningPersonAdd'){teamAdding=!teamAdding;personDraft={name:'',position:''}}
 if(op==='learningPersonSave'){
   const name=personDraft.name.trim(),position=personDraft.position.trim();
   if(!name||!position)return notify('Укажите имя и должность');
   data.staff.push({id:learningId(),name,position});teamAdding=false;notify('Сотрудник добавлен');
 }
 save();render();
}

let learningDb;
function openLearningDb(){
 if(!learningDb)learningDb=new Promise((resolve,reject)=>{
   const request=indexedDB.open('eva-learning-files',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('files');
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
 }).catch(error=>{learningDb=null;throw error});
 return learningDb;
}

async function learningFiles(event){
 const el=event.target;
 if(!state.hr||el.dataset.learningFiles===undefined)return;
 const lesson=courseNamed(selectedCourse)?.lessons[el.dataset.learningFiles];
 if(!lesson||!el.files.length)return;
 const files=[...el.files].filter(file=>file.size<=20*1024*1024&&/\.(docx?|xlsx?|pptx?|pdf|txt|csv|png|jpe?g|webp|mp4|zip)$/i.test(file.name));
 try{
   if(!files.length)return notify('Выберите файл поддерживаемого формата до 20 МБ');
   const db=await openLearningDb(),tx=db.transaction('files','readwrite');
   const entries=files.map(file=>({id:learningId(),name:file.name,size:file.size}));
   await new Promise((resolve,reject)=>{
     tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
     files.forEach((file,i)=>tx.objectStore('files').put(file,entries[i].id));
   });
   lesson.files.push(...entries);save();
   if(page==='learn')render();
   notify(files.length===el.files.length?'Материалы добавлены':'Добавлены только поддерживаемые файлы до 20 МБ');
 }catch{notify('Не удалось сохранить файлы в этом браузере')}
}

async function downloadLearningFile(meta){
 if(!meta)return;
 try{
   const db=await openLearningDb();
   const file=await new Promise((resolve,reject)=>{
     const request=db.transaction('files','readonly').objectStore('files').get(meta.id);
     request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
   });
   if(!file)return notify('Файл недоступен в этом браузере');
   const url=URL.createObjectURL(file),link=document.createElement('a');
   link.href=url;link.download=meta.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch{notify('Не удалось открыть файл')}
}
