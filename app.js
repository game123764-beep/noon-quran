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

let BADGES=[];
const fajr=()=>{let best=0,run=0,prev='';Object.keys(log).filter(d=>log[d][0]=='m').sort().forEach(d=>{const p=new Date(prev+'T12:00');p.setDate(p.getDate()+1);run=prev&&key(p)==d?run+1:1;best=Math.max(best,run);prev=d});return best};
let showBadge=i=>{const b=BADGES[i];alert(`${b[0]} ${b[1]}\n${b[2]}\nتقدمك: ${Math.min(b[3],b[4])} من ${b[4]}`)};
function home(){const t=today(),p=count(key()),r=t.read.length,last=get('last'),due=Object.keys(mem).filter(k=>mem[k].due<=key()).length,
dh=Object.values(t.dh).reduce((x,y)=>x+y,0),pc=Math.round((p/5+Math.min(r/opt.goal,1)+Math.min(dh/100,1))/3*100),
reads=Object.values(act).reduce((x,d)=>x+d.read.length,0),prs=Object.keys(log).reduce((x,d)=>x+count(d),0),done=Object.values(mem).reduce((x,m)=>x+m.step,0),
pts=prs*10+reads*2+done*5,st=streak(),
[vs,va]=[[13,28],[2,152],[94,5],[29,69],[54,17],[20,114],[2,286]][new Date().getDay()],
week=[-6,-5,-4,-3,-2,-1,0].map(i=>{const d=after(i);return `<div><span style="height:${count(d)*18+4}px"></span><small>${new Date(d+'T12:00').toLocaleDateString('ar-JO',{weekday:'short'})}</small></div>`}).join(''),
badges=BADGES=[['🌱','البداية','سجّل أول صلاة',prs,1],['🌅','من رجال الفجر','صلِّ الفجر في المسجد 5 أيام متتالية',fajr(),5],['🕌','يوم تام','سجّل الصلوات الخمس في يوم واحد',Object.keys(log).some(d=>count(d)==5)?1:0,1],['🔥','أسبوع الثبات','الصلوات الخمس 7 أيام متتالية',st,7],['📖','قارئ','سجّل قراءة 100 آية',reads,100],['📚','صاحب الورد','سجّل قراءة 1000 آية',reads,1000],['🧠','الحافظ المراجع','أتقن 10 مراجعات',done,10],['🏆','الهمة العالية','اجمع 1000 نقطة',pts,1000]];
return `<section class="hero"><div class="ring" style="--p:${pc}"><b>${pc}%</b></div><div><h1>${pc==100?'أتممت يومك، تقبّل الله':pc?'أحسنت، واصل':'ابدأ بخطوة صغيرة'}</h1><div class="chips"><span>المستوى ${Math.floor(pts/200)+1}</span><span>${pts} نقطة</span><span>🔥 ${st} يوم</span></div></div></section>
<blockquote class="card"><div class="q">${Q[vs-1][1][va-1]}</div><small>سورة ${Q[vs-1][0]}، الآية ${va}</small></blockquote>
<h2>مهام اليوم</h2><div class="grid">${[['#prayers','☾','الصلوات',p,5],['#s/'+(last?last.join('/'):1),'۞','ورد القرآن',r,opt.goal],['#adhkar','✦','الأذكار',dh,100],['#memorize','✎','المراجعة',due?0:1,1]].map(x=>`<a class="card task ${x[3]>=x[4]?'full':''}" href="${x[0]}"><i>${x[1]}</i><b>${x[2]}</b><small>${x[2]=='المراجعة'?(due?due+' آية مستحقة':'لا شيء مستحق'):Math.min(x[3],x[4])+' من '+x[4]}</small><progress max="${x[4]}" value="${x[3]}"></progress></a>`).join('')}</div>
<h2>صلواتك هذا الأسبوع</h2><div class="card week">${week}</div>
<h2>أوسمتك</h2><div class="grid badges">${badges.map((b,i)=>`<button class="card ${b[3]>=b[4]?'earned':'locked'}" data-badge="${i}"><i>${b[0]}</i><b>${b[1]}</b><progress max="${b[4]}" value="${b[3]}"></progress></button>`).join('')}</div>
<div class="row"><button class="btn on" data-do="install">ثبّت على الهاتف</button><a class="btn" href="#fav">المفضلة (${fav.length})</a><label>وردي اليومي: <input id="goal" type="number" min="1" value="${opt.goal}" style="width:80px"></label></div>`}


