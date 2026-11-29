const q = new URLSearchParams(location.search), $ = s => document.querySelector(s);
const fmt = n => Math.round(n).toLocaleString('hu-HU').replace(/\u00a0/g, ' ');
const P = (k, d) => (q.get(k) || d).slice(0, 200);
const ceg = P('ceg', 'Minta Szolgáltató Kft.'), varos = P('varos', 'Budapest'), tel = P('tel', '+36 30 123 4567');
const telHref = 'tel:' + tel.replace(/[^+\d]/g, '');
const D = window.DEMO[q.get('ipar')] || window.DEMO.klima;
// Minden szöveg textContent-tel kerül be (az URL-paraméterek nem futtathatók kódként).
document.title = `${ceg} – ${D.title} ${varos}`;
$('#dCeg').textContent = ceg; $('#dFoot').textContent = ceg + '. Minden jog fenntartva.';
$('#dTelBtn').textContent = 'Hívj most: ' + tel; $('#dTelBtn').href = telHref;
$('#dRating').textContent = `${P('ertekeles', '4.9')} / 5 · ${P('db', '48')} Google-értékelés`;
$('#dH1').textContent = `${D.title} ${varos} és környékén, gyorsan`;
$('#dLead').textContent = 'Válaszd ki, mire van szükséged, nézd meg az irányárat, és foglalj időpontot telefonálás nélkül.';
$('#dArea').textContent = `${varos} és 30 km-es környéke. Máshonnan is szívesen vállalunk munkát, hívj bizalommal: ${tel}.`;
$('#q1').textContent = '„' + P('v1_txt', 'Gyorsan jöttek, pontosan dolgoztak, korrekt áron. Bátran ajánlom.') + '”';
$('#n1').textContent = P('v1_nev', 'Kovács Péter');
$('#q2').textContent = '„' + P('v2_txt', 'Online foglaltam este, másnap reggel már ott voltak. Nagyon kényelmes.') + '”';
$('#n2').textContent = P('v2_nev', 'Szabó Anna');
$('#dYear').textContent = new Date().getFullYear();

