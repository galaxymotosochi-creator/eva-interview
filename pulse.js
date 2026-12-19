'use strict';

const pulseTopics = [
  ['Нагрузка','Удаётся ли выполнять задачи в рабочее время?','Проверьте объём срочных задач и распределение работы.'],
  ['Ясность задач','Понятно ли, что сейчас важнее всего?','Уточните приоритеты и кто принимает решения.'],
  ['Поддержка','Легко ли получить помощь, когда она нужна?','Обсудите, к кому обращаться за помощью и в какие сроки.'],
  ['Восстановление','Хватает ли времени на отдых между рабочими днями?','Обсудите график и частоту внеплановых переработок.'],
  ['Адаптация','Хватает ли инструкций, чтобы уверенно выполнять свою работу?','Уточните, каких инструкций и примеров не хватает.']
];
const pulseIntervals = ['Один раз','Раз в неделю','Раз в две недели','Раз в месяц','Свой интервал'];
const pulseScale = ['Совсем нет','Скорее нет','Иногда','Скорее да','Да, полностью'];
let pulseTab='setup', pulseAnswers={}, pulseDone=false;

function pulseSettings(){
  const initial={title:'Пульс команды',frequency:2,days:14,date:'',job:0,topics:[true,true,true,true,false],questions:pulseTopics.map(topic=>topic[1]),custom:'',minimum:5};
  return state.pulse??={draft:initial,active:null,history:[]};
}

function renderPulse(){
  const {draft,active,history}=pulseSettings();
  if(!state.hr){
    if(current()?.status!==6)return card('Опрос после трудоустройства',p('Опрос доступен сотрудникам после принятия приглашения.')+go('status','Мой отбор','white'));
    if(!active||active.closed||(active.config.job>0&&active.config.job!==state.index+1))return card('Сейчас нет открытых опросов',p('Здесь появится добровольный опрос, когда он будет назначен.'));
    if(active.config.date>localPulseDate())return card('Опрос ещё не начался',p('Начало — '+active.config.date.split('-').reverse().join('.')));
    if(sessionStorage.getItem('eva.pulse.sent.'+active.id)&&!pulseDone)return card('Вы уже прошли этот опрос',p('Спасибо за обратную связь.'));
    return pulseForm(active.config);
  }
  const tabs='<div class="tabs" aria-label="Разделы опроса">'+['Настройки','Предпросмотр','Сводка'].map((name,i)=>'<button type="button" class="tab '+(['setup','preview','summary'][i]===pulseTab?'active':'')+'" aria-pressed="'+(['setup','preview','summary'][i]===pulseTab)+'" data-a="pulseTab:'+i+'">'+name+'</button>').join('')+'</div>';
  if(pulseTab==='preview')return tabs+pulseForm(draft,true);
  if(pulseTab==='summary'){
    return tabs+(active?pulseSummary(active,true):card('Опрос ещё не открыт',p('Откройте опрос в настройках. Затем сможете посмотреть, как собирается сводка.')+btn('pulseTab:0','К настройкам','lime')))+
      (history.length?card('Прошлые опросы',history.map(round=>'<details class="item"><summary>'+e(round.config.title)+' · '+e(round.opened)+'</summary>'+pulseSummary(round,false)+'</details>').join('')):'');
  }
  return tabs+
    card('Кому и когда',field('Название опроса','pulse.title',draft.title)+
      sel('Участники','pulse.job',['Все сотрудники',...state.jobs.map(job=>job.title)],draft.job)+
      '<div class="fields">'+sel('Периодичность','pulse.frequency',pulseIntervals,draft.frequency)+
      '<label>Дата начала<input type="date" data-k="pulse.date" value="'+e(draft.date)+'"></label></div>'+
      (draft.frequency===4?'<label>Интервал в днях<input type="number" min="1" max="90" value="'+e(draft.days)+'" data-k="pulse.days"></label>':'')+
      hint('В демо дата регулирует доступ к первому опросу. Периодичность сохраняется в плане. Повторы и напоминания пока запускаются вручную.'))+
    card('Что спросить',hint('Отметьте темы и отредактируйте формулировки. Сотрудник сможет пропустить любой вопрос.')+
      pulseTopics.map(([name],i)=>'<div class="item">'+check(name,'pulse.topics.'+i,draft.topics[i])+
      (draft.topics[i]?field('Вопрос','pulse.questions.'+i,draft.questions[i]):'')+'</div>').join('')+
      field('Свой вопрос по шкале от 1 до 5','pulse.custom',draft.custom))+
    card('Когда показать сводку',sel('Минимум ответов на вопрос','pulse.minimum',['3 ответа','5 ответов','8 ответов','10 ответов'],[3,5,8,10].indexOf(draft.minimum))+
      hint('Сводка показывает только суммы и количество ответов по группе. Индивидуальные ответы и имена не сохраняются.')+
      act(btn('pulseSave','Сохранить настройки','white'),btn('pulseTab:1','Посмотреть опрос','white'),btn('pulseOpen','Открыть новый опрос','lime'))+
      (active?p('Текущий опрос: '+active.config.title+(active.closed?' (закрыт)':' (открыт)')):''));
}

function localPulseDate(){
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}

