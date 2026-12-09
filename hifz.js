// ===== أوسمة الحفظ الموسّعة (سور، أجزاء، أحزاب) + صفحة الأوسمة =====
const JN='الم|سيقول|تلك الرسل|لن تنالوا|والمحصنات|لا يحب الله|وإذا سمعوا|ولو أننا|قال الملأ|واعلموا|يعتذرون|وما من دابة|وما أبرئ نفسي|ربما|سبحان الذي|قال ألم|اقترب|قد أفلح|وقال الذين|أمّن خلق|اتل ما أوحي|ومن يقنت|وما لي|فمن أظلم|إليه يردّ|حم|قال فما خطبكم|قد سمع الله|تبارك|عمّ'.split('|');
const GA=[];Q.forEach((s,i)=>s[1].forEach((_,j)=>GA.push((i+1)+':'+(j+1))));
const covered=()=>{const S=new Set();for(const[k,v]of Object.entries(mem)){if(v.step<1)continue;const[t,n]=k.split(':');if(t=='p')ayahs(+n).forEach(a=>S.add(a.join(':')));else if(t=='s')Q[n-1][1].forEach((_,i)=>S.add(n+':'+(i+1)))}return S};
const cnt=(S,a,b)=>{let c=0;for(let i=a;i<b;i++)if(S.has(GA[i]))c++;return c};
const gi=([s,a])=>global(s,a)-1;
const CAT=h=>/حديث|أحاديث/.test(h)?'hd':/ذكر/.test(h)?'dh':/صلاة|صلِّ|الصلوات|الفجر|المسجد|العشاء/.test(h)?'pr':/احفظ|أتقن|حفظ|مراجعة|ثبّت/.test(h)?'hf':'qr';
const CATN={all:'الكل',got:'نلتها',near:'قريبة',pr:'الصلاة',qr:'القراءة',hf:'الحفظ',hd:'الأحاديث',dh:'الأذكار'};
allBadges=(base=>()=>{const o=base(),S=covered(),tot=S.size,tier=(i,h,l)=>l.forEach(([g,n])=>o.push([i,n,h.replace('#',g),tot,g]));
tier('🌳','احفظ # آية وأتقنها',[[100,'مئة آية'],[500,'خمسمئة آية'],[1000,'ألف آية'],[3000,'ثلث القرآن'],[6236,'حافظ القرآن كاملاً']]);
JZ.forEach((p,i)=>{const a=gi(ayahs(p)[0]),b=JZ[i+1]?gi(ayahs(JZ[i+1])[0]):6236;o.push([i>=27?'🏆':'🥇',i==29?'حافظ جزء عمّ':i==28?'حافظ جزء تبارك':i==27?'حافظ جزء قد سمع':`حافظ الجزء ${i+1} (${JN[i]})`,`احفظ الجزء ${i+1} (${JN[i]}) كاملاً: أضف صفحاته أو سوره إلى خطة الحفظ وأتقنها`,cnt(S,a,b),b-a])});
HZ.forEach((h,i)=>{const a=gi(h),b=HZ[i+1]?gi(HZ[i+1]):6236;o.push(['🥈',`حافظ الحزب ${i+1}`,`احفظ الحزب ${i+1} كاملاً: أضف صفحاته إلى خطة الحفظ وأتقنها`,cnt(S,a,b),b-a])});
Q.forEach((s,i)=>{const a=global(i+1,1)-1;o.push(['🔰',`حافظ سورة ${s[0]}`,`احفظ سورة ${s[0]} كاملة وأتقنها`,cnt(S,a,a+s[1].length),s[1].length])});
return o})(allBadges);
function badgesPage(){BADGES=allBadges();const tab=location.hash.split('/')[1]||'all',got=BADGES.filter(b=>b[3]>=b[4]).length;
const f=BADGES.map((b,i)=>[b,i]).filter(([b])=>tab=='all'||(tab=='got'?b[3]>=b[4]:tab=='near'?b[3]>0&&b[3]<b[4]:CAT(b[2])==tab));
return `<h1>الأوسمة</h1><p>نلت ${got} من ${BADGES.length} وساماً. اضغط على أي وسام لتعرف متطلباته.</p><div class="row tabs2">${Object.entries(CATN).map(([k,v])=>`<a class="btn ${tab==k?'on':''}" href="#badges/${k}">${v}</a>`).join('')}</div><div class="grid badges">${f.slice(0,300).map(([b,i])=>`<button class="card ${b[3]>=b[4]?'earned':'locked'}" data-badge="${i}"><i>${b[0]}</i><b>${b[1]}</b><progress max="${b[4]}" value="${Math.min(b[3],b[4])}"></progress></button>`).join('')||'<p>لا شيء هنا بعد، ابدأ بخطوة صغيرة.</p>'}</div>`}
home=(base=>()=>base().replace(/<button class="btn" data-do="all">[^<]*<\/button>/,()=>`<a class="btn on" href="#badges">كل الأوسمة (${BADGES.filter(b=>b[3]>=b[4]).length} من ${BADGES.length})</a>`))(home);
// ===== مصادر التفسير (سنّية) =====
const TAF={muyassar:['الميسر (مجمع الملك فهد)','ar-tafsir-muyassar'],saadi:['السعدي','ar-tafseer-al-saddi'],kathir:['ابن كثير','ar-tafsir-ibn-kathir'],baghawi:['البغوي','ar-tafsir-al-baghawi'],tabari:['الطبري','ar-tafsir-al-tabari']};
tafsir=async(k,p)=>{p.hidden=!p.hidden;if(p.hidden||p.dataset.ok)return;const t=opt.taf||'muyassar',[nm,slug]=TAF[t];p.textContent='جارٍ جلب التفسير…';
try{let x;if(t=='muyassar'){const r=await(await fetch(`https://api.alquran.cloud/v1/ayah/${k}/ar.muyassar`)).json();if(r.code!=200)throw 0;x=r.data.text}else{const[s,a]=k.split(':'),r=await(await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${slug}/${s}/${a}.json`)).json();x=r.text||r.data?.text;if(!x)throw 0}
p.textContent=x+` (تفسير ${nm})`;p.dataset.ok=1}catch{p.textContent='تعذّر جلب التفسير. تحقق من الإنترنت أو جرّب تفسيراً آخر.'}};
mushaf=(b=>n=>b(n).replace(/(<div id="act"[^>]*><div class="row">)/,`$1<select id="taf" aria-label="التفسير">${Object.entries(TAF).map(([k,v])=>`<option value="${k}" ${(opt.taf||'muyassar')==k?'selected':''}>${v[0]}</option>`).join('')}</select>`))(mushaf);
app.addEventListener('change',e=>{if(e.target.id=='taf'){opt.taf=e.target.value;set('opt',opt);const p=$('#act .taf');if(p){p.hidden=true;delete p.dataset.ok}}});
// ===== الأذان: إشعار ثابت للقادم + شريط علوي =====
document.body.insertAdjacentHTML('afterbegin','<button id="nextbar" aria-label="الأذان القادم"></button>');$('#nextbar').onclick=()=>place();
const allowed=()=>window.Notification&&Notification.permission=='granted';
let lastTag='';async function nextNote(){const[i,at]=next(),m=Math.round((at-Date.now())/6e4),txt=`${P[i]} ${hm(at)}، بعد ${m>=60?Math.floor(m/60)+' س و ':''}${m%60} د`;$('#nextbar').textContent='🕌 الأذان القادم: '+txt;
if(!notify||!allowed()||(Date.now()%60000>2500&&lastTag==P[i]+m))return;lastTag=P[i]+m;const r=await navigator.serviceWorker?.ready;r?.showNotification('الأذان القادم',{body:txt+' | '+loc.name,tag:'next-adhan',renotify:false,silent:true,requireInteraction:true,icon:'icon-192.png',dir:'rtl'})}
setInterval(nextNote,30000);nextNote();
const rr=render;render=k=>{rr(k);if(location.hash.startsWith('#badges')){app.innerHTML=badgesPage();document.querySelectorAll('nav a').forEach(l=>l.classList.remove('on'))}};
onhashchange=render;render();
