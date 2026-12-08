// مواقيت الصلاة: تُحسب على الجهاز بمكتبة adhan (تعمل دون إنترنت)
const CITIES={'عمّان':[31.9539,35.9106],'الزرقاء':[32.0728,36.0880],'إربد':[32.5556,35.85],'العقبة':[29.532,35.0063],'القدس':[31.7683,35.2137],'مكة المكرمة':[21.3891,39.8579],'المدينة المنورة':[24.5247,39.5692],'الرياض':[24.7136,46.6753],'القاهرة':[30.0444,31.2357]};
const METHODS={auto:'تلقائي',jo:'الأوقاف الأردنية',mwl:'رابطة العالم الإسلامي',mk:'أم القرى',eg:'الهيئة المصرية'};
let loc=get('loc',{lat:31.9539,lng:35.9106,name:'عمّان (افتراضي)'}),method=get('method','auto'),notify=get('adhanOn',true);
const inBox=(a,b,c,d)=>loc.lat>a&&loc.lat<b&&loc.lng>c&&loc.lng<d;
function times(date=new Date()){let m=method;if(m=='auto')m=inBox(29.1,33.4,35.55,39.3)||inBox(31.9,32.7,35.5,35.6)?'jo':inBox(16,29.1,36,55)?'mk':inBox(22,31.7,25,34.9)?'eg':'mwl';
const C=adhan.CalculationMethod;let p;if(m=='jo'){p=C.Other();p.fajrAngle=18;p.ishaAngle=18;p.adjustments.maghrib=5}else p=m=='mk'?C.UmmAlQura():m=='eg'?C.Egyptian():C.MuslimWorldLeague();
const t=new adhan.PrayerTimes(new adhan.Coordinates(loc.lat,loc.lng),date,p);return[t.fajr,t.dhuhr,t.asr,t.maghrib,t.isha]}
const hm=d=>d.toLocaleTimeString('ar-JO',{hour:'numeric',minute:'2-digit'});
function next(){const now=new Date(),t=times(),i=t.findIndex(x=>x>now);if(i>=0)return[i,t[i]];const d=new Date();d.setDate(d.getDate()+1);return[0,times(d)[0]]}
const remain=d=>{const s=Math.max(0,Math.floor((d-Date.now())/1000));return[s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':')};
function card(){const[i,at]=next(),t=times();return `<section class="times"><div class="row"><div><small>الصلاة القادمة</small><h2>${P[i]} ${hm(at)}</h2></div><b id="count" dir="ltr">${remain(at)}</b></div><div class="five">${t.map((x,j)=>`<div class="${j==i?'on':''}"><small>${P[j]}</small><b>${hm(x)}</b></div>`).join('')}</div><div class="row"><span>📍 ${loc.name}</span><button class="btn" data-do="place">الموقع والإعدادات</button></div></section>`}
function locate(){if(!navigator.geolocation)return toast('المتصفح لا يدعم تحديد الموقع');navigator.geolocation.getCurrentPosition(r=>{loc={lat:r.coords.latitude,lng:r.coords.longitude,name:'موقعك الحالي'};set('loc',loc);render(true);toast('تم تحديث المواقيت حسب موقعك');$('#modal')?.remove()},()=>toast('لم يُسمح بالموقع، اختر مدينتك'),{timeout:10000})}
function place(){modal(`<h2>المواقيت والأذان</h2><button class="btn on" data-g>📍 حدد موقعي تلقائياً</button><label class="al">المدينة<select id="city"><option value="">اختر</option>${Object.keys(CITIES).map(c=>`<option>${c}</option>`).join('')}</select></label><label class="al">طريقة الحساب<select id="meth">${Object.entries(METHODS).map(([k,v])=>`<option value="${k}" ${k==method?'selected':''}>${v}</option>`).join('')}</select></label><label class="al">إشعار دخول الوقت<input type="checkbox" id="non" ${notify?'checked':''}></label><button class="btn" data-p>السماح بالإشعارات</button><button class="btn" data-ics>تنبيهات 30 يوماً في تقويم الهاتف</button><br>`);
const m=$('#modal'),close=m.onclick;m.onclick=e=>{const d=e.target.dataset;if('g'in d)return locate();if('p'in d)return window.Notification?Notification.requestPermission().then(r=>toast(r=='granted'?'تم تفعيل الإشعارات':'الإشعارات غير مسموحة')):toast('ثبّت التطبيق على الشاشة الرئيسية أولاً');if('ics'in d)return exportIcs();close(e)};
m.onchange=e=>{const t=e.target;if(t.id=='city'&&t.value){const[lat,lng]=CITIES[t.value];loc={lat,lng,name:t.value};set('loc',loc)}if(t.id=='meth')set('method',method=t.value);if(t.id=='non')set('adhanOn',notify=t.checked);render(true)}}
function exportIcs(){const z=d=>d.toISOString().replace(/[-:]|\.\d+/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//noon//AR'];for(let n=0;n<30;n++){const d=new Date();d.setDate(d.getDate()+n);times(d).forEach((t,i)=>L.push('BEGIN:VEVENT',`UID:noon-${key(d)}-${i}`,'DTSTAMP:'+z(new Date()),'DTSTART:'+z(t),'DURATION:PT10M','SUMMARY:حان وقت صلاة '+P[i],'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+P[i],'TRIGGER:PT0M','END:VALARM','END:VEVENT'))}L.push('END:VCALENDAR');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));a.download='noon-prayers.ics';a.click()}
function watch(){const el=$('#count');if(el){const[,at]=next();if(el.textContent=='00:00:00')render(true);else el.textContent=remain(at)}
if(!notify)return;const sent=get('adhanSent',{});times().forEach((t,i)=>{const late=Date.now()-t,id=key()+'-'+i;if(late<0||late>600000||sent.id==id)return;set('adhanSent',{id});const msg='حان الآن وقت صلاة '+P[i];modal(`<i class="medal">🕌</i><h2>${msg}</h2><p>${hm(t)}</p>`);navigator.vibrate?.([300,150,300]);if(window.Notification?.permission=='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification(msg,{body:loc.name,icon:'icon-192.png',tag:id,dir:'rtl',vibrate:[300,150,300]}))})}
// المواقيت الآلية تغني عن إدخال أوقات الصلوات يدوياً
for(let i=0;i<5;i++){delete NAMES[i];delete al[i]}set('alerts',al);
home=(base=>()=>base().replace('<blockquote',card()+'<blockquote'))(home);
const oldPrayers=prayers;prayers=()=>card()+oldPrayers();
const prevClick=app.onclick;app.onclick=e=>e.target.closest('[data-do="place"]')?place():prevClick(e);
setInterval(watch,1000);render();watch();
// طلب الموقع تلقائياً في أول مرة
if(!get('asked')){set('asked',1);setTimeout(locate,2600)}