function pulseQuestions(config){
  const list=pulseTopics.flatMap(([label,,suggestion],i)=>
    config.topics[i]&&config.questions[i].trim()?[{label,text:config.questions[i],suggestion}]:[]);
  if(config.custom.trim())list.push({label:'Ваш вопрос',text:config.custom,suggestion:'Обсудите с командой, что стоит изменить в работе.'});
  return list;
}

function pulseForm(config,preview=false){
  if(pulseDone)return card('Спасибо за обратную связь',p('Опрос завершён.')+(preview?btn('pulseTab:0','К настройкам','white'):go('status','Мой отбор','white')));
  const questions=pulseQuestions(config);
  if(!questions.length)return card('Добавьте вопросы',p('В этом опросе пока нет вопросов.'));
  return card(config.title||'Пульс команды',(preview?pill('Предпросмотр сотрудника'):'')+
    p('Вспомните последние две недели. Опрос добровольный, любой вопрос можно пропустить.')+
    questions.map(({text},i)=>'<fieldset class="pulse-question"><legend>'+e(text)+'</legend>'+
      choices([...pulseScale,'Пропустить'],pulseAnswers[i],'pulseAnswer.'+i)+'</fieldset>').join('')+
    act(btn('pulseSubmit',preview?'Завершить предпросмотр':'Отправить ответы','lime'),preview?btn('pulseTab:0','К настройкам','white'):go('status','Пропустить','white')));
}

function pulseSummary(round,controls){
  const rows=pulseQuestions(round.config).map(({label,suggestion},i)=>{
    const data=round.totals[i]??{n:0,sum:0};
    const score=data.n?data.sum/data.n:0;
    return item(label,data.n<round.config.minimum?pill('Показ после '+round.config.minimum+' ответов', 'warn'):e(score.toFixed(1).replace('.',',')+' / 5 · '+data.n+' ответов'))+
      (data.n>=round.config.minimum?bars(score/5*100)+(score<3?hint(suggestion):''):'');
  }).join('');
  return card(controls?'Сводка по опросу':'Итоги',p(round.config.title)+
    hint('Участников с ответом: '+round.responses+(round.synthetic?' · учебных ответов: '+round.synthetic:''))+
    rows+(controls?act(btn('pulseSeed','Добавить 8 учебных ответов','white'),round.closed?'':btn('pulseClose','Закрыть опрос','white')):''));
}

function pulseInput(key,parts,value){
  if(key==='pulseAnswer'){pulseAnswers[parts[0]]=value;return}
  const draft=pulseSettings().draft,[field,i]=parts;
  if(field==='topics'||field==='questions')draft[field][i]=value;
  else draft[field]=field==='minimum'?[3,5,8,10][value]:value;
  save();
  if(field==='topics'||field==='frequency')render();
}

function addPulseTotals(round,answer){
  let answered=false;
  pulseQuestions(round.config).forEach((_,i)=>{
    const value=answer[i];
    if(!Number.isInteger(value)||value<0||value>4)return;
    const tally=round.totals[i]??={n:0,sum:0};
    tally.n++;tally.sum+=value+1;answered=true;
  });
  if(answered)round.responses++;
  return answered;
}

function pulseAction(op,i){
  const data=pulseSettings();
  if(op==='pulseTab'){pulseTab=['setup','preview','summary'][i];pulseAnswers={};pulseDone=false;render();return}
  if(op==='pulseSave'){save();notify('Настройки сохранены');return}
  if(op==='pulseOpen'){
    if(!data.draft.title.trim()||!pulseQuestions(data.draft).length)return notify('Укажите название и хотя бы один вопрос');
    if(data.draft.frequency===4&&(!Number.isInteger(+data.draft.days)||+data.draft.days<1||+data.draft.days>90))return notify('Укажите интервал от 1 до 90 дней');
    if(data.active){
      if(!confirm('Перенести текущий опрос в историю и открыть новый?'))return;
      data.history.unshift({...data.active,closed:true});
      data.history=data.history.slice(0,5);
    }
    data.active={config:structuredClone(data.draft),opened:localPulseDate(),id:Date.now(),totals:[],responses:0,synthetic:0,closed:false};
    pulseTab='summary';save();render();notify('Опрос создан');return;
  }
  if(op==='pulseClose'&&data.active){data.active.closed=true;save();render();return}
  if(op==='pulseSeed'&&data.active){
    const sample=[[1,4,4,2,3],[2,3,4,1,3],[2,4,3,2,4],[1,3,4,2,2],[3,4,3,3,4],[2,3,3,2,3],[1,4,4,2,3],[2,3,3,2,4]];
    sample.forEach(a=>addPulseTotals(data.active,[...a,2]));
    data.active.synthetic+=sample.length;save();render();return;
  }
  if(op==='pulseSubmit'){
    if(!state.hr){
      const round=data.active;
      if(!round||round.closed||round.config.date>localPulseDate()||current()?.status!==6||(round.config.job>0&&round.config.job!==state.index+1))return notify('Опрос сейчас недоступен');
      const marker='eva.pulse.sent.'+round.id;
      if(!sessionStorage.getItem(marker)&&addPulseTotals(round,pulseAnswers)){
        sessionStorage.setItem(marker,'1');save();
      }
    }
    pulseAnswers={};pulseDone=true;render();return;
  }
}
