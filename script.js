
function scrollToElement(id){document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
const videoButtons=new WeakMap();
function stopVideos(root){root?.querySelectorAll('.media iframe').forEach(f=>{const button=videoButtons.get(f);if(button)f.replaceWith(button);else if(f.getAttribute('src'))f.setAttribute('src',f.getAttribute('src'));});}
document.addEventListener('click',event=>{const button=event.target.closest?.('.video-launch');if(!button)return;const url=new URL(button.dataset.video);if(url.origin!=='https://www.youtube.com'||!/^\/embed\/[A-Za-z0-9_-]{11}$/.test(url.pathname))return;url.searchParams.set('autoplay','1');const frame=document.createElement('iframe');frame.title='YouTube 작업 샘플';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src=url.href;videoButtons.set(frame,button);button.replaceWith(frame);});
function openTab(id,btn){document.querySelectorAll('.tab-panel').forEach(p=>{if(p.id!==id)stopVideos(p);p.classList.toggle('active',p.id===id);});document.querySelectorAll('.tab-btn:not(.scroll-link-btn)').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',b===btn);});}
function goPrice(){openTab('price',document.querySelector('.tab-btn[onclick*="price"]'));scrollToElement('price');}
function openSubTab(id,btn){document.querySelectorAll('.sub-tab-content').forEach(p=>{if(p.id!==id)stopVideos(p);p.classList.toggle('active',p.id===id);});document.querySelectorAll('.sub-tab-btn').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',b===btn);});document.getElementById('portfolio-search').value='';filterWorks();if(window.twttr?.widgets)window.twttr.widgets.load(document.getElementById(id));}
function filterWorks(){let panel=document.querySelector('.sub-tab-content.active');let q=document.getElementById('portfolio-search').value.trim().toLowerCase();let n=0;panel.querySelectorAll('.video-item,.shorts-item,.sns-card').forEach(c=>{let placeholder=c.classList.contains('placeholder');let show=placeholder?!q:((c.dataset.search||'')+' '+c.textContent).normalize('NFKC').toLowerCase().includes(q.normalize('NFKC'));if(!show)stopVideos(c);c.hidden=!show;if(show&&!placeholder)n++;});document.getElementById('result-count').textContent=n+'개 작업물';}
async function copyForm(btn){let text='1. 곡 제목 / 원곡 링크\n\n2. 업로드 예정 플랫폼 주소\n\n3. 보컬 에디팅 및 인공화음 여부\n\n4. 작업 방향 및 요청 사항 (선택 Type 기재)\n\n5. 빠른마감 여부';try{await navigator.clipboard.writeText(text);btn.textContent='복사 완료';setTimeout(()=>btn.textContent='문의 양식 복사',1800);}catch(e){let t=document.createElement('textarea');t.value=text;btn.after(t);t.select();btn.textContent='양식을 선택했습니다. 직접 복사해 주세요.';}}
const rates={"Premium":[65000,40000,85000,50000],"Standard":[35000,25000,40000,25000],"Lite":[25000,20000,15000,10000]};function estimate(){let r=rates[document.getElementById('est-type').value],s=document.getElementById('est-service').value,n=Math.max(1,Math.min(100,Math.floor(Number(document.getElementById('est-people').value)||1)))-1;let base=(s==='mix'?0:r[0]+n*r[1])+(s==='edit'?0:r[2]+n*r[3]);let harmony=Number(document.getElementById('est-harmony').value),rush=Number(document.getElementById('est-rush').value),total=Math.round((base+harmony)*rush);let fmt=v=>v.toLocaleString('ko-KR')+'원';document.getElementById('est-breakdown').textContent='기본 작업비 '+fmt(base)+' · 인공화음 '+fmt(harmony)+' · 빠른 마감 추가 '+fmt(total-base-harmony);document.getElementById('est-result').textContent=fmt(total);}document.querySelectorAll('.estimate select,.estimate input').forEach(e=>e.addEventListener('input',estimate));document.getElementById('portfolio-search').addEventListener('input',filterWorks);document.querySelectorAll('.tab-btn:not(.scroll-link-btn),.sub-tab-btn').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('active')));estimate();filterWorks();

// ===== Google Calendar 공개 일정 연동: 일정 제목 표시 및 상태 분류 =====
const scheduleConfig = {dates:{},events:{}};
const calendarId = '7436af1631a54786d1452bce0262ee2998bbac06f4a31d50b84e78fe4ca15042@group.calendar.google.com';
const calendarApiKey = 'AIzaSyBgsq9Y9WUyBw3iNhXa1a3wFyn3s_Qig6A';
const labels={open:'가능',busy:'작업 중',full:'마감',off:'휴무',unknown:'미정'};
const koreanToday=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const kt=Object.fromEntries(koreanToday.map(p=>[p.type,p.value]));
const todayKey=`${kt.year}-${kt.month}-${kt.day}`;
let calYear=Number(kt.year),calMonth=Number(kt.month)-1;
let selectedDate='';
let scheduleLoaded=false;
const displayTitle=(title,status)=>({OPEN:'접수 가능',WORK:'작업 중',FULL:'예약 마감',OFF:'휴무'})[title.toUpperCase()]||title;
function showDay(key){const detail=document.getElementById('calendar-detail');detail.replaceChildren();const heading=document.createElement('strong');heading.textContent=key+' ('+['일','월','화','수','목','금','토'][new Date(key+'T00:00:00Z').getUTCDay()]+')';detail.append(heading);const items=scheduleConfig.events[key]||[];if(!items.length){const p=document.createElement('p');p.textContent=scheduleLoaded?'등록된 공개 일정 없음 · 예약 가능 여부는 문의 바랍니다.':'일정 확인 중 또는 확인 불가';detail.append(p);return;}const ul=document.createElement('ul');ul.className='calendar-detail-list';for(const item of items){const li=document.createElement('li');li.textContent=item.title;ul.append(li);}detail.append(ul);}
function drawCalendar(){const grid=document.getElementById('calendar-grid');grid.replaceChildren();document.getElementById('cal-month').textContent=`${calYear}년 ${calMonth+1}월`;for(const name of ['일','월','화','수','목','금','토']){const d=document.createElement('div');d.className='weekday';d.textContent=name;grid.append(d);}let first=new Date(calYear,calMonth,1).getDay(),last=new Date(calYear,calMonth+1,0).getDate();for(let i=0;i<first;i++)grid.append(document.createElement('div'));for(let day=1;day<=last;day++){const key=`${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;const status=scheduleConfig.dates[key]||'unknown';const items=scheduleConfig.events[key]||[];const b=document.createElement('button');b.type='button';b.className='calendar-day '+status+(key===todayKey?' today':'')+(key===selectedDate?' selected':'');b.setAttribute('aria-label',key+' '+(items.map(x=>x.title).join(', ')||'미정'));b.setAttribute('aria-pressed',key===selectedDate);const number=document.createElement('span');number.textContent=day;b.append(number);for(const item of items.slice(0,2)){const tag=document.createElement('small');tag.className='event-title';tag.textContent=item.title;b.append(tag);}if(items.length>2){const more=document.createElement('small');more.className='event-more';more.textContent='+'+(items.length-2)+'개';b.append(more);}if(!items.length){const tag=document.createElement('small');tag.className='empty-day';tag.textContent=scheduleLoaded?'':'미정';b.append(tag);}b.onclick=()=>{selectedDate=key;drawCalendar();};grid.append(b);}if(selectedDate)showDay(selectedDate);else document.getElementById('calendar-detail').textContent='날짜를 선택하면 전체 작업 일정 제목을 확인할 수 있습니다.';}
function shiftCalendar(n){const date=new Date(calYear,calMonth+n,1);calYear=date.getFullYear();calMonth=date.getMonth();selectedDate="";drawCalendar();loadSchedule();}
const syncNote=document.getElementById('sync-note');
let requestSeq=0;
const dateKey=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const monthKey=(y,m)=>{const d=new Date(Date.UTC(y,m,1));return d.toISOString().slice(0,10);};
const rank={open:1,busy:2,off:3,full:4};
async function loadSchedule(){
  const seq=++requestSeq;
  const start=[monthKey(calYear,calMonth),todayKey].sort()[0];
  const end=[monthKey(calYear,calMonth+1),monthKey(Number(kt.year),Number(kt.month)+5)].sort().pop();
  syncNote.textContent='Google Calendar 일정 확인 중…';
  try {
    let token='', dates={}, events={};
    do {
      const url=new URL('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(calendarId)+'/events');
      url.search=new URLSearchParams({key:calendarApiKey,timeMin:start+'T00:00:00+09:00',timeMax:end+'T00:00:00+09:00',singleEvents:'true',maxResults:'2500',timeZone:'Asia/Seoul',...(token?{pageToken:token}:{})});
      const res=await fetch(url,{cache:'no-store',referrerPolicy:'strict-origin-when-cross-origin'});
      if(!res.ok)throw Error('HTTP '+res.status);
      const data=await res.json();
      for(const e of data.items||[]){
        if(e.status==='cancelled')continue;
        const title=(e.summary||'작업 일정').trim()||'작업 일정';
        const status=({OPEN:'open',WORK:'busy',FULL:'full',OFF:'off','예약가능':'open','접수가능':'open','예약마감':'full','휴무':'off'})[title.toUpperCase().replace(/\s+/g,'')]||'busy';
        if(!e.start||!e.end)continue;
        const first=e.start.date||dateKey(new Date(e.start.dateTime));
        const last=e.end.date?new Date(Date.parse(e.end.date+'T00:00:00Z')-86400000).toISOString().slice(0,10):dateKey(new Date(Date.parse(e.end.dateTime)-1));
        for(let d=new Date(Math.max(Date.parse(first),Date.parse(start)));d.getTime()<=Math.min(Date.parse(last),Date.parse(end)-86400000);d.setUTCDate(d.getUTCDate()+1)){
          const k=d.toISOString().slice(0,10);if(!dates[k]||rank[status]>rank[dates[k]])dates[k]=status;(events[k]??=[]).push({title:displayTitle(title,status),status});
        }
      }
      token=data.nextPageToken||'';
    }while(token);
    if(seq!==requestSeq)return;
    scheduleConfig.dates=dates;scheduleConfig.events=events;scheduleLoaded=true;
    const next=Object.keys(dates).sort().find(k=>k>=todayKey&&dates[k]==='open');
    
    document.getElementById('schedule-next').textContent=next||'문의 후 안내';
    syncNote.textContent='Google Calendar 연동 · '+new Date().toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul'})+' 업데이트';
    drawCalendar();
  }catch(err){if(seq!==requestSeq)return;scheduleConfig.dates={};scheduleConfig.events={};scheduleLoaded=false;document.getElementById('schedule-next').textContent='문의 후 안내';syncNote.textContent='일정을 불러오지 못했습니다. 캘린더 공개 설정 및 API 키 웹사이트 제한을 확인해 주세요.';drawCalendar();}
}
document.getElementById('cal-prev').onclick=()=>shiftCalendar(-1);document.getElementById('cal-next').onclick=()=>shiftCalendar(1);document.getElementById('cal-today').onclick=()=>{calYear=Number(kt.year);calMonth=Number(kt.month)-1;selectedDate='';drawCalendar();loadSchedule();};
drawCalendar();loadSchedule();setInterval(loadSchedule,300000);if(location.protocol==='file:')document.getElementById('local-video-note').hidden=false;


// HR SOUND: authorized parent/iframe navigation bridge; no customer data transmitted.
(()=>{
 const parents=new Set(['https://artmug.kr','https://www.artmug.kr']);
 const ids=['home','about-section','schedule-section','form','price','notice','equipment','portfolio-section'];
 const tabs=['form','price','notice','equipment'];
 let parentOrigin=null, pending=false;
 const element=id=>id==='home'?document.querySelector('.brand-header-card'):document.getElementById(id);
 function publish(target){if(!parentOrigin)return;const shell=document.querySelector('.page-shell');const active=document.querySelector('.tab-panel.active')?.id||'form';const positions={};for(const id of ids){const e=element(id);if(e&&e.getClientRects().length)positions[id]=Math.round(e.getBoundingClientRect().top+window.scrollY);}
 const height=Math.ceil(shell.getBoundingClientRect().bottom+window.scrollY+parseFloat(getComputedStyle(document.body).paddingBottom||0)+4);
 parent.postMessage({type:'hr-layout-v1',positions,height,active,target:target||null},parentOrigin);}
 function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;publish();});}
 addEventListener('message',e=>{if(e.source!==parent||!parents.has(e.origin)||!e.data||typeof e.data!=='object')return;const d=e.data;if(d.type==='hr-init-v1'){parentOrigin=e.origin;publish();}else if(d.type==='hr-go-v1'&&ids.includes(d.id)){parentOrigin=e.origin;if(tabs.includes(d.id))openTab(d.id,document.querySelector('.tab-btn[onclick*="'+d.id+'"]'));requestAnimationFrame(()=>publish(d.id));}});
 if(window.ResizeObserver)new ResizeObserver(queue).observe(document.querySelector('.page-shell'));addEventListener('resize',queue);addEventListener('load',queue);document.addEventListener('click',queue);
})();
