const API=(window.GAME_API_URL||'').replace(/\/$/,'');
const tutorialText={
 fa:[
  ['👋','سلام فرمانده!','به امپراتوری جهانی خوش آمدی. اینجا با بازیکنان واقعی از کشورهای مختلف رقابت دوستانه و راهبردی می‌کنی.'],
  ['🗺️','نقشه جهان','روی هر کشور بزن تا پرچم و وضعیت آن را ببینی. می‌توانی با کادر جستجو کشور دلخواهت را پیدا کنی.'],
  ['🏳️','انتخاب کشور','در آغاز فقط یک کشور می‌توانی انتخاب کنی. قبل از ثبت نهایی، نام و پرچم آن را بررسی کن.'],
  ['🏗️','ساختن و پیشرفت','در نسخه‌های بعدی می‌توانی اقتصاد، منابع، استان‌ها و زیرساخت کشورت را توسعه بدهی.'],
  ['🤝','بازی جوانمردانه','با دیگر بازیکنان همکاری کن، اتحاد بساز و قوانین را رعایت کن. اطلاعات بازی روی سرور ذخیره می‌شود.']
 ],
 en:[
  ['👋','Welcome, Commander!','Welcome to Global Empire. You will compete and cooperate with real players around the world.'],
  ['🗺️','The world map','Tap a country to see its flag and status. Use search to find a country.'],
  ['🏳️','Choose a country','At the beginning, you can claim only one country. Check its name and flag before confirming.'],
  ['🏗️','Build and grow','Future milestones will add economy, resources, provinces and infrastructure.'],
  ['🤝','Play fair','Work with other players, form alliances and respect the rules. Game data is stored on the server.']
 ]};
