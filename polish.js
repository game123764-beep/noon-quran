// ===== المؤذنون =====
for(const k of Object.keys(ADH))delete ADH[k];
Object.assign(ADH,{a:['مشاري العفاسي (1)','https://cdn.aladhan.com/audio/adhans/a9.mp3'],b:['مشاري العفاسي (2)','https://cdn.aladhan.com/audio/adhans/a7.mp3'],c:['مشاري العفاسي (دبي)','https://cdn.aladhan.com/audio/adhans/a4.mp3'],d:['منصور الزهراني','https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3'],e:['حافظ مصطفى أوزجان (تركيا)','https://cdn.aladhan.com/audio/adhans/a2.mp3'],f:['مشاري العفاسي (أرشيف)','https://archive.org/download/AdhanMisharyRashid/Adhan%20Mishary%20Rashid.mp3']});
if(!ADH[as.src]&&as.src!='custom'){as.src='a';set('adhanSet',as)}
AA.onerror=()=>{$('#stopadhan').hidden=true;if(AA.src)toast('تعذّر تشغيل هذا المؤذن، جرّب غيره أو اختر ملفاً من جهازك')};
// ===== بحث الأحاديث الفوري =====
let HT2;const bookName=(c,b)=>HIDX[c].find(x=>x[0]==b)?.[1]||'';
const loadHS=()=>HS??=Promise.all(['b','m'].map(c=>fetch(`hs_${c}.json`).then(r=>r.json())));
hsearch=async q=>{const el=$('#hl'),ws=nz(q.trim()).replace(/[^\u0621-\u064A ]/g,'').split(' ').filter(Boolean);if(!ws.join('').length||ws.join('').length<3)return;
el.textContent='جارٍ البحث…';const D=await loadHS(),hits=[];D.forEach((arr,k)=>{for(const x of arr)if(hits.length<25&&ws.every(z=>x[3].includes(z)))hits.push([k?'m':'b',x])});
if($('#hl')!=el)return;el.innerHTML=hits.length?`<p>${hits.length>=25?'أول 25 نتيجة':hits.length+' نتيجة'}</p>`+hits.map(([c,x])=>`<div class="card hc"><b>${HN[c]}، رقم ${x[0]}</b> <small>${bookName(c,x[1])}</small><p class="hd">${x[3].slice(0,170)}…</p><button class="btn on" data-open="${c}|${x[0]}|${x[1]}|${x[2]}">اعرض الحديث بسنده</button></div>`).join(''):'<p>لا نتائج. جرّب كلمات أقل.</p>'};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-open]');if(!b)return;e.stopPropagation();const[c,n,bk,i]=b.dataset.open.split('|');b.textContent='جارٍ التحميل…';const f=await chunk(c,+i),h=f[bk].find(x=>x[0]==n);b.closest('.hc').outerHTML=hcard(c,n,h[1])},true);
if(location.hash.startsWith('#hadith'))loadHS();addEventListener('hashchange',()=>{if(location.hash.startsWith('#hadith'))loadHS()});setTimeout(()=>navigator.connection?.saveData||loadHS(),6000);
// ===== بحث المصحف: سورة، صفحة، آية =====
const nq=s=>s.replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');let NQ=null,JUMP=null;
document.addEventListener('click',e=>{const a=e.target.closest('[data-jump]');JUMP=a?a.dataset.jump:JUMP});
document.addEventListener('input',e=>{if(e.target.id!='gs')return;const v=e.target.value.trim(),q=nq(v),r=$('#gr');if(!q){r.innerHTML='';return}
let h='';if(/^\d+$/.test(q)){const n=+q;if(n>=1&&n<=604)h+=`<a class="btn on" href="#p/${n}">صفحة ${n}</a> `;if(n<=114)h+=`<a class="btn" href="#p/${pageOf(n,1)}">سورة ${Q[n-1][0]}</a>`}
else{h+=Q.map((s,i)=>nq(s[0]).includes(q)?`<a class="btn" href="#p/${pageOf(i+1,1)}">سورة ${s[0]}</a>`:'').join(' ');
if(q.length>=3){NQ??=GA.map(k=>{const[s,a]=k.split(':');return nq(Q[s-1][1][a-1])});let c=0;NQ.forEach((t,i)=>{if(c<15&&t.includes(q)){c++;const[s,a]=GA[i].split(':');h+=`<a class="card" href="#p/${pageOf(+s,+a)}" data-jump="${s}:${a}"><small>${Q[s-1][0]}، ${a}</small><div class="q" style="font-size:20px;line-height:2">${Q[s-1][1][a-1]}</div></a>`}})}}
r.innerHTML=h||'<p>لا نتائج</p>'});
mushaf=(b=>n=>{const k=ayahs(n),rd=(today().rp||[]).includes(n),hf=!!mem['p:'+n];return b(n)
.replace(/<input id="jp"[^>]*>/,'<input id="gs" placeholder="اسم سورة، رقم صفحة، أو اكتب آية" autocomplete="off">').replace(/(<div id="ts")/,'<div id="gr" class="idx2"></div>$1')
.replace(/(class="sheet" id="(?:go|set)"[^>]*>)/g,'$1<button class="sheet-x" data-sx aria-label="إغلاق">✕</button>')
.replace(/<button class="btn[^"]*" data-do="readpage">[^<]*<\/button>/,`<button class="btn ${rd?'on':''}" data-rd>${rd?'قرأتها اليوم ✓':'قرأتها اليوم'}</button><button class="btn ${hf?'on':''}" data-hf>${hf?'محفوظة ✓':'حفظتها'}</button>`)})(mushaf);
document.addEventListener('click',e=>{const b=e.target.closest('[data-sx],[data-rd],[data-hf]');if(!b)return;e.stopPropagation();const d=b.dataset;
if('sx'in d)return document.querySelectorAll('.sheet').forEach(x=>x.hidden=true);
if('rd'in d){const t=today();t.rp??=[];const i=t.rp.indexOf(page);if(i<0){t.rp.push(page);if(!pages.includes(page)){pages.push(page);set('khatma',pages)}ayahs(page).forEach(x=>{const id=x.join(':');if(!t.read.includes(id))t.read.push(id)});party();toast('سُجّلت قراءتك اليوم، بارك الله فيك')}else t.rp.splice(i,1)}
if('hf'in d){const k='p:'+page;if(mem[k])delete mem[k];else{mem[k]={step:1,due:after(1)};toast('أُضيفت إلى محفوظاتك، وستعود للمراجعة غداً')}}
set('act',act);set('mem',mem);render(true)},true);
const rp=render;render=k=>{rp(k);if(JUMP&&$('.leaf')){const el=$(`.v[data-k="${JUMP}"]`);JUMP=null;el?.click();el?.scrollIntoView({block:'center'})}};onhashchange=render;
home=(b=>()=>b().replace('<div class="chips">',`<div class="chips"><span>📄 ${(today().rp||[]).length} صفحة اليوم</span>`))(home);
// ===== الوضع الليلي/النهاري =====
if(localStorage['n-dark']==null&&matchMedia('(prefers-color-scheme:dark)').matches)document.documentElement.classList.add('dark');
document.body.insertAdjacentHTML('beforeend','<button id="theme2" aria-label="تبديل الوضع الليلي">◐</button>');$('#theme2').onclick=()=>$('#theme').click();
render();