const pageOf=(s,a)=>{let p=0;while(p<603&&(PG[p+1][0]<s||PG[p+1][0]==s&&PG[p+1][1]<=a))p++;return p+1};
const ayahs=n=>{let[s,a]=PG[n-1];const e=PG[n]||[115,1],r=[];while(s<e[0]||s==e[0]&&a<e[1]){r.push([s,a]);if(++a>Q[s-1][1].length){s++;a=1}}return r};
const juzOf=n=>JZ.filter(p=>p<=n).length,opts=(arr,first)=>`<option value="">${first}</option>`+arr.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');
const surahOpts=()=>opts(Q.map((s,i)=>[i+1,(i+1)+'. '+s[0]]),'السورة');
const RECS=[['Alafasy_128kbps','مشاري العفاسي'],['Ayman_Sowaid_64kbps','أيمن سويد'],['MaherAlMuaiqly128kbps','ماهر المعيقلي'],['Abdul_Basit_Murattal_192kbps','عبدالباسط عبدالصمد'],['Yasser_Ad-Dussary_128kbps','ياسر الدوسري'],['Husary_128kbps','الحصري'],['Minshawy_Murattal_128kbps','المنشاوي']];
if(!RECS.some(r=>r[0]==opt.rec))opt.rec=RECS[0][0];
// تحويل خطة الحفظ القديمة (بالآية) إلى صفحات
Object.keys(mem).filter(k=>/^\d/.test(k)).forEach(k=>{mem['p:'+pageOf(...k.split(':').map(Number))]=mem[k];delete mem[k]});
let page=1,pick=null;
function mushaf(n){page=n;const list=ayahs(n);set('page',n);set('last',list[0]);
const body=list.map(([s,v])=>{let h='';if(v==1)h=`<h3>سورة ${Q[s-1][0]}</h3>${s!=1&&s!=9?`<div class="bas">${BAS()}</div>`:''}`;return h+`<span class="v" data-k="${s}:${v}">${Q[s-1][1][v-1]} ﴿${v.toLocaleString('ar-EG')}﴾</span> `}).join('');
return `<div class="row jump"><select id="js">${surahOpts()}</select><select id="jj">${opts(JZ.map((p,i)=>[p,'الجزء '+(i+1)]),'الجزء')}</select><input id="jp" type="number" min="1" max="604" placeholder="صفحة"></div>
<div class="row"><select id="rec">${RECS.map(r=>`<option value="${r[0]}" ${opt.rec==r[0]?'selected':''}>${r[1]}</option>`).join('')}</select><select id="rep">${[1,3,5,10].map(x=>`<option value="${x}" ${opt.rep==x?'selected':''}>تكرار ${x}</option>`).join('')}</select><button class="btn" data-do="playpage">استمع للصفحة</button><button class="btn" data-do="small">أ−</button><button class="btn" data-do="big">أ+</button><button class="btn ${hide?'on':''}" data-do="hide">تسميع</button></div>
<article class="leaf"><header><span>سورة ${Q[list[0][0]-1][0]}</span><span>الجزء ${juzOf(n)}</span></header><div class="q text">${body}</div><footer>${n}</footer></article>
<div class="row turn">${n>1?`<a class="btn" href="#p/${n-1}">السابقة</a>`:'<span></span>'}${n<604?`<a class="btn on" href="#p/${n+1}">التالية</a>`:''}</div>
<div id="act" class="card" hidden><div class="row"><button class="btn" data-do="play">استمع من هنا</button><button class="btn" data-do="taf">تفسير</button><button class="btn" data-do="fav">مفضلة</button></div><p class="taf" hidden></p></div>
<div class="row"><button class="btn" data-do="readpage">قرأت الصفحة</button><button class="btn" data-add="p:${n}">احفظ الصفحة</button><button class="btn" data-add="s:${list[0][0]}">احفظ سورة ${Q[list[0][0]-1][0]}</button></div>`}
const name=k=>{const[t,n]=k.split(':');return t=='p'?'صفحة '+n:'سورة '+Q[n-1][0]},start=k=>{const[t,n]=k.split(':');return t=='p'?+n:pageOf(+n,1)};
function memorize(){const all=Object.keys(mem);return `<h1>الحفظ والمراجعة</h1><p>أضف سورة أو صفحة. افتحها وفعّل «تسميع»، ثم قيّم حفظك. تعود للمراجعة بعد 1 ثم 3 ثم 7 ثم 14 ثم 30 يوماً.</p><div class="row"><select id="ms">${surahOpts()}</select><input id="mp" type="number" min="1" max="604" placeholder="رقم الصفحة"></div>${all.map(k=>`<div class="card row"><b>${name(k)}</b><small>${mem[k].due<=key()?'مستحقة اليوم':'المراجعة '+mem[k].due}</small><a class="btn" href="#p/${start(k)}">افتح</a>${mem[k].due<=key()?`<button class="btn on" data-ok="${k}">أتقنتها</button>`:''}<button class="btn" data-del="${k}">حذف</button></div>`).join('')||'<p>خطتك فارغة.</p>'}`}
const favs=()=>'<h1>المفضلة</h1>'+(fav.map(k=>{const[s,v]=k.split(':').map(Number);return `<a class="card" href="#p/${pageOf(s,v)}"><span class="q">${Q[s-1][1][v-1]}</span><br><small>${Q[s-1][0]} ${v}</small></a>`}).join('')||'<p>اضغط على آية في المصحف ثم «مفضلة».</p>');
const proof=k=>{const h=HD[k];return `<details><summary>الدليل: ${h[0]} (${h[1]})</summary><p class="hd">${h[2]}</p></details>`};
let hadith=()=>'<h1>أحاديث من الصحيحين</h1><p>كل حديث بسنده ومتنه ورقمه.</p>'+Object.keys(HD).map(k=>`<div class="card"><b>${HD[k][0]}، رقم ${HD[k][1]}</b><p class="hd">${HD[k][2]}</p></div>`).join('');
function prayers(){const y=month.getFullYear(),m=month.getMonth(),n=new Date(y,m+1,0).getDate();let c='أحد,إثنين,ثلاثاء,أربعاء,خميس,جمعة,سبت'.split(',').map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay()),M=0,H=0;
for(let i=1;i<=n;i++){const d=key(new Date(y,m,i)),v=log[d]||{};Object.values(v).forEach(x=>{if(x=='m')M++;else if(x)H++});c+=`<button data-day="${d}" class="${d==sel?'sel':''}" ${d>key()?'disabled':''}>${i}<span class="dots">${P.map((_,j)=>`<i class="${v[j]||''}"></i>`).join('')}</span></button>`}
return `<h1>تقويم صلواتي</h1><div class="row"><button class="btn" data-mo="-1">الشهر السابق</button><b>${month.toLocaleDateString('ar-JO',{month:'long',year:'numeric'})}</b><button class="btn" data-mo="1">الشهر التالي</button></div><div class="cal">${c}</div><p>هذا الشهر: ${M} في المسجد، ${H} في البيت أو دون تحديد. النقطة الداكنة للمسجد والذهبية لغيره.</p><div class="card"><h2>${sel}</h2>${P.map((p,j)=>`<div class="row"><b style="width:70px">${p}</b>${[['m','بالمسجد'],['h','بالبيت']].map(o=>`<button class="btn ${log[sel]?.[j]==o[0]?'on':''}" data-pr="${j}${o[0]}">${o[1]}</button>`).join('')}</div>`).join('')}</div>`}