const dict={
 fa:{season:'فصل اول · نظم نوین',headline:'سرنوشت جهان در دستان توست',subhead:'کشورت را انتخاب کن، اقتصاد بساز و وارد تاریخ شو.',players:'فرماندهان',countries:'کشورهای آزاد',worldClock:'ساعت جهان',mapLabel:'نقشه راهبردی',chooseCountry:'کشور خود را انتخاب کنید',mapHint:'برای مشاهده اطلاعات، روی کشور موردنظر بزنید.',selectHint:'هنوز کشوری انتخاب نشده است',claim:'انتخاب این کشور',search:'جستجوی کشور...',confirm:'آیا برای انتخاب این کشور مطمئن هستید؟',login:'برای مالکیت کشور، بازی باید از داخل ربات بله باز شود.',unavailable:'این کشور قبلاً انتخاب شده یا در دسترس نیست.',owned:'مالکیت ثبت شد.',owner:'وضعیت: آزاد برای انتخاب',loading:'در حال بارگذاری نقشه...'},
 en:{season:'SEASON ONE · NEW ORDER',headline:'The fate of the world is in your hands',subhead:'Choose your country, build an economy and make history.',players:'Commanders',countries:'Unclaimed countries',worldClock:'World clock',mapLabel:'STRATEGIC MAP',chooseCountry:'Choose your country',mapHint:'Tap a country to inspect it.',selectHint:'No country selected yet',claim:'Claim this country',search:'Search countries...',confirm:'Are you sure you want to claim this country?',login:'Open the game from the Bale bot to claim a country.',unavailable:'This country is already claimed or unavailable.',owned:'Country claimed successfully.',owner:'Status: Available',loading:'Loading world map...'}
};
let lang=localStorage.getItem('wge-language'), countries=[], selected=null;
const $=s=>document.querySelector(s), t=k=>dict[lang]?.[k]||k;
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function setLang(l){const first=!lang;lang=l;localStorage.setItem('wge-language',l);document.documentElement.lang=l;document.documentElement.dir=l==='fa'?'rtl':'ltr';document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));$('#search').placeholder=t('search');$('#language').classList.add('hidden');$('#game').classList.remove('hidden');if(countries.length)renderMap();if(first && !sessionStorage.getItem('wge-tutorial-seen')) startTutorial();}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
$('#langToggle').onclick=()=>setLang(lang==='fa'?'en':'fa');
let tutorialStep=0;
function startTutorial(){tutorialStep=0;$('#tutorial').classList.remove('hidden');drawTutorial();}
function drawTutorial(){const steps=tutorialText[lang];const s=steps[tutorialStep];$('#tutorialArt').textContent=s[0];$('#tutorialTitle').textContent=s[1];$('#tutorialText').textContent=s[2];$('#tutorialKicker').textContent=(lang==='fa'?'آموزش شروع · ':'START GUIDE · ')+(tutorialStep+1)+'/'+steps.length;$('#tutorialNext').textContent=tutorialStep===steps.length-1?(lang==='fa'?'شروع بازی':'Start playing'):(lang==='fa'?'بعدی':'Next');$('#tutorialSkip').textContent=lang==='fa'?'رد کردن':'Skip';$('#stepdots').innerHTML=steps.map((_,i)=>`<i class="${i===tutorialStep?'active':''}"></i>`).join('');}
function finishTutorial(){sessionStorage.setItem('wge-tutorial-seen','1');$('#tutorial').classList.add('hidden');}
$('#tutorialNext').onclick=()=>{if(tutorialStep<tutorialText[lang].length-1){tutorialStep++;drawTutorial()}else finishTutorial()};
$('#tutorialSkip').onclick=finishTutorial;
function countryName(c){return lang==='fa'?c.name_fa:c.name_en}
function renderInfo(c){selected=c;document.querySelectorAll('.country-shape').forEach(p=>p.classList.toggle('selected',p.dataset.id===c.id));$('#countryInfo').innerHTML=`<div class="country-details"><span class="flag">${c.flag||'🏳️'}</span><div><strong>${countryName(c)}</strong><small>${c.owner_player_id?`ID ${c.owner_player_id}`:t('owner')}</small></div></div>`;$('#claim').disabled=!!c.owner_player_id;$('#claim').textContent=t('claim')}
async function loadCountries(){try{const r=await fetch(`${API}/api/countries`);if(!r.ok)throw Error();countries=await r.json();$('#freeCount').textContent=countries.filter(c=>!c.owner_player_id).length; }catch{countries=[];$('#freeCount').textContent='—';}}
async function renderMap(){
 const host=$('#map');host.innerHTML=`<div class="empty">${t('loading')}</div>`;
 try{
 const r=await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');const topo=await r.json();
 const topojson=await import('https://cdn.jsdelivr.net/npm/topojson-client@3/+esm');
 const geo=topojson.feature(topo,topo.objects.countries);
 const W=960,H=440,project=([lon,lat])=>[(lon+180)/360*W,(90-lat)/180*H];
 function path(coords){return coords.map(poly=>poly.map(ring=>ring.map((p,i)=>{const [x,y]=project(p);return `${i?'L':'M'}${x.toFixed(1)},${y.toFixed(1)}`}).join(' ')+' Z').join(' ')).join(' ')}
 const paths=geo.features.map(f=>{const id=String(f.id).padStart(3,'0');const c=countries.find(x=>x.id===id);const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;return `<path class="country-shape ${c?.owner_player_id?'owned':''}" data-id="${c?.id||id}" d="${path(polys)}"><title>${c?countryName(c):'Country'}</title></path>`}).join('');
 host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="World map">${paths}</svg>`;
 host.querySelectorAll('path').forEach(p=>p.addEventListener('click',()=>{const c=countries.find(x=>x.id===p.dataset.id);if(c)renderInfo(c)}));
 }catch(e){host.innerHTML='<div class="empty">Map data could not be loaded. Check internet access.</div>';}
}
$('#search').addEventListener('input',e=>{const q=e.target.value.toLocaleLowerCase();const c=countries.find(x=>countryName(x).toLocaleLowerCase().includes(q)||x.id.toLowerCase()===q);if(c)renderInfo(c);});
$('#claim').onclick=async()=>{if(!selected||!confirm(t('confirm')))return;const initData=window.Bale?.WebApp?.initData||window.Telegram?.WebApp?.initData||'';if(!initData){toast(t('login'));return;}try{const r=await fetch(`${API}/api/countries/${selected.id}/claim`,{method:'POST',headers:{'Content-Type':'application/json','X-Bale-Init-Data':initData},body:'{}'});const data=await r.json();if(!r.ok)throw Error(data.error);toast(t('owned'));await loadCountries();renderInfo(countries.find(c=>c.id===selected.id));renderMap();}catch(e){toast(e.message==='BALE_AUTH_INVALID'?t('login'):t('unavailable'));}};
function clock(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString(lang==='fa'?'fa-IR':'en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC';}
if(lang){setLang(lang);loadCountries().then(renderMap);}else{$('#language').classList.remove('hidden');}
setInterval(clock,1000);clock();