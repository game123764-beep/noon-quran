const $=s=>document.querySelector(s),app=$('#app'),P=['الفجر','الظهر','العصر','المغرب','العشاء'];
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('n-'+k))??d}catch{return d}},set=(k,v)=>localStorage.setItem('n-'+k,JSON.stringify(v));
// التاريخ المحلي (وليس UTC)
const key=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const after=n=>{const d=new Date();d.setDate(d.getDate()+n);return key(d)};
const party=()=>{for(let i=0;i<24;i++){const e=document.createElement('b');e.className='fx';e.textContent='✦';e.style.cssText=`right:${Math.random()*100}vw;animation-delay:${Math.random()/2}s`;document.body.append(e);setTimeout(()=>e.remove(),2200)}};
const toast=t=>{$('#toast').textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').textContent='',2500)};
let Q,month=new Date(),sel=key(),hide=false,cur=null;
let log=get('prayers',{}),mem=get('mem',{}),fav=get('fav',[]),act=get('act',{}),opt=get('opt',{rec:'ar.alafasy',rep:1,goal:5,fs:28});
// ترحيل سجل النسخة السابقة
Object.keys(localStorage).filter(k=>k.startsWith('prayers-')).forEach(k=>{try{const d=k.slice(8);log[d]??={};JSON.parse(localStorage[k]).forEach(n=>log[d][P.indexOf(n)]??='y');localStorage.removeItem(k);set('prayers',log)}catch{}});
const today=()=>act[key()]??={read:[],dh:{}};
const count=d=>Object.values(log[d]||{}).filter(Boolean).length;
const streak=()=>{let n=0,i=count(key())==5?0:-1;while(count(after(i))==5){n++;i--}return n};
const global=(s,a)=>Q.slice(0,s-1).reduce((t,x)=>t+x[1].length,0)+a;
const BAS=()=>Q[0][1][0];

function home(){const t=today(),p=count(key()),r=t.read.length,last=get('last'),due=Object.keys(mem).filter(k=>mem[k].due<=key()).length,
dh=Object.values(t.dh).reduce((x,y)=>x+y,0),pc=Math.round((p/5+Math.min(r/opt.goal,1)+Math.min(dh/100,1))/3*100),
reads=Object.values(act).reduce((x,d)=>x+d.read.length,0),prs=Object.keys(log).reduce((x,d)=>x+count(d),0),done=Object.values(mem).reduce((x,m)=>x+m.step,0),
pts=prs*10+reads*2+done*5,st=streak(),
[vs,va]=[[13,28],[2,152],[94,5],[29,69],[54,17],[20,114],[2,286]][new Date().getDay()],
week=[-6,-5,-4,-3,-2,-1,0].map(i=>{const d=after(i);return `<div><span style="height:${count(d)*18+4}px"></span><small>${new Date(d+'T12:00').toLocaleDateString('ar-JO',{weekday:'short'})}</small></div>`}).join(''),
badges=[['🌱','أول صلاة مسجلة',prs,1],['🕌','يوم كامل',Object.keys(log).some(d=>count(d)==5)?1:0,1],['🔥','7 أيام متتالية',st,7],['📖','قراءة 100 آية',reads,100],['🧠','10 مراجعات متقنة',done,10],['🏆','1000 نقطة',pts,1000]];
return `<section class="hero"><div class="ring" style="--p:${pc}"><b>${pc}%</b></div><div><h1>${pc==100?'أتممت يومك، تقبّل الله':pc?'أحسنت، واصل':'ابدأ بخطوة صغيرة'}</h1><div class="chips"><span>المستوى ${Math.floor(pts/200)+1}</span><span>${pts} نقطة</span><span>🔥 ${st} يوم</span></div></div></section>
<blockquote class="card"><div class="q">${Q[vs-1][1][va-1]}</div><small>سورة ${Q[vs-1][0]}، الآية ${va}</small></blockquote>
<h2>مهام اليوم</h2><div class="grid">${[['#prayers','☾','الصلوات',p,5],['#s/'+(last?last.join('/'):1),'۞','ورد القرآن',r,opt.goal],['#adhkar','✦','الأذكار',dh,100],['#memorize','✎','المراجعة',due?0:1,1]].map(x=>`<a class="card task ${x[3]>=x[4]?'full':''}" href="${x[0]}"><i>${x[1]}</i><b>${x[2]}</b><small>${x[2]=='المراجعة'?(due?due+' آية مستحقة':'لا شيء مستحق'):Math.min(x[3],x[4])+' من '+x[4]}</small><progress max="${x[4]}" value="${x[3]}"></progress></a>`).join('')}</div>
<h2>صلواتك هذا الأسبوع</h2><div class="card week">${week}</div>
<h2>أوسمتك</h2><div class="grid badges">${badges.map(b=>`<div class="card ${b[2]>=b[3]?'':'locked'}"><i>${b[0]}</i><b>${b[1]}</b><progress max="${b[3]}" value="${b[2]}"></progress></div>`).join('')}</div>
<div class="row"><a class="btn" href="#fav">المفضلة (${fav.length})</a><label>وردي اليومي: <input id="goal" type="number" min="1" value="${opt.goal}" style="width:80px"></label></div>`}

function list(){return `<h1>المصحف الشريف</h1><input id="find" placeholder="ابحث باسم السورة أو رقمها" style="width:100%"><div class="grid">${Q.map((s,i)=>`<a class="card sura" data-n="${s[0]} ${i+1}" href="#s/${i+1}"><span class="q">${s[0]}</span><br>${i+1}، آياتها ${s[1].length}</a>`).join('')}</div>`}

const ayah=(s,a,head)=>{const k=s+':'+a;return `<article class="ayah" id="a${s}-${a}" data-k="${k}">${head?`<small>سورة ${Q[s-1][0]}</small>`:''}<div class="q">${Q[s-1][1][a-1]} ﴿${a.toLocaleString('ar-EG')}﴾</div><div class="row"><button class="btn" data-do="play">استماع</button><button class="btn" data-do="taf">تفسير</button><button class="btn" data-do="read">${today().read.includes(k)?'قرأتها ✓':'قرأتها'}</button><button class="btn ${mem[k]?'on':''}" data-do="mem">${mem[k]?'في خطة الحفظ':'احفظها'}</button><button class="btn ${fav.includes(k)?'on':''}" data-do="fav">مفضلة</button></div><p class="taf" hidden></p></article>`};

const tools=()=>`<div class="row"><select id="rec">${[['ar.alafasy','مشاري العفاسي'],['ar.husary','محمود الحصري'],['ar.minshawi','المنشاوي'],['ar.abdurrahmaansudais','السديس']].map(r=>`<option value="${r[0]}" ${opt.rec==r[0]?'selected':''}>${r[1]}</option>`).join('')}</select><select id="rep">${[1,3,5,10].map(n=>`<option value="${n}" ${opt.rep==n?'selected':''}>تكرار ${n}</option>`).join('')}</select><button class="btn" data-do="small">أ−</button><button class="btn" data-do="big">أ+</button><button class="btn ${hide?'on':''}" data-do="hide">وضع التسميع</button></div>`;

function sura(s){const x=Q[s-1];return `<h1>سورة ${x[0]}</h1>${tools()}${s!=1&&s!=9?`<p class="q" style="text-align:center">${BAS()}</p>`:''}${x[1].map((_,i)=>ayah(s,i+1)).join('')}<div class="row">${s>1?`<a class="btn" href="#s/${s-1}">السورة السابقة</a>`:''}${s<114?`<a class="btn" href="#s/${s+1}">السورة التالية</a>`:''}</div>`}

function memorize(){const all=Object.keys(mem),due=all.filter(k=>mem[k].due<=key());
return `<h1>الحفظ والمراجعة</h1><p>استمع للآية مكررة، ثم فعّل وضع التسميع واضغط على النص لتتحقق. تعود إليك بعد 1 ثم 3 ثم 7 ثم 14 ثم 30 يوماً.</p>${tools()}<h2>مستحقة اليوم (${due.length})</h2>${due.map(k=>ayah(...k.split(':').map(Number),1).replace('</p></article>','</p><div class="row"><button class="btn on" data-do="ok">أتقنتها</button><button class="btn" data-do="again">أحتاج إعادة</button></div></article>')).join('')||'<p>لا شيء الآن. أضف آيات من المصحف بزر «احفظها».</p>'}<h2>خطتي (${all.length})</h2><div class="row">${all.map(k=>{const[s,a]=k.split(':');return `<a class="btn" href="#s/${s}/${a}">${Q[s-1][0]} ${a}</a>`}).join('')}</div>`}

function prayers(){const y=month.getFullYear(),m=month.getMonth(),n=new Date(y,m+1,0).getDate();let c='أحد,إثنين,ثلاثاء,أربعاء,خميس,جمعة,سبت'.split(',').map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay()),M=0,H=0;
for(let i=1;i<=n;i++){const d=key(new Date(y,m,i)),v=log[d]||{};Object.values(v).forEach(x=>{if(x=='m')M++;else if(x)H++});c+=`<button data-day="${d}" class="${d==sel?'sel':''}" ${d>key()?'disabled':''}>${i}<span class="dots">${P.map((_,j)=>`<i class="${v[j]||''}"></i>`).join('')}</span></button>`}
return `<h1>تقويم صلواتي</h1><div class="row"><button class="btn" data-mo="-1">الشهر السابق</button><b>${month.toLocaleDateString('ar-JO',{month:'long',year:'numeric'})}</b><button class="btn" data-mo="1">الشهر التالي</button></div><div class="cal">${c}</div><p>هذا الشهر: ${M} في المسجد، ${H} في البيت أو دون تحديد. النقطة الداكنة للمسجد والذهبية لغيره.</p><div class="card"><h2>${sel}</h2>${P.map((p,j)=>`<div class="row"><b style="width:70px">${p}</b>${[['m','بالمسجد'],['h','بالبيت']].map(o=>`<button class="btn ${log[sel]?.[j]==o[0]?'on':''}" data-pr="${j}${o[0]}">${o[1]}</button>`).join('')}</div>`).join('')}</div>`}

