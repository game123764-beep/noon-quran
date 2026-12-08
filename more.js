// ===== نافذة الموقع =====
function modal(html){$('#modal')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="modal" role="dialog" aria-modal="true"><div>${html}<button class="btn on" data-x>حسناً</button></div></div>`);$('#modal').onclick=e=>{if(e.target.id=='modal'||e.target.closest('[data-x]'))$('#modal').remove()}}
showBadge=i=>{const[icon,name,how,val,goal,items]=BADGES[i],v=Math.min(val,goal);modal(`<i class="medal ${v>=goal?'':'off'}">${icon}</i><h2>${name}</h2><p>${how}</p><progress max="${goal}" value="${v}"></progress><p><b>أنجزت ${v} من ${goal}</b><br>${v>=goal?'نلت هذا الوسام، بارك الله فيك':'بقي '+(goal-v)}</p>${items?`<div class="row">${items.map(x=>`<span class="chip ${x[1]?'ok':''}">${x[1]?'✓ ':''}${x[0]}</span>`).join('')}</div>`:''}`)};
// ===== أوسمة الحفظ والالتزام =====
allBadges=(base=>()=>{const out=base(),M=Object.entries(mem),ok=M.filter(x=>x[1].step>=1).map(x=>x[0]),pg=ok.filter(k=>k[0]=='p').length,sr=ok.filter(k=>k[0]=='s').length,firm=M.filter(x=>x[1].step>=3).length;
const set_=(icon,name,list)=>{const it=list.map(n=>[Q[n-1][0],ok.includes('s:'+n)]);out.push([icon,name,'احفظ هذه السور: أضفها لخطة الحفظ ثم قيّمها «أتقنتها»',it.filter(x=>x[1]).length,it.length,it])};
set_('🤍','فاتحة الخير',[1]);set_('🛡️','المعوذات',[112,113,114]);set_('🌙','المنجية',[67]);set_('🕯️','نور الجمعة',[18]);set_('💚','قلب يس',[36]);set_('🌺','عروس القرآن',[55]);set_('🌾','أهل الواقعة',[56]);set_('👑','سنام القرآن',[2]);set_('✨','الزهراوان',[2,3]);set_('🏵️','قصار المفصل',[103,105,106,107,108,109,110,111]);set_('🎖️','نصف جزء عم',Array.from({length:19},(_,i)=>96+i));set_('🏅','حافظ جزء عم',Array.from({length:37},(_,i)=>78+i));
const tier=(icon,how,val,l)=>l.forEach(([g,n])=>out.push([icon,n,how.replace('#',g),val,g]));
tier('📗','احفظ # صفحات',pg,[[1,'أول صفحة محفوظة'],[10,'عشر ثابتة'],[20,'حافظ جزء'],[100,'همة الحفاظ']]);
tier('🌿','احفظ # سور',sr,[[5,'بستان السور'],[30,'جامع السور']]);
tier('💎','ثبّت # محفوظات بثلاث مراجعات ناجحة',firm,[[3,'الراسخ'],[15,'الجبل الثابت']]);
const both=run(d=>count(d)==5&&(act[d]?.read.length||0)>=opt.goal);tier('⚔️','الصلوات الخمس مع إتمام الورد # أيام متتالية',both,[[3,'المجاهد لنفسه'],[14,'صاحب العزيمة'],[40,'الأربعون المباركة']]);
tier('🌃','صلِّ العشاء في المسجد # أيام متتالية',run(d=>log[d]?.[4]=='m'),[[7,'أنيس العشاء']]);
return out})(allBadges);
// ===== المصحف: الفهرس والأزرار =====
mushaf=(base=>n=>{const d=document.createElement('div');d.innerHTML=base(n);const first=ayahs(n)[0][0];
d.querySelector('.bar').innerHTML=`<button class="where" data-sheet="go"><b>سورة ${Q[first-1][0]}</b><small>الجزء ${juzOf(n)} | صفحة ${n} ▾</small></button>${[['data-do="playpage"','▶','استماع'],['data-do="pagetaf"','☰','تفسير'],[`data-do="hide" ${hide?'class="on"':''}`,'◉','تسميع'],['data-sheet="set"','⚙','إعدادات']].map(b=>`<button ${b[0]}><i>${b[1]}</i>${b[2]}</button>`).join('')}`;
d.querySelector('#go').innerHTML=`<div class="row tabs"><button class="btn on" data-tab="ts">السور</button><button class="btn" data-tab="tj">الأجزاء</button><input id="jp" type="number" min="1" max="604" placeholder="رقم الصفحة"></div><div id="ts" class="idx">${Q.map((s,i)=>`<a class="btn ${i+1==first?'on':''}" href="#p/${pageOf(i+1,1)}"><small>${i+1}</small> ${s[0]}</a>`).join('')}</div><div id="tj" class="idx" hidden>${JZ.map((p,i)=>`<a class="btn" href="#p/${p}">الجزء ${i+1}</a>`).join('')}</div>`;
d.querySelector('#act .row').insertAdjacentHTML('beforeend','<button class="btn" data-do="x">✕</button>');
return d.innerHTML})(mushaf);
// ===== التنبيهات =====
const NAMES={0:'صلاة الفجر',1:'صلاة الظهر',2:'صلاة العصر',3:'صلاة المغرب',4:'صلاة العشاء',am:'أذكار الصباح',pm:'أذكار المساء',w:'ورد القرآن والمراجعة'};
let al=get('alerts',{});
function alerts(){modal(`<h2>التنبيهات</h2><p>حدد الوقت لكل تذكير، واتركه فارغاً لإيقافه. تعمل ما دام التطبيق مفتوحاً أو في الخلفية.</p>${Object.entries(NAMES).map(([k,n])=>`<label class="al">${n}<input type="time" data-al="${k}" value="${al[k]||''}"></label>`).join('')}`);
$('#modal').onchange=e=>{al[e.target.dataset.al]=e.target.value;set('alerts',al);if(window.Notification&&Notification.permission=='default')Notification.requestPermission()}}
function tick(){const t=new Date().toTimeString().slice(0,5),sent=get('sent',{});for(const[k,v]of Object.entries(al)){if(!v||v>t||sent[k]==key())continue;
const late=(parseInt(t)*60+ +t.slice(3))-(parseInt(v)*60+ +v.slice(3));sent[k]=key();set('sent',sent);if(late>15)continue;
const msg='حان وقت '+NAMES[k];modal(`<i class="medal">🔔</i><h2>${msg}</h2>`);if(window.Notification?.permission=='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification('ن',{body:msg,icon:'icon-192.png',tag:k,dir:'rtl'}))}}
setInterval(tick,20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
home=(base=>()=>base().replace('<section class="hero">','<section class="hero"><img class="logo" src="icon-192.png" alt="">').replace('data-do="remind">','data-do="alerts">🔔 التنبيهات</button><button class="btn" data-do="remind">'))(home);
const prev=app.onclick;app.onclick=e=>{const b=e.target.closest('button'),d=b?.dataset||{};
if(d.do=='alerts')return alerts();
if(d.tab){['ts','tj'].forEach(i=>$('#'+i).hidden=i!=d.tab);document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x==b));return}
if(d.do=='x'){$('#act').hidden=true;return fit()}
if(d.reset){const h=today().dh;Object.keys(h).filter(k=>k=='top'||k.startsWith(d.reset+'-')||k.startsWith(d.reset)).forEach(k=>delete h[k]);set('act',act);render(true);return toast('تم تصفير العدادات')}
prev(e);if(e.target.closest('.v'))fit()};
const r1=render;render=k=>{r1(k);if($('.leaf'))document.fonts.load('24px Q','بسم').then(fit)};
onhashchange=render;render();
