const C = window.CONFIG;
document.querySelectorAll('[data-brand]').forEach(el => el.textContent = C.BRAND);
const m = C.BRAND.match(/^(.+?)([A-ZÁÉÍÓÖŐÚÜŰ].*)$/), cut = m ? m[1].length : 3;
const logo = document.querySelector('.logo');
logo.textContent = C.BRAND.slice(0, cut);
const sp = document.createElement('span'); sp.textContent = C.BRAND.slice(cut); logo.append(sp);
document.getElementById('year').textContent = new Date().getFullYear();