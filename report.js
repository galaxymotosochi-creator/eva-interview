'use strict';
function annaReport(items){
 const scores=[['Профессиональные знания',90],['Работа с возражениями',85],['Навыки переговоров',92],['Работа с CRM',65],['Решение практических задач',88]];
 const parts=[
 ['Сильные стороны','Анна предложила безопасный способ проверить перенос данных до запуска во всей сети. «Я организовала пробный перенос данных одного салона и вместе с администратором сверила остатки и историю записей».'],
 ['Что проверить дополнительно','Анна не назвала CRM и не описала работу с воронкой продаж. Попросите показать, как она заполняет карточку сделки и планирует следующий контакт.'],
 ['Соответствие требованиям вакансии','Продажи программного обеспечения бизнесу — есть пример сделки с сетью салонов. Удержание клиентов — четыре продления со слов Анны. Выполнение плана и опыт ведения CRM пока не подтверждены.'],
 ['Полная расшифровка интервью',items.map(([question,answer])=>'<div class="ask"><b>Ева</b><br>'+question+'</div><div class="annaReply"><b>Анна</b><br>'+answer+'</div>').join('')],
 ['Видеозапись','Анна проходила демо в чате. Видеозаписи нет. В видеодемо записи можно пересмотреть в отчёте после того, как вы разрешите доступ к камере и сами запишете ответы.'],
 ['Вопросы для следующего этапа','<ol><li>Как вы согласовали бюджет пилотного проекта?</li><li>Какие этапы этой сделки вы вели в CRM?</li><li>Как вы узнали, что все четыре салона готовы продлить подписку?</li></ol>'],
 ['Пример комментария ИИ','Анна описала риск для клиента, своё решение и итог сделки. Из разговора пока неясно, кто договаривался о цене и отвечал за продление. На встрече стоит разобрать эти два этапа отдельно.']
 ];
 return '<div class="annaScores"><h3>Оценка навыков</h3><small>Вымышленный кандидат. Проценты заданы для примера и не рассчитываются по ответам.</small>'+scores.map(([label,n])=>'<div class="skill"><span>'+label+'</span><b>'+n+'%</b><div><i style="width:'+n+'%;background:'+(n===65?'#ffbf43':'#85ce46')+'"></i></div></div>').join('')+'</div><div class="annaParts">'+parts.map(([label,body],i)=>'<details '+(!i?'open':'')+'><summary>'+label+'</summary><div class="annaText">'+body+'</div></details>').join('')+'</div>'
}
function report(sample=true){
 if(sample){resetDemo();role=0;answers=jobs[0][1].map(x=>x[1])}
 const [name,items]=jobs[role];
 render('<div class="profile"><small>'+(sample?'ПРИМЕР ОТЧЁТА ДЛЯ РЕКРУТЕРА':'ОТЧЁТ ДЛЯ РЕКРУТЕРА')+'</small><h2>'+(sample?'Анна Смирнова':'Ваше интервью')+'</h2>'+name+'<div>'+(videoMode?'Видеоответы':'Ответы в чате')+' <b>3 из 3</b>'+'</div></div>'+
 (sample?annaReport(items):
 '<p class="hint">'+(sample?'Вымышленный кандидат и пример разбора. ':videoMode?'Записи доступны до закрытия демо. Автоматической расшифровки нет. ':'Здесь собраны ваши ответы. ')+'Вопросы для следующей встречи подготовлены заранее. Решение принимает работодатель.</p>'+
 items.map((x,i)=>'<details '+(!i?'open':'')+'><summary>'+ (i+1)+'. '+x[0]+'</summary>'+(videoMode?'<video playsinline controls src="'+clips[i]+'"></video>':'<div class="ask">'+esc(answers[i])+'</div>')+'<p><b>Что уточнить</b><br>'+x[2]+'</p></details>').join(''))+
 '<div class="actions decisions"><button>Пригласить на встречу</button><button>В резерв</button></div><p id="decision" role="status"></p><div class="actions"><button class="link" id="again">Пройти демо</button><button class="primary small" id="pdf">Печать / PDF</button></div><small>Для PDF выберите «Сохранить как PDF» в окне печати. Видео в файл не входит.</small>');
 all('.decisions button').forEach(b=>b.onclick=()=>{$('#decision').textContent='Выбрано «'+b.textContent+'».';all('.decisions button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 $('#again').onclick=start;
 $('#pdf').onclick=()=>{const closed=all('#stage details:not([open])');closed.forEach(x=>x.open=true);window.addEventListener('afterprint',()=>closed.forEach(x=>x.open=false),{once:true});window.print()}
}
