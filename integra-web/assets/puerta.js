// Puerta de las guías gratis (Guía Calma y Fiestas en calma).
// Los datos van a /api/anotar/ y Noe los ve en su planilla. Si algo falla, la guía se abre igual.
{
const raiz = document.documentElement, KEY = 'guia-abierta';
const mem = { get() { try { return localStorage.getItem(KEY) } catch { return null } }, set() { try { localStorage.setItem(KEY, '1') } catch {} }, del() { try { localStorage.removeItem(KEY) } catch {} } };
if (new URLSearchParams(location.search).has('cerrar')) mem.del();
if (mem.get()) raiz.classList.remove('cerrada');
else {
  raiz.classList.add('cerrada');
  const guia = document.currentScript.dataset.guia, header = document.querySelector('body>header');
  const zona = document.createElement('div'), tras = document.createElement('div');
  zona.className = 'pz'; tras.className = 'pz-tras'; tras.inert = true;
  while (header.nextSibling) tras.append(header.nextSibling);
  const card = document.createElement('form');
  card.className = 'pz-card'; card.noValidate = true;
  card.innerHTML = `<h2>Tu guía está lista 🤍</h2>
<p>Es un regalo. Dejame tu nombre y tu mail, marcá la casilla y se abre ahora, acá mismo.</p>
<label class="t" for="pz-n">Tu nombre</label><input type="text" id="pz-n" autocomplete="given-name" maxlength="80">
<label class="t" for="pz-m">Tu mail</label><input type="email" id="pz-m" autocomplete="email" inputmode="email" maxlength="160">
<input type="text" id="pz-w" name="web" tabindex="-1" autocomplete="off" aria-hidden="true" hidden>
<label class="ck"><input type="checkbox" id="pz-c"><span><b>Sí, quiero recibir los mails de Noe</b>Ideas para la calma de mi bebé, novedades y ofertas.</span></label>
<p class="er" role="alert" hidden></p>
<button type="submit">Abrir mi guía</button>
<p class="mini">Tu mail queda conmigo, no se lo paso a nadie. Te podés dar de baja cuando quieras, respondiendo cualquier mail.</p>`;
  zona.append(tras, card); header.after(zona);
  const $ = s => card.querySelector(s), er = $('.er');
  const falla = (t, i) => { er.textContent = t; er.hidden = false; i.setAttribute('aria-invalid', 'true'); i.focus() };
  $('#pz-c').addEventListener('change', e => { if (e.target.checked && e.target.hasAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); er.hidden = true } });
  card.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#pz-n'), m = $('#pz-m'), c = $('#pz-c');
    er.hidden = true; for (const i of [n, m, c]) i.removeAttribute('aria-invalid');
    if (!n.value.trim()) return falla('Me falta tu nombre.', n);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim())) return falla('Fijate el mail, parece que le falta algo.', m);
    if (!c.checked) return falla('Marcá la casilla y se abre tu guía.', c);
    fetch('/api/anotar/', { method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ nombre: n.value.trim(), mail: m.value.trim(), acepta: c.checked, guia, web: $('#pz-w').value }) }).catch(() => {});
    mem.set(); card.remove(); tras.inert = false; raiz.classList.remove('cerrada');
    tras.tabIndex = -1; tras.focus({ preventScroll: true }); tras.scrollIntoView({ block: 'start' });
  });
}
}