function adhkar(tab='am'){const q=(s)=>Q[s-1][1].join(' ۝ '),
base=[[Q[1][1][254],1,1],[q(112),3],[q(113),3],[q(114),3]],
day=[...base,['بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',3],['رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',3],['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',100],['أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',100]],
L={am:day,pm:day,sl:[['أَسْتَغْفِرُ اللَّهَ',3],['اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ',1],[Q[1][1][254],1],['سُبْحَانَ اللَّهِ',33],['الْحَمْدُ لِلَّهِ',33],['اللَّهُ أَكْبَرُ',33],['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',1]]};
return `<h1>الأذكار</h1><div class="row">${[['am','الصباح'],['pm','المساء'],['sl','بعد الصلاة']].map(t=>`<a class="btn ${tab==t[0]?'on':''}" href="#adhkar/${t[0]}">${t[1]}</a>`).join('')}<button class="btn" data-reset="${tab}">تصفير العدّاد</button></div>${L[tab].map((d,i)=>{const c=today().dh[tab+i]||0;return `<button class="card dhikr ${c>=d[1]?'done':''}" data-dh="${tab+i}" data-max="${d[1]}"><span class="q">${d[0]}</span><br><b>${c} من ${d[1]}</b></button>`}).join('')}`}

function render(keep){const[v,a,b]=location.hash.slice(1).split('/'),y=scrollY;
app.innerHTML=v=='quran'?list():v=='s'&&Q[a-1]?sura(+a):v=='memorize'?memorize():v=='prayers'?prayers():v=='adhkar'?adhkar(a):v=='fav'?'<h1>المفضلة</h1>'+tools()+(fav.map(k=>ayah(...k.split(':').map(Number),1)).join('')||'<p>أضف آية بزر «مفضلة».</p>'):home();
app.classList.toggle('hide',hide);app.style.setProperty('--fs',opt.fs+'px');
document.querySelectorAll('nav a').forEach(l=>l.classList.toggle('on',l.hash=='#'+(v=='s'?'quran':v||'home')));
if(keep===true)scrollTo(0,y);else{scrollTo(0,0);if(b)$(`#a${a}-${b}`)?.scrollIntoView()}mark()}