function adhkar(tab='am'){const all=s=>Q[s-1][1].join(' ۝ '),K=Q[1][1][254],S=[[all(112),3],[all(113),3],[all(114),3]],
day=[[K,1],...S,['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',100,'h100'],['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',100,'tahlil'],['سيد الاستغفار: اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ… (تمامه في الدليل)',1,'syed'],['بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',3],['رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',3],['سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ',10,'kalim']],
after=[['أَسْتَغْفِرُ اللَّهَ',3,'salam'],['اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ',1,'salam'],['سُبْحَانَ اللَّهِ',33,'tasbih'],['الْحَمْدُ لِلَّهِ',33,'tasbih'],['اللَّهُ أَكْبَرُ',33,'tasbih'],['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',1,'tasbih'],[K,1],...S.map(x=>[x[0],1])],
L=tab=='am'||tab=='pm'?day:tab=='sleep'?[[K,1,'kursi'],...S]:after;
const item=(d,id)=>{const c=today().dh[id]||0;return `<div class="card"><button class="dhikr ${c>=d[1]?'done':''}" data-dh="${id}" data-max="${d[1]}"><span class="q">${d[0]}</span><br><b>${c} من ${d[1]}</b></button>${d[2]?proof(d[2]):''}</div>`};
CURL=[L,tab];return `<h1>الأذكار</h1>${item(['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',100,'sub'],'top')}<div class="row">${[['am','الصباح'],['pm','المساء'],['sleep','النوم'],...P.map((p,i)=>['s'+i,'بعد '+p])].map(t=>`<a class="btn ${tab==t[0]?'on':''}" href="#adhkar/${t[0]}">${t[1]}</a>`).join('')}<button class="btn" data-reset="${tab}">تصفير</button></div>${L.map((d,i)=>item(d,tab+'-'+i)).join('')}`}

