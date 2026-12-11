import { calculateWages } from './wage.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const getLang = () => (localStorage.getItem('mgnregs-language') === 'hi' ? 'hi' : 'en');
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = (fn) => { try { fn(); } catch (e) { console.warn('Enhancement skipped:', e.message); } };
document.documentElement.classList.add('js');

/* ---------- Hindi text for data-i18n elements ---------- */
const HI = {
  'hero.eyebrow': '<i></i> डिजिटल सामुदायिक सेवाएँ',
  'hero.title': 'ग्रामीण भारत को सशक्त बनाएँ।<br><em>अवसर पैदा करें।</em>',
  'hero.text': 'काम की श्रेणियाँ देखें, काम की माँग जमा करें और एक आसान डिजिटल पोर्टल पर अपने आवेदन की स्थिति देखें।',
  'hero.t1': '✓ आसान काम की माँग', 'hero.t2': '✓ आवेदन ट्रैकिंग', 'hero.t3': '✓ सामुदायिक सहायता',
  'stat.apps': 'काम की माँगें', 'stat.pending': 'लंबित माँगें', 'stat.users': 'पंजीकृत डेमो उपयोगकर्ता', 'stat.access': 'पोर्टल उपलब्धता',
  'svc.title': 'आपकी ज़रूरत की हर सेवा, <em>एक ही जगह।</em>', 'svc.text': 'साफ़ और आसान इंटरफ़ेस से ज़रूरी सुविधाओं तक पहुँचें।',
  'svc.apply.t': 'काम माँगें', 'svc.apply.p': 'जॉब कार्ड और स्थान की जानकारी के साथ काम की माँग जमा करें।', 'svc.apply.b': 'अभी आवेदन करें →',
  'svc.track.t': 'आवेदन ट्रैक करें', 'svc.track.p': 'जमा की गई माँगें और उनकी ताज़ा स्थिति देखें।', 'svc.track.b': 'अभी देखें →',
  'svc.explore.t': 'काम देखें', 'svc.explore.p': 'ग्रामीण विकास और सामुदायिक कार्यों की श्रेणियाँ देखें।', 'svc.explore.b': 'काम देखें →',
  'svc.help.t': 'सहायता', 'svc.help.p': 'इस शैक्षणिक पोर्टल के बारे में संदेश भेजें।', 'svc.help.b': 'संपर्क करें →',
  'tool.calc.t': 'मज़दूरी कैलकुलेटर', 'tool.calc.p': 'काम के दिनों से अपनी कमाई का अनुमान लगाएँ।',
  'tool.faq.t': 'सहायता केंद्र (FAQ)', 'tool.faq.p': 'खाता, माँग और मज़दूरी के सवालों के जवाब।',
  'tool.card.t': 'डिजिटल जॉब कार्ड', 'tool.card.p': 'QR कोड के साथ आपका डेमो जॉब कार्ड।',
  'gal.title': 'मिलकर बनाएँ <em>बेहतर गाँव।</em>', 'gal.text': 'इस डेमो पोर्टल में दिखाई गई कार्य गतिविधियाँ देखें।',
  'how.title': 'यह कैसे <em>काम करता है?</em>',
  'how.1t': 'खाता बनाएँ', 'how.1p': 'अपने नाम, ईमेल और सुरक्षित पासवर्ड से पंजीकरण करें।',
  'how.2t': 'काम की माँग जमा करें', 'how.2p': 'फ़ॉर्म में जॉब कार्ड और काम की जानकारी भरें।',
  'how.3t': 'आवेदन ट्रैक करें', 'how.3p': 'डैशबोर्ड में स्थिति और एडमिन के अपडेट देखें।', 'how.link': 'अपनी शुरुआत करें →',
  'tm.title': 'उपयोगकर्ता <em>क्या कहते हैं।</em>', 'tm.text': 'इस डेमो के लिए लिखी गई नमूना प्रतिक्रियाएँ।',
  'cta.title': 'आपका अवसर <em>यहीं से शुरू होता है।</em>', 'cta.text': 'खाता बनाएँ और डेमो पोर्टल की सुविधाएँ देखें।'
};
function applyI18n() {
  const lang = getLang();
  $$('[data-i18n]').forEach((el) => {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    el.innerHTML = lang === 'hi' && HI[el.dataset.i18n] ? HI[el.dataset.i18n] : el.dataset.en;
  });
}

