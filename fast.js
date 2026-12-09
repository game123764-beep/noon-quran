// ===== بحث سريع في الأحاديث =====
let HS=null,hT;
hsearch=async q=>{const el=$('#hl'),w=nz(q.trim()).replace(/[^\u0621-\u064A ]/g,''),ws=w.split(' ').filter(Boolean);if(w.length<3)return;el.textContent='جارٍ البحث…';
HS??=await Promise.all(['b','m'].map(c=>fetch(`hs_${c}.json`).then(r=>r.json())));const hits=[];
HS.forEach((arr,k)=>{for(const x of arr)if(hits.length<30&&ws.every(z=>x[3].includes(z)))hits.push([k?'m':'b',x])});
if(!hits.length)return el.innerHTML='<p>لا نتائج. جرّب كلمات أقل أو مختلفة.</p>';
const cards=await Promise.all(hits.map(async([c,x])=>{const f=await chunk(c,x[2]);return hcard(c,x[0],f[x[1]].find(h=>h[0]==x[0])[1])}));
if($('#hl')==el)el.innerHTML=`<p>${hits.length>=30?'أول 30 نتيجة':hits.length+' نتيجة'}</p>`+cards.join('')};
document.addEventListener('input',e=>{if(e.target.id=='hq'){clearTimeout(hT);hT=setTimeout(()=>hsearch(e.target.value),450)}});
// ===== إعدادات المصحف =====
mushaf=(b=>n=>b(n).replace(/<div class="sheet" id="set"[\s\S]*?(?=<article class="leaf")/,`<div class="sheet" id="set" hidden><h3>إعدادات القراءة</h3>
<label class="al">القارئ<select id="rec">${RECS.map(r=>`<option value="${r[0]}" ${opt.rec==r[0]?'selected':''}>${r[1]}</option>`).join('')}</select></label>
<label class="al">تكرار الآية<select id="rep">${[1,3,5,10].map(x=>`<option value="${x}" ${opt.rep==x?'selected':''}>${x} مرات</option>`).join('')}</select></label>
<label class="al">التفسير<select id="taf">${Object.entries(TAF).map(([k,v])=>`<option value="${k}" ${(opt.taf||'muyassar')==k?'selected':''}>${v[0]}</option>`).join('')}</select></label>
<label class="al">حجم الخط<input type="range" id="fsr" min="14" max="44" value="${opt.fs}"></label>
<div class="row"><button class="btn" data-do="fit">ملاءمة تلقائية</button><button class="btn ${hide?'on':''}" data-do="hide">وضع التسميع</button><button class="btn" id="th">الوضع الليلي</button></div></div>`))(mushaf);
document.addEventListener('input',e=>{if(e.target.id=='fsr'){opt.fs=+e.target.value;opt.fit=false;set('opt',opt);const t=$('.text');if(t)t.style.fontSize=opt.fs+'px'}});
document.addEventListener('click',e=>{const b=e.target.closest('#th,[data-again],[data-go]');if(!b)return;e.stopPropagation();
if(b.id=='th')return $('#theme').click();
if(b.dataset.go!==undefined)return $('[data-ok]')?.scrollIntoView({behavior:'smooth',block:'center'})||toast('لا مراجعة مستحقة، أحسنت');
mem[b.dataset.again]={step:0,due:after(1)};set('mem',mem);render(true);toast('لا بأس، ستعود إليك غداً')},true);
// ===== صفحة الحفظ =====
memorize=(b=>()=>{const k=Object.keys(mem),due=k.filter(x=>mem[x].due<=key()).length,ok=k.filter(x=>mem[x].step>=3).length;
return b().replace('</h1>',`</h1><div class="stats"><div><b>${k.length}</b>في الخطة</div><div class="${due?'hot':''}"><b>${due}</b>مستحقة اليوم</div><div><b>${ok}</b>راسخة</div></div><div class="row"><button class="btn on" data-go>${due?'ابدأ مراجعة اليوم':'لا مراجعة اليوم'}</button></div>`).replace(/(data-ok="([^"]+)">أتقن[^<]*<\/button>)/g,'$1<button class="btn" data-again="$2">أحتاج إعادة</button>')})(memorize);
// ===== الأذكار: بطاقة العدّ =====
adhkar=(b=>t=>{const h=b(t),[L,tab]=CURL,dn=today().dh,i=L.findIndex((d,j)=>(dn[tab+'-'+j]||0)<d[1]);
const c=i<0?'<div class="card focus"><h2>أتممت هذه المجموعة 🎉</h2><p>تقبّل الله منك</p></div>':(()=>{const d=L[i],n=dn[tab+'-'+i]||0;return `<div class="card focus"><small>الذكر ${i+1} من ${L.length}</small><div class="q">${d[0]}</div><button class="tap" data-dh="${tab}-${i}" data-max="${d[1]}" style="--p:${Math.round(n/d[1]*100)}"><b>${n}</b><small>من ${d[1]}</small></button><small>اضغط الدائرة للعدّ</small></div>`})();
return h.replace('</h1>','</h1>'+c)})(adhkar);
// ===== صوت الأذان =====
const ADH={a:['مشاري العفاسي','https://cdn.aladhan.com/audio/adhans/a9.mp3'],b:['منصور الزهراني','https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3'],c:['أحمد النفيس','https://cdn.aladhan.com/audio/adhans/a1.mp3']};
let as=get('adhanSet',{src:'a',vol:.8,on:[1,1,1,1,1],auto:true});const AA=new Audio();
document.body.insertAdjacentHTML('beforeend','<button id="stopadhan" hidden>إيقاف الأذان ■</button>');$('#stopadhan').onclick=()=>{AA.pause();$('#stopadhan').hidden=true};AA.onended=()=>$('#stopadhan').hidden=true;
const db=()=>new Promise(r=>{const q=indexedDB.open('noon',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result)});
const putF=async(k,v)=>(await db()).transaction('f','readwrite').objectStore('f').put(v,k),getF=async k=>{const d=await db();return new Promise(r=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>r(q.result)})};
async function playAdhan(){let u;if(as.src=='custom'){const f=await getF('adhan');if(!f)return toast('اختر ملف الأذان أولاً');u=URL.createObjectURL(f)}else u=ADH[as.src][1];stop();AA.src=u;AA.volume=as.vol;try{await AA.play();$('#stopadhan').hidden=false}catch{toast('اضغط في أي مكان بالتطبيق ثم أعد المحاولة')}}
setInterval(()=>{if(!as.auto)return;times().forEach((t,i)=>{const l=Date.now()-t,id=key()+i;if(l>=0&&l<30000&&as.on[i]&&get('adhanPlayed')!=id){set('adhanPlayed',id);playAdhan()}})},1000);
place=(b=>()=>{b();const m=$('#modal'),sv=()=>set('adhanSet',as);m.querySelector('[data-x]').insertAdjacentHTML('beforebegin',`<hr><h2>صوت الأذان</h2><p class="small">يُشغَّل الأذان كاملاً داخل التطبيق ما دام مفتوحاً. أما الإشعارات فصوتها من إعدادات هاتفك.</p><label class="al">المؤذن<select id="asrc">${Object.entries(ADH).map(([k,v])=>`<option value="${k}" ${as.src==k?'selected':''}>${v[0]}</option>`).join('')}<option value="custom" ${as.src=='custom'?'selected':''}>ملف من جهازي</option></select></label><label class="al">مستوى الصوت<input type="range" id="avol" min="0.1" max="1" step="0.1" value="${as.vol}"></label><div class="row">${P.map((p,i)=>`<label class="chip"><input type="checkbox" data-aon="${i}" ${as.on[i]?'checked':''}> ${p}</label>`).join('')}</div><label class="al">تشغيل الأذان تلقائياً<input type="checkbox" id="aauto" ${as.auto?'checked':''}></label><div class="row"><label class="btn">اختر ملف أذان<input type="file" id="afile" accept="audio/*" hidden></label><button class="btn on" data-atest>تجربة الصوت</button></div>`);
m.addEventListener('change',async e=>{const t=e.target;if(t.id=='asrc')as.src=t.value;if(t.id=='avol')as.vol=+t.value;if(t.id=='aauto')as.auto=t.checked;if(t.dataset.aon)as.on[+t.dataset.aon]=t.checked?1:0;if(t.id=='afile'&&t.files[0]){await putF('adhan',t.files[0]);as.src='custom';$('#asrc').value='custom';toast('تم حفظ الملف')}sv()});
m.addEventListener('click',e=>{if(e.target.closest('[data-atest]'))playAdhan()})})(place);
