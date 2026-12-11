const toggle=document.querySelector('.nav-toggle');const nav=document.querySelector('.main-nav');
if(toggle&&nav){const close=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';};toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'×':'☰';});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))close();});}
const translations={en:{'Home':'Home','Explore Work':'Explore Work','About':'About','Contact':'Contact','Login':'Login','Create Account':'Create Account','Get Started':'Get Started','Explore Services':'Explore Services','OUR SERVICES':'OUR SERVICES'},hi:{'Home':'होम','Explore Work':'काम देखें','About':'परिचय','Contact':'संपर्क','Login':'लॉगिन','Create Account':'खाता बनाएँ','Get Started':'शुरू करें','Explore Services':'सेवाएँ देखें','OUR SERVICES':'हमारी सेवाएँ','Services ▾':'सेवाएँ ▾','Explore Work':'काम देखें','Notifications':'सूचनाएँ','Alerts':'सूचनाएँ','Dashboard':'डैशबोर्ड','Admin':'एडमिन','Officer':'अधिकारी','Join Portal':'पोर्टल से जुड़ें','Logout':'लॉगआउट','COMMUNITY DEVELOPMENT':'सामुदायिक विकास','SIMPLE PROCESS':'सरल प्रक्रिया','COMMUNITY VOICES':'समुदाय की आवाज़','GET STARTED TODAY':'आज ही शुरू करें','Contact':'संपर्क','About':'परिचय'}};
const langButton=document.getElementById('language-toggle');let lang=localStorage.getItem('mgnregs-language')||'en';
function applyLanguage(){document.documentElement.lang=lang;document.querySelectorAll('.main-nav a,.main-nav .btn,.hero-actions a,.section-heading .eyebrow').forEach(el=>{const key=el.dataset.originalText||(el.textContent||'').trim();if(!el.dataset.originalText)el.dataset.originalText=key;const value=translations[lang][key];if(value)el.textContent=value;});if(langButton)langButton.textContent=lang==='en'?'हिन्दी':'English';}
if(langButton){applyLanguage();langButton.addEventListener('click',()=>{lang=lang==='en'?'hi':'en';localStorage.setItem('mgnregs-language',lang);applyLanguage();});}
document.querySelectorAll('input[type="date"]').forEach(input=>{input.min=new Date().toISOString().split('T')[0];});

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').catch(err=>console.warn('PWA registration skipped:',err.message)));}

const themeToggle=document.getElementById('theme-toggle');
let theme=localStorage.getItem('mgnregs-theme')||'light';
function applyTheme(){document.body.classList.toggle('dark-theme',theme==='dark');if(themeToggle)themeToggle.textContent=theme==='dark'?'☀':'◐';}
applyTheme();
if(themeToggle)themeToggle.addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('mgnregs-theme',theme);applyTheme();});