const audio=new Audio();let left=1;
function mark(){document.querySelectorAll('.ayah').forEach(e=>e.classList.toggle('playing',e.dataset.k==cur))}
function play(k){const[s,a]=k.split(':').map(Number);cur=k;left=+opt.rep;set('last',[s,a]);audio.src=`https://cdn.islamic.network/quran/audio/128/${opt.rec}/${global(s,a)}.mp3`;audio.play().catch(()=>toast('تعذّر التشغيل. تحقق من الاتصال'));$('#player').hidden=false;$('#now').textContent=`${Q[s-1][0]}، الآية ${a}`;$('#pp').textContent='إيقاف مؤقت';mark()}
audio.onended=()=>{if(--left>0)return audio.play();const[s,a]=cur.split(':').map(Number),n=$(`[data-k="${cur}"]`)?.nextElementSibling;if(n?.dataset.k){play(n.dataset.k);n.scrollIntoView({block:'center',behavior:'smooth'})}};
audio.onerror=()=>toast('تعذّر تحميل التلاوة، جرّب قارئاً آخر');
$('#pp').onclick=e=>{audio.paused?audio.play():audio.pause();e.target.textContent=audio.paused?'متابعة':'إيقاف مؤقت'};
$('#stop').onclick=()=>{audio.pause();cur=null;$('#player').hidden=true;mark()};