/* ---------- Toasts (server notices become pop-ups) ---------- */
function toast(message, type = 'info', ms = 6000) {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  const msg = document.createElement('span'); msg.textContent = message;
  const x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Dismiss'); x.textContent = '×';
  const close = () => { t.classList.add('toast-out'); setTimeout(() => t.remove(), 250); };
  x.addEventListener('click', close);
  t.append(msg, x); box.appendChild(t);
  setTimeout(close, type === 'error' ? ms + 2500 : ms);
}
safe(() => $$('.alert').forEach((a) => {
  const type = a.classList.contains('alert-error') ? 'error' : a.classList.contains('alert-success') ? 'success' : 'info';
  toast(a.textContent.trim(), type);
  const p = a.parentElement; (p && p.classList.contains('container') && p.children.length === 1 ? p : a).remove();
}));
window.portalToast = toast;

/* ---------- Password eye + strength meter ---------- */
safe(() => $$('input[type="password"]').forEach((input) => {
  const wrap = document.createElement('span'); wrap.className = 'pw-wrap';
  input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
  const eye = document.createElement('button'); eye.type = 'button'; eye.className = 'pw-eye';
  eye.setAttribute('aria-label', 'Show password'); eye.textContent = '👁';
  eye.addEventListener('click', () => {
    const show = input.type === 'password'; input.type = show ? 'text' : 'password';
    eye.textContent = show ? '🙈' : '👁'; eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
  wrap.appendChild(eye);
  if (input.autocomplete === 'new-password') {
    const meter = document.createElement('span'); meter.className = 'pw-meter'; meter.innerHTML = '<span class="pw-bar"><i></i></span><em></em>';
    wrap.insertAdjacentElement('afterend', meter);
    const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
    input.addEventListener('input', () => {
      const v = input.value; let score = 0;
      if (v.length >= 8) score++; if (v.length >= 12) score++;
      if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++; if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) score++;
      if (!v) score = -1; else if (v.length < 8) score = 0;
      meter.dataset.level = String(Math.max(score, 0));
      $('i', meter).style.width = v ? `${Math.max(score, 0) * 25 || 8}%` : '0';
      $('em', meter).textContent = v ? labels[Math.max(score, 0)] : '';
    });
  }
}));

/* ---------- Spinner on submit ---------- */
safe(() => {
  $$('form').forEach((form) => form.addEventListener('submit', () => {
    const btn = $('button[type="submit"], button:not([type])', form);
    if (!btn || btn.dataset.noSpinner !== undefined || form.id === 'chat-form' || form.id === 'wage-form') return;
    setTimeout(() => { btn.classList.add('is-loading'); btn.disabled = true; }, 0);
  }));
  window.addEventListener('pageshow', () => $$('.is-loading').forEach((b) => { b.classList.remove('is-loading'); b.disabled = false; }));
});

/* ---------- Animated counters ---------- */
safe(() => {
  const els = $$('[data-count]'); if (!els.length) return;
  const run = (el) => {
    const end = Number(el.dataset.count) || 0;
    if (reduceMotion || end === 0) { el.textContent = end.toLocaleString('en-IN'); return; }
    const t0 = performance.now(), dur = 1300;
    const tick = (t) => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .4 });
  els.forEach((el) => { el.textContent = '0'; io.observe(el); });
});

