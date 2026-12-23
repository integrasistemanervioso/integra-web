// Puerta de las guías gratis (Guía Calma y Fiestas en calma).
// Los datos van al formulario de Google de Noe. Mientras FORM.url esté vacío,
// en la web publicada la guía queda abierta y en la versión de prueba no se guarda nada.
{
const FORM = { url: '', nombre: '', mail: '', acepta: '', guia: '' };
const real = location.hostname === 'integraregulacion.vercel.app';
const raiz = document.documentElement, KEY = 'guia-abierta';
const mem = { get() { try { return localStorage.getItem(KEY) } catch { return null } }, set() { try { localStorage.setItem(KEY, '1') } catch {} }, del() { try { localStorage.removeItem(KEY) } catch {} } };
if (new URLSearchParams(location.search).has('cerrar')) mem.del();
if (mem.get() || (real && !FORM.url)) raiz.classList.remove('cerrada');
else {
  raiz.classList.add('cerrada');
  const guia = document.currentScript.dataset.guia, header = document.querySelector('body>header');
  const zona = document.createElement('div'), tras = document.createElement('div');
  zona.className = 'pz'; tras.className = 'pz-tras'; tras.inert = true;
  while (header.nextSibling) tras.append(header.nextSibling);
  const card = document.createElement('form');
  card.className = 'pz-card'; card.noValidate = true;
  card.innerHTML = `<h2>Tu guía está lista 🤍</h2>
<p>Dejame tu nombre y tu mail y se abre ahora, acá mismo.</p>
<label class="t" for="pz-n">Tu nombre</label><input type="text" id="pz-n" autocomplete="given-name" maxlength="80">
<label class="t" for="pz-m">Tu mail</label><input type="email" id="pz-m" autocomplete="email" inputmode="email" maxlength="160">
<label class="ck"><input type="checkbox" id="pz-c"><span>Sí, quiero que Noe me mande por mail ideas para la calma de mi bebé, novedades y ofertas.</span></label>
<p class="er" role="alert" hidden></p>
<button type="submit">Abrir mi guía</button>
<p class="mini">Tu mail queda conmigo, no se lo paso a nadie. Te podés dar de baja cuando quieras, respondiendo cualquier mail.</p>`;
  zona.append(tras, card); header.after(zona);
  const $ = s => card.querySelector(s), er = $('.er');
  const falla = (t, i) => { er.textContent = t; er.hidden = false; i.setAttribute('aria-invalid', 'true'); i.focus() };
  card.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#pz-n'), m = $('#pz-m'), c = $('#pz-c');
    er.hidden = true; n.removeAttribute('aria-invalid'); m.removeAttribute('aria-invalid');
    if (!n.value.trim()) return falla('Me falta tu nombre.', n);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim())) return falla('Fijate el mail, parece que le falta algo.', m);
    if (FORM.url) {
      const d = new URLSearchParams();
      d.set(FORM.nombre, n.value.trim()); d.set(FORM.mail, m.value.trim());
      d.set(FORM.acepta, c.checked ? 'Sí' : 'No'); d.set(FORM.guia, guia);
      fetch(FORM.url, { method: 'POST', mode: 'no-cors', body: d, keepalive: true }).catch(() => {});
    }
    mem.set(); card.remove(); tras.inert = false; raiz.classList.remove('cerrada');
    tras.tabIndex = -1; tras.focus({ preventScroll: true }); tras.scrollIntoView({ block: 'start' });
  });
}
}
