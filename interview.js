'use strict';
const jobs=[
 ['Менеджер по продажам',[
 ['Расскажите о самой сложной сделке за последний год. Что вы продавали?','Я продавала программу учёта сети салонов. Руководитель боялся, что при переходе потеряет данные о клиентах.','Как кандидат выяснил, что беспокоит клиента?'],
 ['Как вы помогли клиенту принять решение?','Я организовала пробный перенос данных одного салона и вместе с администратором сверила остатки и историю записей.','Кто ещё участвовал в переговорах и за что отвечал кандидат?'],
 ['Чем закончилась сделка? Как вы измерили результат?','Через месяц сеть подключила четыре салона. Через три месяца все четыре продлили подписку.','Какой была сумма сделки и сколько времени занял каждый этап?']]],
 ['Администратор салона',[
 ['На одно время записали двух клиентов. Что вы сделаете в первую очередь?','Извинюсь за накладку, сверю расписание и выясню, есть ли свободный мастер той же квалификации.','Как объяснить ситуацию, сохранив конфиденциальность клиентов?'],
 ['Один клиент не может ждать. Какие варианты вы предложите?','Проверю доступное время в соседнем филиале и предложу перенести запись на удобный день.','Что делать, если клиент отказывается от предложенных вариантов?'],
 ['Как избежать повторения такой ситуации?','Проверю, откуда поступили обе записи. Настрою единый календарь с блокировкой занятого времени.','Как проверить, что запись из всех каналов работает правильно?']]],
 ['Специалист поддержки',[
 ['Клиент пишет, что оплатил заказ, но статус не изменился. Что вы ответите?','Попрошу номер заказа и время оплаты, объясню, когда вернусь с результатом проверки.','Какие данные клиента нельзя запрашивать в чате?'],
 ['Что вы будете проверять дальше?','Сопоставлю события в истории заказа со статусом транзакции. При расхождении передам случай специалисту по платежам.','Какие сведения нужны специалисту, чтобы быстро разобраться?'],
 ['Как вы поймёте, что вопрос решён?','Проверю статус заказа, отправлю подтверждение клиенту и уточню, видит ли он изменения.','Когда стоит повторно связаться с клиентом?']]]
];
const dlg=$('#demo'),stage=$('#stage');
let role=0,answers=[],q=0;
function stop(){if(window.speechSynthesis)window.speechSynthesis.cancel()}
function render(markup){
 stop();stage.innerHTML=markup;
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;const title=stage.querySelector('h2,h3');title.tabIndex=-1;title.focus({preventScroll:true});
}
$('#close').onclick=()=>dlg.close();

