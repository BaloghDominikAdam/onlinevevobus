const C = window.CONFIG;
document.documentElement.classList.add('js');
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = n => Math.round(n).toLocaleString('hu-HU').replace(/\u00a0/g, ' ');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Megosztott állapot a Three.js 3D háttérhez, hogy minden szekció mozgása a témához kapcsolódjon */
window.__hero3dState = {
  calc: { missed: 3, avg: 80000, conv: 40, monthlyLost: 415680, yearlyLost: 4988160, paybackClients: 4, roiMultiple: 17 },
  stepsProgress: 0,
  activeIndustry: -1,
  activePkgCol: 0,
  formProgress: 0
};

/* ---------- Tartalom renderelése a CONFIG-ból ---------- */
const ICONS = [
  '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  '<path d="M3 13l2-5h14l2 5v5h-3v-2H6v2H3z"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
  '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
];
$$('[data-brand]').forEach(el => el.textContent = C.BRAND);
{ const m = C.BRAND.match(/^(.+?)([A-ZÁÉÍÓÖŐÚÜŰ].*)$/), cut = m ? m[1].length : 3;
  $('.logo').innerHTML = `${esc(C.BRAND.slice(0, cut))}<span>${esc(C.BRAND.slice(cut))}</span>`; }

/* Hogyan működik buborékok: saját, görgetéshez kötött lépcsőzetes animációval (.step-bubble) */
$('#steps').innerHTML = C.steps.map(([t, d], idx) => `<li class="glass step-bubble" data-step="${idx}"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');
$('#industries').innerHTML = C.industries.map(([t, who, d], i) => `<article class="card glass spot rv" data-ind="${i}" tabindex="0"><span class="ic c${i % 4}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[i % 4]}</svg></span><h3>${esc(t)}</h3><p class="who">${esc(who)}</p><p>${esc(d)}</p></article>`).join('');
$('#faq').innerHTML = C.faq.map(([q, a]) => `<details class="glass rv"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');

const yes = '<span class="yes" aria-hidden="true">✓</span><span class="vh">Tartalmazza</span>';
const no = '<span class="no" aria-hidden="true">–</span><span class="vh">Nem tartalmazza</span>';
$('#matrix').innerHTML =
  `<thead><tr><th><span class="vh">Funkció</span></th>${C.packages.map(p => `<th class="${p.featured ? 'feat' : ''}">${p.featured ? '<span class="badge">Ajánlott</span>' : ''}<span class="pn">${esc(p.name)}</span><small>${esc(p.sub)}</small><b>${fmt(p.setup)} Ft</b><small>egyszeri díj</small><b class="m">${fmt(p.monthly)} Ft / hó</b></th>`).join('')}</tr></thead>` +
  `<tbody>${C.features.map(([f, v], k) => `<tr style="--r:${k}"><th scope="row">${esc(f)}</th>${v.map((x, i) => `<td class="${C.packages[i].featured ? 'feat' : ''}">${x ? yes : no}</td>`).join('')}</tr>`).join('')}</tbody>` +
  `<tfoot><tr><td></td>${C.packages.map(p => `<td class="${p.featured ? 'feat' : ''}"><a href="#konzultacio" class="btn ${p.featured ? '' : 'btn-ghost'}" data-pkg="${p.id}">Ezt választom</a></td>`).join('')}</tr></tfoot>`;

const selInd = $('#industry'), selPkg = $('#selected_package');
selInd.innerHTML = '<option value="">Válassz tevékenységi kört…</option>' + C.industryOptions.map(o => `<option>${esc(o)}</option>`).join('');
selPkg.innerHTML = [C.freeSampleOption, ...C.packages.map(p => p.option)].map(o => `<option>${esc(o)}</option>`).join('');
$('#times').innerHTML = C.timeOptions.map(t => `<label><input type="radio" name="preferred_time" value="${esc(t)}"><span>${esc(t)}</span></label>`).join('');

/* Gombok → csomag előválasztása az űrlapon */
const pkgValue = id => id === 'sample' || id === 'consult' ? C.freeSampleOption : (C.packages.find(p => p.id === id) || {}).option;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pkg]'); if (!b) return;
  selPkg.value = pkgValue(b.dataset.pkg) || selPkg.value;
});

/* ---------- Menü, haladásjelző, megjelenés ---------- */
const burger = $('.burger'), menu = $('#menu');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
const bar = $('.progress');
$$('.rv').forEach((el, i) => el.style.setProperty('--d', (i % 3) * 0.08 + 's'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } }), { threshold: .08 });
$$('.rv').forEach(el => io.observe(el));

/* ---------- Hogyan működik buborékok: görgetésre lépcsőzetesen emelkednek fel ---------- */
const stepsSec = $('#hogyan');
const stepsList = $('#steps');
const stepBubbles = $$('.step-bubble', stepsList);
const clamp01 = x => Math.min(1, Math.max(0, x));
const easeOutCubic = x => 1 - Math.pow(1 - x, 3);

function updateStepsStaircase() {
  if (!stepsSec || !stepsList || !stepBubbles.length) return;
  if (reduce) {
    stepsSec.style.setProperty('--step-prog', '1');
    window.__hero3dState.stepsProgress = 1;
    stepBubbles.forEach(li => {
      li.style.opacity = '1';
      li.style.transform = '';
      li.classList.add('is-lit');
    });
    return;
  }

  const rect = stepsList.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  // A szakasz belépésétől (vh * 0.94) addig követjük, amíg a buboréksor a képernyő közép-felső részébe ér (vh * 0.36)
  const startY = vh * 0.94;
  const endY = vh * 0.36;
  const rawProgress = clamp01((startY - rect.top) / Math.max(120, startY - endY));

  stepsSec.style.setProperty('--step-prog', rawProgress.toFixed(3));
  window.__hero3dState.stepsProgress = rawProgress;

  const isDesktop = window.innerWidth > 900;
  const desktopBaseOx = [-10, 0, 12];
  const desktopBaseOy = [44, 14, -16];

  stepBubbles.forEach((li, idx) => {
    // Késleltetett ablakok: 1. buborék (0.00..0.44), 2. buborék (0.24..0.68), 3. buborék (0.48..0.92)
    const winStart = idx * 0.24;
    const winEnd = winStart + 0.44;
    const localP = clamp01((rawProgress - winStart) / (winEnd - winStart));
    const eased = easeOutCubic(localP);

    const baseOx = isDesktop ? desktopBaseOx[idx] : 0;
    const baseOy = isDesktop ? desktopBaseOy[idx] : 0;
    // Lépcsőzetes emelkedés: az utolsó buborék mélyebbről emelkedik feljebb, igazi lépcsőfok-érzetet adva
    const extraRise = (1 - eased) * (54 + idx * 14);
    const scale = 0.94 + eased * 0.06;

    li.style.opacity = eased.toFixed(3);
    li.style.transform = `translate(${baseOx}px, ${(baseOy + extraRise).toFixed(1)}px) scale(${scale.toFixed(4)})`;
    li.classList.toggle('is-lit', eased > 0.72);
  });
}

function onScrollUpdate() {
  const h = document.documentElement;
  bar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
  updateStepsStaircase();
}
addEventListener('scroll', onScrollUpdate, { passive: true });
addEventListener('resize', updateStepsStaircase, { passive: true });
updateStepsStaircase();

/* Főcím: szavankénti belépő animáció */
const h1 = $('h1'); h1.setAttribute('aria-label', h1.textContent.trim());
let wi = 0;
const splitWords = node => [...node.childNodes].forEach(n => {
  if (n.nodeType === 3) {
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(t => {
      if (!t) return;
      if (/^\s+$/.test(t)) { frag.append(' '); return; }
      const sp = document.createElement('span'); sp.className = 'w'; sp.style.setProperty('--i', wi++); sp.setAttribute('aria-hidden', 'true'); sp.textContent = t; frag.append(sp);
    });
    n.replaceWith(frag);
  } else if (n.nodeType === 1) splitWords(n);
});
splitWords(h1);

/* ---------- Veszteség-kalkulátor + Iparági gyorsválasztók & 3D kapcsolat ---------- */
const inp = id => $('#' + id);
const shown = { monthly: 0, yearly: 0 };
function animateTo(el, key, to) {
  const box = el.parentElement; box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
  const from = shown[key], t0 = performance.now(); shown[key] = to;
  const tick = t => { const p = Math.min((t - t0) / 400, 1); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1 && !reduce) requestAnimationFrame(tick); else el.textContent = fmt(to); };
  requestAnimationFrame(tick);
}

function updateRangeFill(slider) {
  const min = +slider.min || 0, max = +slider.max || 100, val = +slider.value || 0;
  const pct = ((val - min) / Math.max(1, max - min)) * 100;
  slider.style.setProperty('--fill', pct.toFixed(1) + '%');
}

function calc() {
  const missed_calls_per_week = +inp('missed_calls_per_week').value;
  const avg_order_value = +inp('avg_order_value').value;
  const conversion_rate = +inp('conversion_rate').value;

  $$('.sliders input[type=range]').forEach(updateRangeFill);

  const monthly_lost_clients = missed_calls_per_week * 4.33 * (conversion_rate / 100);
  const monthly_lost_revenue = monthly_lost_clients * avg_order_value;
  const yearly_lost_revenue = monthly_lost_revenue * 12;
  const payback_clients = Math.ceil(C.PRIORITY_PRICE / avg_order_value);
  const monthly_fee = (C.packages.find(p => p.featured) || C.packages[1]).monthly || 24900;
  const roi_multiple = Math.max(1, Math.round(monthly_lost_revenue / monthly_fee));

  inp('o_missed').textContent = missed_calls_per_week + ' db';
  inp('o_avg').textContent = fmt(avg_order_value) + ' Ft';
  inp('o_conv').textContent = conversion_rate + '%';
  animateTo(inp('monthly'), 'monthly', monthly_lost_revenue);
  animateTo(inp('yearly'), 'yearly', yearly_lost_revenue);
  inp('payback').textContent = `A ${fmt(C.PRIORITY_PRICE)} Ft-os 0–24 Ügyfélszerző csomag ára már ${payback_clients} db megmentett megrendelésből teljes egészében megtérül.`;

  /* Vizuális ROI aránysáv és megtérülési rendelés-jelzők frissítése */
  const ratioTag = $('#roiRatioTag');
  const lossBar = $('#roiLossBar');
  if (ratioTag) ratioTag.textContent = `${roi_multiple}×-es havi megtérülés`;
  if (lossBar) {
    const lossShare = Math.min(88, Math.max(18, (monthly_lost_revenue / (monthly_lost_revenue + monthly_fee)) * 100));
    lossBar.style.width = lossShare.toFixed(1) + '%';
  }
  const dotsWrap = $('#paybackDots');
  if (dotsWrap) {
    const shownDots = Math.min(payback_clients, 10);
    let dotsHtml = '';
    for (let k = 0; k < shownDots; k++) {
      dotsHtml += `<span class="p-dot" title="${k + 1}. megmentett megrendelés"></span>`;
    }
    if (payback_clients > 10) {
      dotsHtml += `<span class="p-dot extra">+${payback_clients - 10}</span>`;
    }
    dotsWrap.innerHTML = dotsHtml;
  }

  /* Élő adatok átadása a Three.js jelenetnek */
  window.__hero3dState.calc = {
    missed: missed_calls_per_week,
    avg: avg_order_value,
    conv: conversion_rate,
    monthlyLost: Math.round(monthly_lost_revenue),
    yearlyLost: Math.round(yearly_lost_revenue),
    paybackClients: payback_clients,
    roiMultiple: roi_multiple
  };

  return { missed_calls_per_week, avg_order_value, conversion_rate, monthly_lost_revenue: Math.round(monthly_lost_revenue), yearly_lost_revenue: Math.round(yearly_lost_revenue) };
}

$$('.sliders input').forEach(i => i.addEventListener('input', () => {
  $$('.preset-btn').forEach(b => b.classList.remove('is-active'));
  calc();
}));

$$('.preset-btn').forEach(btn => btn.addEventListener('click', () => {
  $$('.preset-btn').forEach(b => b.classList.remove('is-active'));
  btn.classList.add('is-active');
  inp('missed_calls_per_week').value = btn.dataset.missed;
  inp('avg_order_value').value = btn.dataset.avg;
  inp('conversion_rate').value = btn.dataset.conv;
  calc();
}));
calc();

/* ---------- Kinek ideális kártyák → 3D iparági pillér kiemelése ---------- */
$$('#industries .card').forEach((card, idx) => {
  const activate = () => {
    window.__hero3dState.activeIndustry = idx;
    $$('#industries .card').forEach((c, j) => c.classList.toggle('is-active', j === idx));
  };
  const deactivate = () => {
    if (window.__hero3dState.activeIndustry === idx) window.__hero3dState.activeIndustry = -1;
    card.classList.remove('is-active');
  };
  card.addEventListener('pointerenter', activate);
  card.addEventListener('focusin', activate);
  card.addEventListener('pointerleave', deactivate);
  card.addEventListener('focusout', deactivate);
});

/* ---------- Űrlap ---------- */
const form = $('#form'), submitBtn = $('#submitBtn'), formErr = $('#formErr');
const rules = {
  contact_name: v => v.trim().length >= 2 ? '' : 'Kérjük, add meg a neved.',
  company_name: v => v.trim() ? '' : 'Kérjük, add meg a cégneved.',
  industry: v => v ? '' : 'Kérjük, válassz tevékenységi kört.',
  phone: v => /^(\+36|0036|06)\d{8,9}$/.test(v.replace(/[\s\-\/()]/g, '')) ? '' : 'Kérjük, adj meg érvényes magyar telefonszámot (pl. +36 30 123 4567).',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Kérjük, adj meg érvényes e-mail címet.',
  preferred_time: () => form.preferred_time.value ? '' : 'Kérjük, válaszd ki, mikor hívhatunk vissza.',
  gdpr_consent: () => form.gdpr_consent.checked ? '' : 'Az adatkezelési tájékoztató elfogadása kötelező.'
};
function updateFormProgress() {
  const keys = Object.keys(rules);
  let validCount = 0;
  keys.forEach(k => {
    const val = (k === 'preferred_time' || k === 'gdpr_consent') ? '' : (form[k] ? form[k].value : '');
    if (!rules[k](val)) validCount++;
  });
  window.__hero3dState.formProgress = validCount / keys.length;
}
function check(name) {
  const msg = rules[name](name === 'preferred_time' || name === 'gdpr_consent' ? '' : form[name].value);
  $(`.err[data-for="${name}"]`).textContent = msg;
  const f = form[name]; if (f && f.setAttribute) f.setAttribute('aria-invalid', msg ? 'true' : 'false');
  updateFormProgress();
  return !msg;
}
Object.keys(rules).forEach(n => {
  const f = form[n]; if (!f) return;
  (f.length && f[0] && f[0].type === 'radio' ? [...f] : [f]).forEach(el => {
    el.addEventListener(el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT' ? 'change' : 'blur', () => check(n));
    el.addEventListener('input', updateFormProgress);
  });
});
form.addEventListener('submit', async e => {
  e.preventDefault(); formErr.textContent = '';
  if (submitBtn.disabled) return; // dupla beküldés elleni védelem
  const results = Object.keys(rules).map(check);
  if (results.includes(false)) { const bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
  if (form.website.value) return; // honeypot
  const payload = {
    contact_name: form.contact_name.value.trim(), company_name: form.company_name.value.trim(),
    industry: form.industry.value, phone: form.phone.value.trim(), email: form.email.value.trim(),
    selected_package: form.selected_package.value, preferred_time: form.preferred_time.value,
    gdpr_consent: true, loss_calculator: calc(), submitted_at: new Date().toISOString(), source: location.href
  };
  submitBtn.disabled = true; submitBtn.classList.add('loading'); submitBtn.textContent = 'Küldés folyamatban…';
  try {
    if (C.FORM_WEBHOOK_URL) {
      const res = await fetch(C.FORM_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
    } else { console.info('FORM_WEBHOOK_URL nincs beállítva, szimulált beküldés:', payload); await new Promise(r => setTimeout(r, 900)); }
    window.__hero3dState.formProgress = 1;
    showConfirm(payload);
  } catch (err) {
    submitBtn.disabled = false; submitBtn.classList.remove('loading'); submitBtn.textContent = 'Küldés';
    formErr.textContent = 'Nem sikerült elküldeni az adataidat. Próbáld újra egy perc múlva, vagy írj nekünk közvetlenül.';
  }
});
function showConfirm(p) {
  const rows = [['Név', p.contact_name], ['Cégnév', p.company_name], ['Tevékenységi kör', p.industry], ['Telefonszám', p.phone], ['E-mail', p.email], ['Érdeklődés tárgya', p.selected_package], ['Visszahívás', p.preferred_time]];
  const box = document.createElement('div'); box.className = 'glass confirm'; box.setAttribute('role', 'status');
  const h = document.createElement('h3'); h.textContent = 'Köszönjük, megkaptuk a kérésedet!'; box.append(h);
  const t = document.createElement('p'); t.textContent = `Munkanapokon a kért idősávban (${p.preferred_time}) hívunk a megadott telefonszámon.`; box.append(t);
  const dl = document.createElement('dl');
  rows.forEach(([k, v]) => { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; dl.append(dt, dd); });
  box.append(dl); $('#formArea').replaceChildren(box); box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
}
$('#year').textContent = new Date().getFullYear();

/* ---------- Számok felfutása ---------- */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
  const tick = t => { const p = Math.min((t - t0) / 1300, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1 && !reduce) requestAnimationFrame(tick); else el.textContent = end + suf; };
  requestAnimationFrame(tick); cio.unobserve(el);
}), { threshold: .6 });
$$('[data-count]').forEach(el => cio.observe(el));

/* ---------- Végtelen szövegsáv: húzható, görgetésre gyorsul, egérrel lassul ---------- */
const marquees = [];
let boost = 0, lastY = scrollY;
addEventListener('scroll', () => { const d = Math.abs(scrollY - lastY); lastY = scrollY; boost = Math.max(boost, Math.min(d, 60) * .22); }, { passive: true });
function buildMarquee(el, items, dir, base) {
  const track = $('.track', el);
  const unit = items.map(t => `<span class="m-item">${esc(t)}</span><i class="m-dot"></i>`).join('');
  let html = unit; track.innerHTML = html;
  for (let n = 0; track.scrollWidth < innerWidth * 1.5 && n < 12; n++) { html += unit; track.innerHTML = html; }
  const loopW = track.scrollWidth; track.innerHTML = html + html;
  let m = marquees.find(x => x.el === el);
  if (!m) {
    m = { el, pos: dir > 0 ? -loopW : 0, hover: false, drag: false, vis: true }; marquees.push(m);
    el.addEventListener('pointerenter', () => m.hover = true);
    el.addEventListener('pointerleave', () => m.hover = false);
    el.addEventListener('pointerdown', e => { m.drag = true; m.lx = e.clientX; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (m.drag) { m.pos += e.clientX - m.lx; m.lx = e.clientX; } });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => m.drag = false));
    new IntersectionObserver(([en]) => m.vis = en.isIntersecting).observe(el);
  }
  Object.assign(m, { track, loopW, dir, base });
}
function initMarquees() {
  buildMarquee($('.m1'), C.marquee.row1, -1, .7);
  buildMarquee($('.m2'), C.marquee.row2, 1, .5);
  marquees.forEach(m => m.track.style.transform = `translate3d(${m.pos}px,0,0)`);
}
$('#mSr').innerHTML = C.marquee.row1.map(t => `<li>${esc(t)}</li>`).join('');
(document.fonts ? document.fonts.ready : Promise.resolve()).then(initMarquees);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(initMarquees, 200); });
(function loop() {
  boost *= .93;
  marquees.forEach(m => {
    if (!m.vis || !m.loopW) return;
    if (!m.drag && !reduce) m.pos += m.dir * (m.base * (m.hover ? .2 : 1) + boost);
    while (m.pos <= -m.loopW) m.pos += m.loopW;
    while (m.pos > 0) m.pos -= m.loopW;
    m.track.style.transform = `translate3d(${m.pos}px,0,0)`;
  });
  requestAnimationFrame(loop);
})();

/* ---------- Mátrix: oszlop kiemelése egérrel + 3D pódium szinkron ---------- */
const mt = $('#matrix');
mt.addEventListener('mouseover', e => {
  const c = e.target.closest('td,th'); if (!c) return;
  const i = c.cellIndex;
  window.__hero3dState.activePkgCol = i > 0 ? i : 0;
  [...mt.rows].forEach(r => [...r.cells].forEach((x, k) => x.classList.toggle('hl', i > 0 && k === i)));
});
mt.addEventListener('mouseleave', () => {
  window.__hero3dState.activePkgCol = 0;
  $$('.hl', mt).forEach(x => x.classList.remove('hl'));
});

/* ---------- Finom interakciók (csak egérrel, megőrizve az off-grid eltolást) ---------- */
if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  document.addEventListener('pointermove', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .15}px,${(e.clientY - r.top - r.height / 2) * .25 - 2}px)`;
  });
  document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.btn'); if (b && !b.contains(e.relatedTarget)) b.style.transform = ''; });
  $$('.card').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      const cs = getComputedStyle(el);
      const ox = cs.getPropertyValue('--ox').trim() || '0px';
      const oy = cs.getPropertyValue('--oy').trim() || '0px';
      el.style.transitionDelay = '0s';
      el.style.transition = 'transform .1s';
      el.style.transform = `translate(${ox}, calc(${oy} - 5px)) perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .5s';
      el.style.transform = '';
    });
  });
}


/* ---------- 3D hero (Three.js), több betöltési úttal és tartalékkal ---------- */
(() => {
  const stage = $('#stage'); if (!stage) return;
  const dev = /debug3d/.test(location.search) || location.protocol === 'file:' || /^(localhost|127\.)/.test(location.hostname);
  const fallback = err => {
    console.error('3D hero nem indult el, egyszerű változat jelenik meg:', err);
    stage.replaceChildren(); stage.classList.add('ready');
    if (dev) stage.insertAdjacentHTML('beforeend', `<p class="dbg">3D hiba: ${esc(String(err && err.message || err))}. Ellenőrizd, hogy a Three.min.js és a hero3d.js az index.html mellett van-e (részletek: F12, Console).</p>`);
    const wrap = document.createElement('div'); wrap.className = 'bars2d';
    for (let i = 0; i < 12; i++) { const b = document.createElement('i'); b.className = 'b2'; b.style.setProperty('--i', i); b.style.setProperty('--h', Math.pow(i / 11, 1.4).toFixed(2)); wrap.append(b); }
    stage.append(wrap);
  };
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src + ' nem tölthető be')); document.head.append(s); });
  const chains = [
    ['Three.min.js', 'hero3d.js'],
    ['vendor/three.min.js', 'hero3d.js'],
    ['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js', 'hero3d.js']
  ];
  let lastErr;
  const tryChain = i => i >= chains.length ? Promise.reject(lastErr || new Error('3D fájlok nem találhatók'))
    : chains[i].reduce((p, src) => p.then(() => load(src)), Promise.resolve())
        .then(() => { if (typeof window.initHero3D !== 'function' || !window.THREE) throw new Error('hiányos 3D betöltés'); })
        .catch(e => { lastErr = e; return tryChain(i + 1); });
  tryChain(0).then(() => {
    window.initHero3D(stage, { reduce, tags: [...document.querySelectorAll('.tag')] });
    stage.classList.add('ready');
  }).catch(fallback);
})();