let pages=get('khatma',[]),plan=get('plan',30);
const AR=x=>x.toLocaleString('ar-EG');
mushaf=(base=>n=>{const d=document.createElement('div');d.innerHTML=base(n);const q=s=>d.querySelector(s),rows=d.querySelectorAll(':scope>.row');
return `<div class="bar"><button class="btn on" data-do="playpage">▶ استماع</button><button class="btn" data-do="pagetaf">تفسير</button><button class="btn" data-sheet="go">الفهرس</button><button class="btn" data-sheet="set">⚙</button></div>
<div class="sheet" id="go" hidden>${rows[0].outerHTML}</div><div class="sheet" id="set" hidden>${rows[1].outerHTML}<div class="row"><button class="btn" data-do="fit">ملاءمة الصفحة للشاشة</button>${rows[3].innerHTML}</div></div>
${q('.leaf').outerHTML}
<div class="turn">${n<604?`<a class="btn" href="#p/${n+1}">التالية</a>`:'<span></span>'}<button class="btn ${pages.includes(n)?'on':''}" data-do="readpage">${pages.includes(n)?'قرأتها ✓':'أتممت قراءتها'}</button>${n>1?`<a class="btn" href="#p/${n-1}">السابقة</a>`:'<span></span>'}</div>
${q('#act').outerHTML}<div class="sheet" id="tafs" hidden></div>`})(mushaf);
function fit(){const t=$('.text');if(!t||opt.fit===false)return;const box=$('.leaf .body')||t;let lo=14,hi=40;while(lo<hi){const m=Math.ceil((lo+hi)/2);t.style.fontSize=m+'px';t.scrollHeight<=t.clientHeight+1?lo=m:hi=m-1}t.style.fontSize=lo+'px'}
async function pageTafsir(){const s=$('#tafs'),n=page;s.hidden=false;const x='<button class="btn" data-do="close">إغلاق</button>';s.innerHTML=x+'<p>جارٍ جلب التفسير…</p>';try{const r=await(await fetch(`https://api.alquran.cloud/v1/page/${n}/ar.muyassar`)).json();if(r.code!=200)throw 0;s.innerHTML=x+'<h2>التفسير الميسر</h2>'+r.data.ayahs.map(v=>`<p><b>${v.surah.name}، ${AR(v.numberInSurah)}</b><br>${v.text}</p>`).join('')}catch{s.innerHTML=x+'<p>تعذّر جلب التفسير. تحقق من الإنترنت.</p>'}}
const run=f=>{let best=0,r=0,prev='';Object.keys({...log,...act}).sort().filter(f).forEach(d=>{const p=new Date(prev+'T12:00');p.setDate(p.getDate()+1);r=prev&&key(p)==d?r+1:1;best=Math.max(best,r);prev=d});return best};
function allBadges(){const L=Object.values(log).flatMap(v=>Object.values(v)),prs=L.filter(Boolean).length,mq=L.filter(x=>x=='m').length,reads=Object.values(act).reduce((s,d)=>s+d.read.length,0),done=Object.values(mem).reduce((s,m)=>s+m.step,0),
dz=d=>Object.values(act[d]?.dh||{}).reduce((s,x)=>s+x,0)>=100,fj=run(d=>log[d]?.[0]=='m'),full=run(d=>count(d)==5);
const out=[];const add=(icon,title,how,val,levels)=>levels.forEach(([g,name])=>out.push([icon,name,how.replace('#',g),val,g]));
add('🌱',0,'سجّل # صلاة',prs,[[1,'البداية'],[25,'خطى ثابتة'],[100,'المئة المباركة'],[500,'المحافظ'],[1000,'عماد الدين']]);
add('🕌',0,'صلِّ # صلاة في المسجد',mq,[[1,'أول خطوة للمسجد'],[10,'محب المسجد'],[50,'رواد المساجد'],[200,'قلب معلّق بالمساجد']]);
add('🌅',0,'الفجر في المسجد # أيام متتالية',fj,[[5,'من رجال الفجر'],[15,'فارس الفجر'],[40,'أربعون الفجر']]);
add('🔥',0,'الصلوات الخمس # أيام متتالية',full,[[1,'يوم تام'],[3,'ثلاثية الثبات'],[7,'أسبوع الثبات'],[30,'شهر الاستقامة'],[100,'مئة يوم']]);
add('📖',0,'اقرأ # آية',reads,[[10,'أول الغيث'],[100,'قارئ'],[1000,'صاحب الورد'],[6236,'ختمة بالآيات']]);
add('📄',0,'أتمّ # صفحة من المصحف',pages.length,[[1,'الصفحة الأولى'],[20,'جزء مبارك'],[100,'مئة صفحة'],[302,'نصف الطريق'],[604,'خاتم القرآن']]);
add('🧠',0,'أتقن # مراجعة',done,[[1,'أول إتقان'],[10,'المراجع'],[50,'المثبّت'],[200,'المتقن']]);
add('📿',0,'100 ذكر يومياً # أيام متتالية',run(dz),[[1,'لسان ذاكر'],[7,'أسبوع الذكر'],[30,'الذاكرون']]);
return out}
let all=false;
home=(base=>()=>{const d=document.createElement('div');d.innerHTML=base();BADGES=allBadges();
const got=BADGES.filter(b=>b[3]>=b[4]).length,next=BADGES.filter(b=>b[3]<b[4]).sort((x,y)=>y[3]/y[4]-x[3]/x[4]),shown=all?BADGES:[...BADGES.filter(b=>b[3]>=b[4]).slice(-3),...next.slice(0,6)];
d.querySelector('.badges').innerHTML=shown.map(b=>`<button class="card ${b[3]>=b[4]?'earned':'locked'}" data-badge="${BADGES.indexOf(b)}"><i>${b[0]}</i><b>${b[1]}</b><progress max="${b[4]}" value="${b[3]}"></progress></button>`).join('');
const per=Math.ceil((604-pages.length)/plan);
d.querySelector('.badges').insertAdjacentHTML('afterend',`<button class="btn" data-do="all">${all?'عرض أقل':`كل الأوسمة (${got} من ${BADGES.length})`}</button>`);
d.querySelector('blockquote').insertAdjacentHTML('afterend',`${next[0]?`<div class="card goal">🎯 أقرب وسام: <b>${next[0][1]}</b>، بقي ${next[0][4]-next[0][3]}</div>`:''}<div class="card"><b>خطة الختمة</b><progress max="604" value="${pages.length}"></progress><div class="row"><span>${pages.length} من 604 صفحة، وردك ${per} يومياً لتختم في</span><select id="plan">${[30,60,90,180,365].map(x=>`<option ${x==plan?'selected':''}>${x}</option>`).join('')}</select><span>يوماً</span><a class="btn on" href="#p/${get('page',1)}">تابع</a></div></div><div class="row"><button class="btn" data-do="remind">⏰ أضف تذكيراً يومياً للتقويم</button></div>`);
return d.innerHTML})(home);
hadith=()=>`<h1>أحاديث من الصحيحين</h1><input id="hs" placeholder="ابحث في الأحاديث" style="width:100%">${Object.values(HD).map(h=>`<details class="card h"><summary>${h[2].replace(/[\u064B-\u065F]/g,'').split('"')[1]?.slice(0,70)||h[0]+' '+h[1]}</summary><p class="hd">${h[2]}</p><small>${h[0]}، رقم ${h[1]}</small></details>`).join('')}`;
app.addEventListener('input',e=>{if(e.target.id!='hs')return;const n=s=>s.replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا');document.querySelectorAll('.h').forEach(c=>c.hidden=!n(c.textContent).includes(n(e.target.value)))});
app.addEventListener('change',e=>{if(e.target.id=='plan'){plan=+e.target.value;set('plan',plan);render(true)}});
function remind(){const t=prompt('وقت التذكير اليومي (مثال 20:00)','20:00');if(!/^\d{1,2}:\d\d$/.test(t||''))return;const[h,m]=t.split(':'),s=key().replace(/-/g,'')+'T'+h.padStart(2,'0')+m+'00';const f=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//noon//AR','BEGIN:VEVENT','UID:noon-daily@noon','DTSTAMP:'+s,'DTSTART:'+s,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:ن: وردك وأذكارك وصلواتك','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:ن','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([f],{type:'text/calendar'}));l.download='noon.ics';l.click()}
const base=app.onclick;app.onclick=e=>{const b=e.target.closest('button'),d=b?.dataset||{};
if(d.sheet){const s=$('#'+d.sheet),h=s.hidden;document.querySelectorAll('.sheet').forEach(x=>x.hidden=true);s.hidden=!h;return}
if(d.do=='close')return $('#tafs').hidden=true;if(d.do=='pagetaf')return pageTafsir();if(d.do=='remind')return remind();
if(d.do=='all'){all=!all;return render(true)}
if(d.do=='fit'){opt.fit=true;set('opt',opt);return fit()}
if(d.do=='big'||d.do=='small'){opt.fit=false;opt.fs=parseInt(getComputedStyle($('.text')).fontSize)}
if(d.do=='readpage'&&!pages.includes(page)){pages.push(page);set('khatma',pages)}
base(e)};
install=()=>{if(ask){ask.prompt();ask=null;return}const ios=/iphone|ipad/i.test(navigator.userAgent);document.body.insertAdjacentHTML('beforeend',`<div class="sheet" id="how" onclick="this.remove()"><img src="icon-192.png" width="80" alt=""><h2>ثبّت «ن» على هاتفك</h2><p>${ios?'افتح الموقع في Safari، اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».':'افتح الموقع في Chrome، اضغط ⋮ ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}</p><button class="btn on">حسناً</button></div>`)};
const r0=render;render=k=>{r0(k);const v=location.hash.slice(1).split('/')[0];document.body.classList.toggle('reading',['p','s','quran'].includes(v));if(k!==true){app.classList.remove('in');void app.offsetWidth;app.classList.add('in')}if(document.body.classList.contains('reading'))document.fonts.ready.then(fit)};
onhashchange=render;addEventListener('resize',fit);app.style.visibility='';render();
setTimeout(()=>$('#splash')?.remove(),2400);