/* ---------- Scroll reveal ---------- */
safe(() => {
  const targets = $$('.reveal,.section-heading,.service-card,.tool-card,.bento-card,.step-card,.hl-card,.preview-copy,.preview-mock,.role-card,.about-stats>div,.hl-card,.stat-card,.tm-card,.cta-panel,.feature-copy,.feature-photo,.faq-item,.slider,.att-wrap,.pay-summary>div,.calc-layout>*');
  targets.forEach((el) => el.classList.add('reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) { targets.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((el) => io.observe(el));
  setTimeout(() => targets.forEach((el) => el.classList.add('in')), 2500); // safety net
});

/* ---------- Image slider ---------- */
safe(() => {
  const root = $('#work-slider'); if (!root) return;
  const track = $('.slider-track', root), cards = $$('.slide-card', root), dotsBox = $('#slider-dots');
  const step = () => (cards[0] ? cards[0].getBoundingClientRect().width + 18 : 300);
  cards.forEach((_, i) => { const d = document.createElement('button'); d.type = 'button'; d.tabIndex = -1; d.addEventListener('click', () => track.scrollTo({ left: i * step(), behavior: 'smooth' })); dotsBox.appendChild(d); });
  const dots = $$('button', dotsBox);
  const sync = () => { const i = Math.round(track.scrollLeft / step()); dots.forEach((d, n) => d.classList.toggle('on', n === i)); };
  track.addEventListener('scroll', () => requestAnimationFrame(sync)); sync();
  const go = (dir) => { const max = track.scrollWidth - track.clientWidth; if (dir > 0 && track.scrollLeft >= max - 4) track.scrollTo({ left: 0, behavior: 'smooth' }); else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: max, behavior: 'smooth' }); else track.scrollBy({ left: dir * step(), behavior: 'smooth' }); };
  $('.slider-prev', root).addEventListener('click', () => go(-1)); $('.slider-next', root).addEventListener('click', () => go(1));
  if (reduceMotion) return;
  let paused = false; ['mouseenter', 'focusin', 'touchstart'].forEach((ev) => root.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => root.addEventListener(ev, () => { paused = false; }));
  setInterval(() => { if (!paused && !document.hidden) go(1); }, 4500);
});

