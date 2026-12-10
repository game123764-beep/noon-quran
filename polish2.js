// ===== تبديل سلس للوضع =====
const th=$('#theme'),oth=th.onclick;th.onclick=()=>{document.documentElement.classList.add('tt');oth();setTimeout(()=>document.documentElement.classList.remove('tt'),600)};
// ===== إغلاق النوافذ بالضغط حولها =====
document.addEventListener('click',e=>{if(!e.target.closest('.sheet,[data-sheet],.v,#act'))document.querySelectorAll('.sheet:not([hidden])').forEach(x=>x.hidden=true)},true);
// ===== ملاءمة الصفحة دون تمرير =====
fit=function(){const t=$('.text');if(!t||opt.fit===false)return;let best=[0,2.5];for(const lh of[2.5,2.3,2.15]){let lo=11,hi=44;while(lo<hi){const m=Math.ceil((lo+hi)/2);t.style.cssText=`font-size:${m}px;line-height:${lh}`;t.scrollHeight<=t.clientHeight+1?lo=m:hi=m-1}if(lo>best[0])best=[lo,lh]}t.style.cssText=`font-size:${best[0]}px;line-height:${best[1]}`};
new ResizeObserver(()=>fit()).observe(app);
// ===== أزرار الحفظ في المصحف =====
mushaf=(b=>n=>{const h=b(n),k='p:'+n,s='s:'+ayahs(n)[0][0];return h.replace(/<button class="btn[^"]*" data-hf>[^<]*<\/button>/,`<button class="btn ${mem[k]||mem[s]?'on':''}" data-sheet="hfs">${mem[k]?'في خطتي ✓':'الحفظ'}</button>`)
.replace('<div class="sheet" id="tafs"',`<div class="sheet" id="hfs" hidden><button class="sheet-x" data-sx>✕</button><h3>إضافة إلى الحفظ</h3><div class="col"><button class="btn ${mem[k]&&mem[k].step==0?'on':''}" data-mm="learn">أتعلّم هذه الصفحة الآن</button><button class="btn ${mem[k]&&mem[k].step>0?'on':''}" data-mm="done">حفظتها (للمراجعة)</button><button class="btn ${mem[s]?'on':''}" data-mm="sura">أضف سورة ${Q[s.slice(2)-1][0]} كاملة</button>${mem[k]?'<button class="btn" data-mm="del">إزالة الصفحة من الخطة</button>':''}</div></div><div class="sheet" id="tafs"`)})(mushaf);
document.addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(!b)return;e.stopPropagation();const m=b.dataset.mm,k='p:'+page,s='s:'+ayahs(page)[0][0];
if(m=='learn')mem[k]={step:0,due:key()};if(m=='done')mem[k]={step:1,due:after(1)};if(m=='sura')mem[s]??={step:0,due:key()};if(m=='del')delete mem[k];
set('mem',mem);toast(m=='del'?'أُزيلت من الخطة':'أُضيفت إلى خطة الحفظ، وفقك الله');render(true)},true);
// ===== المراجعة الموزّعة =====
opt.limit??=8;opt.cycle??=14;const stag=k=>[...k].reduce((a,c)=>a+c.charCodeAt(0),0)%3,nextDue=(k,s)=>after(s<2?[1,3][s]:Math.min(opt.cycle,[7,14,30][Math.min(s-2,2)])+stag(k));
const dueAll=()=>Object.keys(mem).filter(k=>mem[k].due<=key()).sort((a,b)=>mem[a].due<mem[b].due?-1:1),LIM=[[3,'3'],[5,'5'],[8,'8'],[12,'12'],[20,'20'],[999,'بلا حد']];
memorize=()=>{const tab=location.hash.split('/')[1]=='h'?'h':'q',isH=k=>k[0]=='h',D=dueAll(),tod=D.slice(0,opt.limit),later=D.length-tod.length,rv=today().rv||0,mine=Object.keys(mem).filter(k=>isH(k)==(tab=='h')),t=tod.filter(k=>isH(k)==(tab=='h')),st=run(d=>(act[d]?.rv||0)>0),pc=Math.round(rv/Math.max(1,rv+tod.length)*100);
const item=k=>{if(isH(k)){const[,c,n]=k.split(':'),[s,m]=split(hmem[k]||'');return `<div class="card hc"><b>${HN[c]}، رقم ${n}</b><p class="hd"><span class="sn">${s}</span> <span class="blur" data-reveal>${m}</span></p><div class="row"><button class="btn on" data-ok="${k}">أتقنته</button><button class="btn" data-again="${k}">أحتاج إعادة</button></div></div>`}
return `<div class="card row"><b>${name(k)}</b><small>المرحلة ${mem[k].step}</small><a class="btn" href="#p/${start(k)}" data-rv>راجع في المصحف</a><button class="btn on" data-ok="${k}">أتقنتها</button><button class="btn" data-again="${k}">أحتاج إعادة</button></div>`};
return `<h1>الحفظ والمراجعة</h1><div class="row tabs2"><a class="btn ${tab=='q'?'on':''}" href="#memorize/q">القرآن</a><a class="btn ${tab=='h'?'on':''}" href="#memorize/h">الأحاديث</a></div>
<div class="stats"><div><b>${mine.length}</b>في الخطة</div><div class="${t.length?'hot':''}"><b>${t.length}</b>مراجعة اليوم</div><div><b>🔥 ${st}</b>أيام المراجعة</div></div>
<div class="card"><progress max="100" value="${pc}"></progress><p>${!tod.length?(rv?'أتممت مراجعة اليوم، بارك الله فيك 🎉':'لا مراجعة اليوم، تفرّغ للحفظ'):rv?`أحسنت! راجعت ${rv} وبقي ${tod.length}`:'كل مراجعة ثبات للمحفوظ، ابدأ بأول عنصر'}${later?` <small>(${later} مؤجلة لأيام قادمة)</small>`:''}</p></div>
<h2>مراجعة اليوم</h2>${t.map(item).join('')||'<p>أحسنت، لا شيء مستحق في هذا القسم.</p>'}
<details class="card"><summary>إعدادات المراجعة</summary><label class="al">أقصى عدد للمراجعة يومياً<select id="mlim">${LIM.map(x=>`<option value="${x[0]}" ${opt.limit==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label><label class="al">دورة مراجعة المحفوظ الراسخ<select id="mcyc">${[[7,'كل أسبوع'],[14,'كل أسبوعين'],[30,'كل شهر']].map(x=>`<option value="${x[0]}" ${opt.cycle==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label><button class="btn on" data-focus>وضع التفرّغ للحفظ (3 يومياً، ودورة شهرية)</button><p class="small">يُوزَّع المحفوظ على الأيام فلا تراجعه كله يومياً، وتبقى لك طاقة للحفظ الجديد.</p></details>
${tab=='q'?`<h2>إضافة للحفظ</h2><div class="row"><select id="ms">${surahOpts()}</select><input id="mp" type="number" min="1" max="604" placeholder="رقم الصفحة"></div>`:'<p><a class="btn" href="#hadith">اختر أحاديث للحفظ</a></p>'}
<h2>خطتي (${mine.length})</h2><div class="row">${mine.map(k=>`<span class="chip">${isH(k)?'حديث '+k.split(':')[2]:name(k)} <a data-del="${k}" href="#memorize/${tab}">✕</a></span>`).join('')||'<small>فارغة</small>'}</div>`};
document.addEventListener('click',e=>{const a=e.target.closest('[data-rv]');if(a)hide=true;const b=e.target.closest('[data-ok],[data-focus]');if(!b)return;e.stopPropagation();
if('focus'in b.dataset){opt.limit=3;opt.cycle=30;set('opt',opt);render(true);return toast('وضع التفرّغ مفعّل: مراجعة خفيفة ووقت أكثر للحفظ')}
const k=b.dataset.ok,s=mem[k].step;mem[k]={step:s+1,due:nextDue(k,s)};const t=today();t.rv=(t.rv||0)+1;set('mem',mem);set('act',act);const left=dueAll().slice(0,opt.limit).length;
if(!left){party();toast('أتممت مراجعة اليوم، بارك الله فيك')}else toast(['أحسنت','ثبّتها الله في صدرك','واصل، بقي '+left][s%3]);render(true)},true);
app.addEventListener('change',e=>{if(e.target.id=='mlim'||e.target.id=='mcyc'){opt[e.target.id=='mlim'?'limit':'cycle']=+e.target.value;set('opt',opt);render(true)}});
// ===== مؤذنون مخصصون (ملفات متعددة أو رابط) =====
as.cust??=[];const cs=()=>as.cust.map(c=>`<option value="${c.id}" ${as.src==c.id?'selected':''}>${c.name}</option>`).join('');
playAdhan=async()=>{let u,c=as.cust.find(x=>x.id==as.src);if(c)u=c.url||URL.createObjectURL(await getF(c.id));else if(ADH[as.src])u=ADH[as.src][1];else return toast('اختر مؤذناً أولاً');stop();AA.src=u;AA.volume=as.vol;try{await AA.play();$('#stopadhan').hidden=false}catch{toast('اضغط في أي مكان بالتطبيق ثم أعد المحاولة')}};
place=(b=>()=>{b();const s=$('#asrc');if(!s)return;s.querySelector('[value=custom]')?.remove();s.insertAdjacentHTML('beforeend',cs());s.value=as.src;s.parentElement.insertAdjacentHTML('afterend','<div class="row"><button class="btn" data-aurl>إضافة مؤذن برابط mp3</button></div>')})(place);
document.addEventListener('change',async e=>{if(e.target.id!='afile'||!e.target.files[0])return;e.stopPropagation();const f=e.target.files[0],id='c'+Date.now();await putF(id,f);as.cust.push({id,name:f.name.replace(/\.\w+$/,'').slice(0,30)});as.src=id;set('adhanSet',as);const s=$('#asrc');s.insertAdjacentHTML('beforeend',cs());s.value=id;toast('أُضيف المؤذن')},true);
document.addEventListener('click',e=>{if(!e.target.closest('[data-aurl]'))return;e.stopPropagation();const u=prompt('الصق رابط ملف الأذان (mp3)');if(!/^https:\/\/.+/.test(u||''))return;const id='c'+Date.now();as.cust.push({id,name:prompt('اسم المؤذن')||'مؤذن',url:u});as.src=id;set('adhanSet',as);toast('أُضيف المؤذن')},true);
// ===== تبسيط الرئيسية =====
home=(b=>()=>b().replace('<h2>صلواتك هذا الأسبوع</h2>','<details class="fold"><summary>صلواتك هذا الأسبوع</summary>').replace('<h2>أوسمتك</h2>','</details><h2>أوسمتك</h2>'))(home);
onhashchange=render;render();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{if(localStorage['n-dark']==null){document.documentElement.classList.add('tt');document.documentElement.classList.toggle('dark',e.matches);setTimeout(()=>document.documentElement.classList.remove('tt'),600)}});