const portrait='<img src="images/eva.webp" alt="Ева">';
jobs.push(
['Продавец-консультант',[
['Покупатель выбирает телефон в подарок. Что спросите?','Уточню бюджет, привычки получателя и что ему нравится в нынешнем телефоне.','Как выяснить, что важнее всего?'],
['Покупатель нашёл дешевле. Как ответите?','Сравню комплектацию и гарантию, предложу вариант в его бюджете.','Если условия одинаковые, что предложить?'],
['Как завершите консультацию?','Предложу проверить камеру на двух моделях и уточню, какая удобнее.','Как поступить, если клиент хочет подумать?']]],
['Программист',[
['После обновления заказы иногда дублируются. С чего начнёте?','Сверю журналы запросов и время повторных отправок.','Как воспроизвести сбой?'],
['Как защитите заказ от повторной отправки?','Добавлю уникальный ключ операции и проверку в базе.','Что произойдёт при двух одновременных запросах?'],
['Как убедитесь, что проблема решена?','Проверю параллельные запросы в тестах и настрою мониторинг дублей.','Какой сигнал станет поводом для отката?']]],
['Официант',[
['Гость ждёт горячее уже полчаса. Что сделаете?','Извинюсь и сразу уточню на кухне время подачи.','Когда вернуться к гостю?'],
['Блюдо будет готово через 15 минут. Гость спешит. Что предложите?','Уточню, что можно подать сразу, и предложу замену или отмену.','Когда подключить администратора?'],
['Как избежать такой ситуации в следующую смену?','Перед началом смены уточню время приготовления и предупрежу гостей о задержках.','Как передать информацию коллегам?']]],
['Руководитель отдела',[
['Команда второй месяц не выполняет план. Как найдёте причину?','Сравню конверсию по этапам и разберу с командой потерянные сделки.','Как отделить сезонность от проблем команды?'],
['Как выберете первое изменение?','Проверю гипотезу на этапе с самой большой потерей клиентов.','Кто будет отвечать за эксперимент?'],
['Как оцените эффект?','Сравню конверсию и маржу с контрольной группой за месяц.','Что делать при противоречивых результатах?']]])
let videoMode=false,stream,rec,clips=[],epoch=0;
function release(){
 epoch++;stop();if(rec&&rec.state!=='inactive')rec.stop();rec=null;
 stream?.getTracks().forEach(t=>t.stop());stream=null
}
function resetDemo(){release();clips.forEach(u=>URL.revokeObjectURL(u));clips=[];answers=[];q=0;videoMode=false}
dlg.onclose=()=>{resetDemo();stage.replaceChildren()};
window.addEventListener('pagehide',()=>dlg.close());
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const head=(a,b)=>'<div class="intro">'+portrait+'<div><h2>'+a+'</h2><small>'+b+'</small></div></div>';
function start(){
 resetDemo();
 render(head('Как пообщаемся?','Отчёт сразу после интервью')+
 '<div class="formats"><button><svg viewBox="0 0 32 32"><path d="M3 5h26v18H13l-8 6v-6H3zM9 12h14M9 17h8"/></svg><b>В чате</b>Пишите в своём темпе или попробуйте готовые ответы.</button><button><svg viewBox="0 0 32 32"><rect x="2" y="6" width="20" height="20" rx="5"/><path d="m22 13 8-5v16l-8-5"/></svg><b>По видео</b>Слушайте Еву и записывайте ответы на камеру.</button></div><div class="hint">Демо по сценарию. Ева на экране — портрет с озвучкой браузера. Ответы остаются на устройстве до закрытия демо. Не указывайте личные данные.</div>');
 all('.formats button').forEach((b,i)=>b.onclick=()=>{videoMode=!!i;choose()})
}
function choose(){
 render('<h2>Выберите вакансию</h2><p>'+ (videoMode?'Камера и микрофон включатся только с вашего разрешения. Запись запускаете вы.':'Чат без камеры и микрофона')+'</p><div class="vacancies">'+jobs.map(j=>'<button>'+j[0]+' ↗</button>').join('')+'</div><p role="status" id="notice"></p><button class="link" id="switchMode">Изменить формат</button>');
 $('#switchMode').onclick=start;
 all('.vacancies button').forEach((b,i)=>b.onclick=async()=>{
 role=i;if(!videoMode)return question();
 const token=++epoch;
 all('.vacancies button').forEach(x=>x.disabled=true);
 $('#notice').textContent='Разрешите доступ к камере и микрофону…';
 try{
 if(!window.MediaRecorder)throw Error();
 const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true});
 if(token!==epoch||!dlg.open){media.getTracks().forEach(t=>t.stop());return}
 stream=media;question()
 }catch{if(token===epoch){$('#notice').textContent='Камера или микрофон недоступны. Проверьте разрешения или выберите чат.';all('.vacancies button').forEach(x=>x.disabled=false)}}
 })
}
function speak(text){
 if(!window.speechSynthesis)return;
 stop();const voice=new SpeechSynthesisUtterance(text);voice.lang='ru-RU';speechSynthesis.speak(voice)
}
function question(){
 const [name,items]=jobs[role], [title,example]=items[q];
 render(head(name,'Вопрос '+(q+1)+' из 3<br>'+(videoMode?'Видео':'Чат'))+
 '<progress max="3" value="'+(q+1)+'"></progress>'+
 (videoMode?'<div class="camera">'+portrait+'<video autoplay muted playsinline></video></div>':'<div class="thread">'+items.slice(0,q).map((x,i)=>'<div>'+x[0]+'</div><div>'+esc(answers[i])+'</div>').join('')+'</div>')+
 '<div class="ask">'+title+'</div><button id="say" class="link">Прослушать вопрос</button>'+
 (videoMode?'<button id="record">Записать ответ</button><small id="status" role="status">До 2 минут на ответ. Запись попадёт в демоотчёт.</small>':'<textarea aria-label="Ваш ответ" maxlength="2000" placeholder="Напишите Еве…"></textarea><button class="link" id="fill">Вставить пример</button>')+
 '<div class="actions"><button id="restart">Сначала</button><button class="primary small" id="next" disabled>'+(q===2?'Открыть отчёт':videoMode?'Дальше':'Отправить ↑')+'</button></div>');
 $('#say').hidden=!window.speechSynthesis;$('#say').onclick=()=>speak(title);
 $('#restart').onclick=()=>location.hash==='#try'?dlg.close():start();
 const next=$('#next');next.onclick=()=>{if(q===2){window.dispatchEvent(new CustomEvent('eva-complete',{detail:{role,video:videoMode}}));release();report(false);if(location.hash==='#try'){
 const forward=document.createElement('button');forward.className='primary small';forward.textContent='Перейти к тестам';forward.onclick=()=>dlg.close();stage.prepend(forward);
 stage.querySelectorAll('.decisions,#decision,#again').forEach(el=>el.remove())
}}else{q++;question()}};
 if(!videoMode){
 const box=$('#stage textarea');box.oninput=()=>{answers[q]=box.value;next.disabled=!box.value.trim();$('#fill').hidden=!!box.value};
 $('#fill').onclick=()=>{box.value=example;box.oninput();box.focus()};
 $('.thread').scrollTop=$('.thread').scrollHeight;return
 }
 const preview=$('.camera video'),btn=$('#record'),msg=$('#status'),token=epoch;
 preview.srcObject=stream;speak(title);
 btn.onclick=()=>{
 if(rec?.state==='recording'){btn.disabled=true;rec.stop();return}
 stop();const chunks=[];
 try{
 const r=rec=new MediaRecorder(stream);
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 r.onstop=()=>{
 if(token!==epoch||!dlg.open)return;
 btn.disabled=false;$('#say').disabled=false;btn.textContent='↻ Записать заново';
 if(!chunks.length){msg.textContent='Нет записи. Попробуйте ещё раз.';return}
 if(clips[q])URL.revokeObjectURL(clips[q]);
 clips[q]=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||chunks[0].type}));
 next.disabled=false;msg.textContent='Ответ записан. Можно продолжить или перезаписать.'
 };
 r.start();next.disabled=true;$('#say').disabled=true;btn.textContent='■ Остановить';msg.textContent='Идёт запись (до 2 минут)';
 setTimeout(()=>{if(r.state==='recording')r.stop()},120000)
 }catch{msg.textContent='Не удалось начать запись. Проверьте доступ или вернитесь к выбору чата.'}
 }
}