async function tafsir(k,p){p.hidden=!p.hidden;if(p.hidden||p.dataset.ok)return;p.textContent='جارٍ جلب التفسير…';try{const r=await(await fetch(`https://api.alquran.cloud/v1/ayah/${k}/ar.muyassar`)).json();if(r.code!=200)throw 0;p.textContent=r.data.text+' (التفسير الميسر)';p.dataset.ok=1}catch{p.textContent='تعذّر جلب التفسير. اتصل بالإنترنت ثم اضغط «تفسير» مرتين.'}}

app.onclick=e=>{if(e.target.matches('.hide .ayah .q'))return e.target.classList.toggle('show');
const b=e.target.closest('button');if(!b)return;const d=b.dataset,k=b.closest('.ayah')?.dataset.k;
if(d.do=='play')return play(k);
if(d.do=='taf')return tafsir(k,b.closest('.ayah').querySelector('.taf'));
if(d.do=='read'){const r=today().read;if(!r.includes(k)){r.push(k);if(r.length==opt.goal)party(),toast('أتممت ورد اليوم، بارك الله فيك')}set('last',k.split(':').map(Number))}
if(d.do=='mem'){mem[k]?delete mem[k]:mem[k]={step:0,due:key()}}
if(d.do=='ok'){const s=mem[k].step;mem[k]={step:s+1,due:after([1,3,7,14,30][Math.min(s,4)])};toast('أحسنت، ثبّتها الله في صدرك')}
if(d.do=='again'){mem[k]={step:0,due:key()};play(k)}
if(d.do=='fav')fav=fav.includes(k)?fav.filter(x=>x!=k):[...fav,k];
if(d.do=='hide')hide=!hide;
if(d.do=='big')opt.fs=Math.min(44,opt.fs+3);if(d.do=='small')opt.fs=Math.max(22,opt.fs-3);
if(d.day)sel=d.day;
if(d.mo)month=new Date(month.getFullYear(),month.getMonth()+ +d.mo,1);
if(d.pr){const j=d.pr[0],v=d.pr[1];log[sel]??={};log[sel][j]=log[sel][j]==v?'':v;if(count(sel)==5)party(),toast('اكتملت الصلوات الخمس، تقبّل الله')}
if(d.dh){const h=today().dh;h[d.dh]=Math.min(+d.max,(h[d.dh]||0)+1);navigator.vibrate?.(15)}
if(d.reset)Object.keys(today().dh).filter(x=>x.startsWith(d.reset)).forEach(x=>delete today().dh[x]);
set('prayers',log);set('mem',mem);set('fav',fav);set('act',act);set('opt',opt);render(true)};
app.onchange=e=>{const t=e.target;if(['rec','rep','goal'].includes(t.id)){opt[t.id]=t.id=='rec'?t.value:Math.max(1,+t.value||1);set('opt',opt);if(t.id=='goal')render(true)}};
app.oninput=e=>{if(e.target.id=='find')document.querySelectorAll('.sura').forEach(c=>{const n=s=>s.replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا');c.hidden=!n(c.dataset.n).includes(n(e.target.value.trim()))})};
$('#theme').onclick=()=>set('dark',document.documentElement.classList.toggle('dark'));
if(get('dark'))document.documentElement.classList.add('dark');
if(window.QURAN){Q=window.QURAN;onhashchange=render;render()}else app.textContent='ملف quran.js غير موجود. ارفعه بجانب index.html.';
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