/* ---------- Attendance calendar ---------- */
safe(() => {
  const grid = $('#att-grid'); if (!grid) return;
  const rows = JSON.parse(grid.dataset.records || '[]'), byDate = {};
  rows.forEach((r) => { if (byDate[r.d] !== 'Present') byDate[r.d] = r.s; });
  const last = rows.length ? rows[0].d.split('-').map(Number) : null;
  const now = new Date(); let y = last ? last[0] : now.getFullYear(), m = last ? last[1] - 1 : now.getMonth();
  const draw = () => {
    $('#att-title').textContent = new Date(y, m, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    let html = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<b>${d}</b>`).join(''), p = 0, a = 0;
    for (let i = 0; i < first; i++) html += '<span class="att-empty"></span>';
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, s = byDate[key];
      if (s === 'Present') p++; else if (s === 'Absent') a++;
      html += `<span class="att-day${s ? ' att-' + s.toLowerCase() : ''}" ${s ? `title="${s}"` : ''}>${d}</span>`;
    }
    grid.innerHTML = html; $('#att-present').textContent = p; $('#att-absent').textContent = a;
  };
  $('#att-prev').addEventListener('click', () => { m--; if (m < 0) { m = 11; y--; } draw(); });
  $('#att-next').addEventListener('click', () => { m++; if (m > 11) { m = 0; y++; } draw(); });
  draw();
});

/* ---------- Wage calculator ---------- */
safe(() => {
  const form = $('#wage-form'); if (!form) return;
  const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const update = () => {
    const r = calculateWages({ days: $('#calc-days').value, dailyWage: $('#calc-wage').value, deduction: $('#calc-cut').value });
    const err = $('#calc-error'); err.hidden = r.ok; err.textContent = r.ok ? '' : r.error;
    const set = (id, v) => { $(id).textContent = r.ok ? money(v) : '₹0'; };
    set('#res-net', r.net); set('#res-gross', r.gross); set('#res-cut', r.deduction); set('#res-day', r.dailyWage); set('#res-week', r.perWeek);
  };
  form.addEventListener('input', update); form.addEventListener('submit', (e) => e.preventDefault()); update();
});

/* ---------- Help chatbot ---------- */
const KB = [
  { k: ['hello', 'hi', 'hey', 'namaste', 'नमस्ते'], en: 'Hello! Ask me about applying for work, job card, wages, attendance, complaints or your password.', hi: 'नमस्ते! आप काम के आवेदन, जॉब कार्ड, मज़दूरी, हाज़िरी, शिकायत या पासवर्ड के बारे में पूछ सकते हैं।' },
  { k: ['apply', 'request work', 'application', 'aavedan', 'आवेदन', 'काम माँग', 'kaam'], en: 'To request work: log in, open <a href="/apply">Request Work</a>, fill in your job card, district and work type, then submit. Track it from your <a href="/dashboard">dashboard</a>.', hi: 'काम माँगने के लिए लॉगिन करें, <a href="/apply">काम माँगें</a> खोलें, जॉब कार्ड, ज़िला और काम का प्रकार भरें। स्थिति <a href="/dashboard">डैशबोर्ड</a> में देखें।' },
  { k: ['job card', 'jobcard', 'qr', 'जॉब कार्ड'], en: 'Your demo <a href="/job-card">Digital Job Card</a> has a QR code that anyone can scan to verify your name and card number.', hi: 'आपके <a href="/job-card">डिजिटल जॉब कार्ड</a> पर QR कोड है, जिसे स्कैन करके नाम और कार्ड नंबर जाँचा जा सकता है।' },
  { k: ['wage', 'payment', 'salary', 'paisa', 'majduri', 'मज़दूरी', 'मजदूरी', 'भुगतान', 'पैसा'], en: 'Check your records in <a href="/payments">Wage Tracking</a> or estimate earnings with the <a href="/wage-calculator">Wage Calculator</a>.', hi: 'अपने रिकॉर्ड <a href="/payments">मज़दूरी ट्रैकिंग</a> में देखें या <a href="/wage-calculator">मज़दूरी कैलकुलेटर</a> से अनुमान लगाएँ।' },
  { k: ['attendance', 'present', 'absent', 'haziri', 'हाज़िरी', 'हाजिरी'], en: 'See your monthly calendar in <a href="/attendance">Attendance</a>. Green is present and red is absent.', hi: '<a href="/attendance">हाज़िरी</a> में मासिक कैलेंडर देखें। हरा मतलब उपस्थित, लाल मतलब अनुपस्थित।' },
  { k: ['complaint', 'grievance', 'problem', 'shikayat', 'शिकायत'], en: 'Raise a complaint in the <a href="/grievances">Grievance Centre</a> and track its status there.', hi: '<a href="/grievances">शिकायत केंद्र</a> में शिकायत दर्ज करें और उसकी स्थिति देखें।' },
  { k: ['password', 'forgot', 'reset', 'login', 'पासवर्ड', 'लॉगिन'], en: 'Forgot your password? Use <a href="/forgot-password">Reset password</a>. New here? <a href="/register">Create an account</a>.', hi: 'पासवर्ड भूल गए? <a href="/forgot-password">पासवर्ड रीसेट</a> करें। नए हैं? <a href="/register">खाता बनाएँ</a>।' },
  { k: ['contact', 'support', 'help', 'sampark', 'संपर्क', 'सहायता'], en: 'You can message us from the <a href="/contact">Contact page</a> or read the <a href="/faq">FAQ</a>.', hi: 'आप <a href="/contact">संपर्क पेज</a> से संदेश भेज सकते हैं या <a href="/faq">FAQ</a> पढ़ें।' },
  { k: ['otp', 'two-step', 'two step', 'verification code', 'ओटीपी'], en: 'Turn on two-step login in your <a href="/profile">Profile</a>. After your password we email a 6-digit code that expires in 10 minutes.', hi: '<a href="/profile">प्रोफ़ाइल</a> में टू-स्टेप लॉगिन चालू करें। पासवर्ड के बाद ईमेल पर 6 अंकों का कोड आएगा जो 10 मिनट में समाप्त हो जाता है।' },
  { k: ['official', 'government', 'real', 'सरकारी'], en: 'This is a student-built educational demo, not an official government website. Never share Aadhaar, bank details or OTPs here.', hi: 'यह छात्रों द्वारा बनाया गया शैक्षणिक डेमो है, सरकारी वेबसाइट नहीं। यहाँ आधार, बैंक विवरण या OTP साझा न करें।' }
];
const CHIPS = { en: ['How to apply?', 'Wage status', 'Forgot password', 'Contact support'], hi: ['आवेदन कैसे करें?', 'मज़दूरी की स्थिति', 'पासवर्ड भूल गया', 'संपर्क करें'] };
safe(() => {
  const openBtn = $('#chat-open'), panel = $('#chat-panel'); if (!openBtn || !panel) return;
  const log = $('#chat-log'), chips = $('#chat-chips'), form = $('#chat-form'), input = $('#chat-input');
  const add = (html, who, asText) => { const b = document.createElement('div'); b.className = `msg msg-${who}`; if (asText) b.textContent = html; else b.innerHTML = html; log.appendChild(b); log.scrollTop = log.scrollHeight; };
  const answer = (q) => {
    const text = q.toLowerCase(); let best = null, score = 0;
    KB.forEach((e) => { const s = e.k.filter((w) => text.includes(w)).length; if (s > score) { score = s; best = e; } });
    const lang = getLang();
    add(best ? best[lang] : (lang === 'hi' ? 'माफ़ कीजिए, मुझे जवाब नहीं मिला। कृपया <a href="/faq">FAQ</a> देखें या <a href="/contact">संपर्क</a> करें।' : "Sorry, I couldn't find an answer. Please check the <a href=\"/faq\">FAQ</a> or <a href=\"/contact\">contact us</a>."), 'bot');
  };
  const renderChips = () => { chips.innerHTML = ''; CHIPS[getLang()].forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => { const t = CHIPS[getLang()][i]; add(t, 'user', true); answer(t); }); chips.appendChild(b); }); };
  let greeted = false;
  const toggle = (open) => {
    panel.hidden = !open; openBtn.setAttribute('aria-expanded', String(open));
    if (open) { if (!greeted) { add(getLang() === 'hi' ? 'नमस्ते! मैं पोर्टल सहायक हूँ। आप क्या जानना चाहते हैं?' : 'Hi! I am the portal helper. What would you like to know?', 'bot'); greeted = true; } renderChips(); input.focus(); }
  };
  openBtn.addEventListener('click', () => toggle(panel.hidden));
  $('#chat-close').addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const q = input.value.trim(); if (!q) return; add(q, 'user', true); input.value = ''; answer(q); });
});

/* ---------- Read aloud ---------- */
safe(() => {
  const btn = $('#read-aloud'); if (!btn || !('speechSynthesis' in window)) return;
  btn.hidden = false;
  const stop = () => { window.speechSynthesis.cancel(); btn.textContent = '🔊'; btn.classList.remove('on'); };
  btn.addEventListener('click', () => {
    if (window.speechSynthesis.speaking) return stop();
    const main = $('main'); if (!main) return;
    const u = new SpeechSynthesisUtterance(main.innerText.replace(/\s+/g, ' ').slice(0, 2500));
    u.lang = getLang() === 'hi' ? 'hi-IN' : 'en-IN'; u.onend = stop; u.onerror = stop;
    btn.textContent = '⏹'; btn.classList.add('on'); window.speechSynthesis.speak(u);
  });
  window.addEventListener('pagehide', () => window.speechSynthesis.cancel());
});

/* ---------- OTP page: auto submit + resend countdown ---------- */
safe(() => {
  const code = $('#otp-code'); if (!code) return;
  code.addEventListener('input', () => { code.value = code.value.replace(/\D/g, '').slice(0, 6); if (code.value.length === 6) $('#otp-form').requestSubmit(); });
  const btn = $('#otp-resend'); if (!btn) return;
  let left = Number(btn.dataset.cooldown) || 0; const label = btn.textContent;
  const paint = () => { btn.disabled = left > 0; btn.textContent = left > 0 ? `${label} in ${left}s` : label; };
  paint(); if (left > 0) { const t = setInterval(() => { left -= 1; paint(); if (left <= 0) clearInterval(t); }, 1000); }
});

/* ---------- Language toggle hook ---------- */
applyI18n();
const langBtn = $('#language-toggle');
if (langBtn) langBtn.addEventListener('click', () => { applyI18n(); const chipsBox = $('#chat-chips'); if (chipsBox && !$('#chat-panel').hidden) { $$('button', chipsBox).forEach((b, i) => { b.textContent = CHIPS[getLang()][i]; }); } });