const S = { step: 1, svc: null, qty: null, slot: null };
const el = (t, props = {}, ...kids) => { const e = Object.assign(document.createElement(t), props); e.append(...kids); return e; };
const range = () => { const [a, b] = D.services[S.svc][1][S.qty]; return a === 0 && b === 0 ? 'Díjmentes' : `${fmt(a)} – ${fmt(b)} Ft`; };
const days = () => { const n = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat']; const out = []; const d = new Date(); while (out.length < 3) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(`${d.getMonth() + 1}. ${d.getDate()}. (${n[d.getDay()]})`); } return out; };

function render() {
  const b = $('#book'); b.replaceChildren();
  b.append(el('div', { className: 'dots' }, ...[1, 2, 3].map(i => el('i', { className: i <= S.step ? 'on' : '' }))));
  if (S.step === 1) {
    b.append(el('h3', { textContent: '1. Mire van szükséged?' }));
    const g = el('div', { className: 'opts' });
    D.services.forEach(([name], i) => g.append(el('button', { type: 'button', textContent: name, className: S.svc === i ? 'on' : '', onclick: () => { S.svc = i; S.step = 2; render(); } })));
    b.append(g);
  } else if (S.step === 2) {
    b.append(el('h3', { textContent: `2. Hány ${D.unit} érintett?` }));
    const g = el('div', { className: 'opts' });
    ['1 egység', '2 egység', '3+ egység'].forEach((t, i) => g.append(el('button', { type: 'button', textContent: t, className: S.qty === i ? 'on' : '', onclick: () => { S.qty = i; render(); } })));
    b.append(g);
    if (S.qty !== null) b.append(el('div', { className: 'estimate', role: 'status' }, el('small', { textContent: 'Becsült árintervallum' }), range()));
    const nx = el('button', { type: 'button', className: 'btn', textContent: 'Tovább az időpontokhoz', disabled: S.qty === null, onclick: () => { S.step = 3; render(); } });
    b.append(el('div', { className: 'nav2' }, el('button', { type: 'button', className: 'btn btn-ghost', textContent: 'Vissza', onclick: () => { S.step = 1; render(); } }), nx));
  } else {
    b.append(el('h3', { textContent: '3. Válassz időpontot' }));
    const g = el('div', { className: 'slotgrid' });
    days().forEach((d, di) => { g.append(el('div', { className: 'day', textContent: d })); ['8:00', '10:30', '13:00', '15:30'].forEach((t, ti) => { const id = d + ' ' + t; g.append(el('button', { type: 'button', textContent: t, disabled: (di + ti) % 5 === 2, className: S.slot === id ? 'on' : '', onclick: () => { S.slot = id; render(); } })); }); });
    b.append(g);
    b.append(el('button', { type: 'button', className: 'btn btn-ghost btn-small', style: 'margin-bottom:1rem', textContent: 'Mintaadatok kitöltése', onclick: () => {
      if (!S.slot) { S.slot = days()[0] + ' 10:30'; render(); }
      const ff = document.querySelector('#book form');
      ff.querySelector('[name=name]').value = 'Kovács Anna'; ff.querySelector('[name=phone]').value = '+36 30 123 4567'; ff.querySelector('[name=zip]').value = '2100';
    } }));
    const f = el('form', { noValidate: true, style: 'padding:0;margin:0;background:none;border:0;box-shadow:none;backdrop-filter:none' });
    const mk = (l, n, ph, ac) => el('label', {}, l, el('input', { name: n, placeholder: ph, autocomplete: ac }));
    f.append(el('div', { className: 'row2' }, mk('Név', 'name', 'Kovács Péter', 'name'), mk('Telefonszám', 'phone', '+36 30 123 4567', 'tel'), mk('Irányítószám', 'zip', '2100', 'postal-code')));
    const err = el('p', { className: 'err big', role: 'alert' });
    const go = el('button', { type: 'submit', className: 'btn', textContent: 'Időpont lefoglalása' });
    f.append(err, el('div', { className: 'nav2' }, el('button', { type: 'button', className: 'btn btn-ghost', textContent: 'Vissza', onclick: () => { S.step = 2; render(); } }), go));
    f.onsubmit = e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f));
      if (!S.slot) return err.textContent = 'Kérjük, válassz egy szabad időpontot.';
      if (v.name.trim().length < 2) return err.textContent = 'Kérjük, add meg a neved.';
      if (!/^(\+36|0036|06)\d{8,9}$/.test(v.phone.replace(/[\s\-\/()]/g, ''))) return err.textContent = 'Kérjük, adj meg érvényes magyar telefonszámot.';
      if (!/^\d{4}$/.test(v.zip.trim())) return err.textContent = 'Az irányítószám 4 számjegyű legyen.';
      go.disabled = true; go.classList.add('loading'); go.textContent = 'Foglalás…';
      setTimeout(() => {
        showNotif(v);
        b.replaceChildren(el('h3', { textContent: 'Időpontod lefoglalva!' }),
          el('p', { textContent: `${D.services[S.svc][0]} · ${S.slot} · becsült ár: ${range()}` }),
          el('div', { className: 'sms', role: 'status' }, el('small', { textContent: 'Szimulált SMS és e-mail visszaigazolás' }), el('p', { textContent: `${ceg}: ${v.name.trim()}, időpontod megerősítve: ${S.slot}. Címed irányítószáma: ${v.zip}. Kérdés esetén hívj: ${tel}.` })),
          el('button', { type: 'button', className: 'btn btn-ghost', textContent: 'Új foglalás', onclick: () => { Object.assign(S, { step: 1, svc: null, qty: null, slot: null }); render(); } }));
      }, 800);
    };
    b.append(f);
  }
}
render();

function showNotif(v) {
  const n = el('div', { className: 'note glass', role: 'status' },
    el('small', { textContent: 'Új foglalás · most' }),
    el('b', { textContent: v.name.trim() }),
    el('span', { textContent: `${D.services[S.svc][0]} · ${['1', '2', '3+'][S.qty]} egység · ${v.zip}` }),
    el('em', { textContent: `${S.slot} · ${v.phone}` }));
  $('#notif').replaceChildren(n);
}