function render(keep){let[v,a,b]=location.hash.slice(1).split('/');const y=scrollY;
if(v=='s'){v='p';a=pageOf(+a||1,+b||1)}if(v=='quran'){v='p';a=get('page',1)}
if(v!='p')stop();pick=null;
app.innerHTML=v=='p'?mushaf(Math.min(604,Math.max(1,+a||1))):v=='memorize'?memorize():v=='prayers'?prayers():v=='adhkar'?adhkar(a):v=='hadith'?hadith():v=='fav'?favs():home();
app.classList.toggle('hide',hide);app.style.setProperty('--fs',opt.fs+'px');
document.querySelectorAll('nav a:not(.brand)').forEach(l=>l.classList.toggle('on',l.hash=='#'+(v=='p'?'quran':v||'home')));
scrollTo(0,keep===true?y:0);mark()}

const audio=new Audio();let left=1;
function mark(){document.querySelectorAll('.v').forEach(e=>e.classList.toggle('playing',e.dataset.k==cur))}
function play(k){const[s,v]=k.split(':').map(Number);cur=k;left=+opt.rep;audio.src=`https://everyayah.com/data/${opt.rec}/${String(s).padStart(3,'0')}${String(v).padStart(3,'0')}.mp3`;audio.play().catch(()=>{});$('#player').hidden=false;$('#now').textContent=`${Q[s-1][0]}، الآية ${v}`;$('#pp').textContent='إيقاف مؤقت';mark()}
function stop(){audio.pause();cur=null;$('#player').hidden=true}
audio.onended=()=>{if(--left>0)return audio.play();let[s,v]=cur.split(':').map(Number);if(++v>Q[s-1][1].length){s++;v=1}if(s>114)return stop();const p=pageOf(s,v);if(p!=page){history.replaceState(0,'','#p/'+p);render()}play(s+':'+v)};
audio.onerror=()=>{if(cur)toast('تعذّر تحميل التلاوة، جرّب قارئاً آخر')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.pause();$('#pp').textContent='متابعة'}});
$('#pp').onclick=e=>{audio.paused?audio.play():audio.pause();e.target.textContent=audio.paused?'متابعة':'إيقاف مؤقت'};
$('#stop').onclick=()=>{stop();mark()};

async function tafsir(k,p){p.hidden=!p.hidden;if(p.hidden||p.dataset.ok)return;p.textContent='جارٍ جلب التفسير…';try{const r=await(await fetch(`https://api.alquran.cloud/v1/ayah/${k}/ar.muyassar`)).json();if(r.code!=200)throw 0;p.textContent=r.data.text+' (التفسير الميسر)';p.dataset.ok=1}catch{p.textContent='تعذّر جلب التفسير. اتصل بالإنترنت ثم اضغط «تفسير» مرتين.'}}

app.onclick=e=>{const v=e.target.closest('.v');
if(v){if(hide)return v.classList.toggle('show');pick=v.dataset.k;document.querySelectorAll('.v').forEach(x=>x.classList.toggle('sel',x==v));const t=$('#act .taf');t.hidden=true;delete t.dataset.ok;$('#act').hidden=false;return}
const b=e.target.closest('button');if(!b)return;const d=b.dataset,k=pick;
if(d.badge)return showBadge(+d.badge);if(d.do=='install')return install();
if(d.do=='play')return play(k);if(d.do=='taf')return tafsir(k,$('#act .taf'));
if(d.do=='playpage')return play(ayahs(page)[0].join(':'));
if(d.do=='readpage'){const r=today().read,n=r.length;ayahs(page).forEach(x=>{const id=x.join(':');if(!r.includes(id))r.push(id)});if(n<opt.goal&&r.length>=opt.goal)party();toast('سُجّلت قراءتك')}
if(d.add){mem[d.add]??={step:0,due:key()};toast('أضيفت إلى خطة الحفظ')}
if(d.ok){const s=mem[d.ok].step;mem[d.ok]={step:s+1,due:after([1,3,7,14,30][Math.min(s,4)])};party()}
if(d.del)delete mem[d.del];
if(d.do=='fav')fav=fav.includes(k)?fav.filter(x=>x!=k):[...fav,k];
if(d.do=='hide')hide=!hide;
if(d.do=='big')opt.fs=Math.min(44,opt.fs+3);if(d.do=='small')opt.fs=Math.max(22,opt.fs-3);
if(d.day)sel=d.day;
if(d.mo)month=new Date(month.getFullYear(),month.getMonth()+ +d.mo,1);
if(d.pr){const j=d.pr[0],v=d.pr[1];log[sel]??={};log[sel][j]=log[sel][j]==v?'':v;if(count(sel)==5)party(),toast('اكتملت الصلوات الخمس، تقبّل الله')}
if(d.dh){const h=today().dh;h[d.dh]=Math.min(+d.max,(h[d.dh]||0)+1);navigator.vibrate?.(15)}
if(d.reset)Object.keys(today().dh).filter(x=>x.startsWith(d.reset)).forEach(x=>delete today().dh[x]);
set('prayers',log);set('mem',mem);set('fav',fav);set('act',act);set('opt',opt);render(true)};
app.onchange=e=>{const t=e.target;if(t.value&&(t.id=='js'||t.id=='jj'||t.id=='jp'))return location.hash=t.id=='js'?'p/'+pageOf(+t.value,1):'p/'+t.value;
if(t.value&&(t.id=='ms'||t.id=='mp')){const n=+t.value;if(t.id=='mp'&&(n<1||n>604))return;mem[(t.id=='ms'?'s:':'p:')+n]??={step:0,due:key()};set('mem',mem);return render(true)}
if(['rec','rep','goal'].includes(t.id)){opt[t.id]=t.id=='rec'?t.value:Math.max(1,+t.value||1);set('opt',opt);if(t.id=='goal')render(true)}};
let x0=null,y0;app.ontouchstart=e=>{x0=e.target.closest('.leaf')?e.touches[0].clientX:null;y0=e.touches[0].clientY};
app.ontouchend=e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0,n=page+(dx>0?1:-1);if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)&&n>0&&n<605)location.hash='p/'+n};
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
let install=()=>ask?ask.prompt():alert('أندرويد (Chrome): القائمة ⋮ ثم «تثبيت التطبيق».\nآيفون (Safari): زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».');
$('#theme').onclick=()=>set('dark',document.documentElement.classList.toggle('dark'));
if(get('dark'))document.documentElement.classList.add('dark');
if(window.QURAN){Q=window.QURAN.map(s=>[s[0],s[1].map(t=>t.replace(/[\u0656\u0657\u065E]/g,c=>({'\u0657':'\u08F0','\u065E':'\u08F1','\u0656':'\u08F2'}[c])))]);onhashchange=render;render()}else app.textContent='ملف quran.js غير موجود. ارفعه بجانب index.html.';
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
