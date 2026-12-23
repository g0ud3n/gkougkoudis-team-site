/* Inner pages: menu, document folder, live listings. site.js stays on the home page. */
(function () {
  const $ = id => document.getElementById(id);
  const nav = $('nav'), burger = $('burger'), menu = $('menu');
  const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const toggle = open => { menu.hidden = !open; burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
  burger.addEventListener('click', () => toggle(menu.hidden));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); burger.focus(); } });

  /* document folder: counts the ticks, stores and sends nothing */
  const folder = $('folder');
  if (folder) {
    const boxes = [...folder.querySelectorAll('input')];
    const count = () => {
      const n = boxes.filter(b => b.checked).length;
      $('folderCount').textContent = `Έχετε ${n} από ${boxes.length}`;
      $('folderBar').style.width = `${n / boxes.length * 100}%`;
    };
    boxes.forEach(b => b.addEventListener('change', count)); count();
  }

  /* live listings: <div id="live" data-purpose data-region data-limit> */
  const live = $('live');
  if (!live) return;
  const TYPE = { 'apartments': 'Διαμέρισμα', 'studio-apartments': 'Γκαρσονιέρα', 'single-family-homes': 'Μονοκατοικία', 'stores': 'Κατάστημα', 'plots-of-land': 'Οικόπεδο', 'business': 'Επιχείρηση', 'commercial-buildings': 'Επαγγελματικό κτίριο', 'offices': 'Γραφείο', 'maisonettes': 'Μεζονέτα' };
  const typeName = l => { const t = l.types.find(x => TYPE[x]); return t ? TYPE[t] : 'Ακίνητο'; };
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const price = l => parseInt(String(l.price || '').replace(/[^0-9]/g, ''), 10) || 0;
  const parts = l => (l.address || '').split(',').map(s => s.trim());
  const inCity = l => parts(l)[1] === 'Λάρισα';
  // "Κέντρο, Νίκαια" is the centre of Νίκαια, not of Λάρισα
  const place = l => { const [a, b] = parts(l); return a === 'Κέντρο' && b !== 'Λάρισα' ? b : a; };
  const where = l => inCity(l) ? `${place(l)}, Λάρισα` : place(l);
  const { purpose, region, limit, more } = live.dataset, moreBtn = $('liveMore');
  let max = +limit || Infinity;
  const REGION = { larisa: 'Ν. Λάρισας', pieria: 'Ν. Πιερίας' };
  let list = [], fPurpose = null, fType = null, fPlace = null;

  function draw() {
    const hit = list.filter(l => (!fPurpose || l.purpose === fPurpose) && (!fType || l.types.includes(fType)) && (!fPlace || where(l) === fPlace));
    const shown = hit.slice(0, max);
    moreBtn.hidden = more === undefined || hit.length <= max;
    moreBtn.textContent = `Δείτε και τα υπόλοιπα ${hit.length - shown.length}`;
    live.innerHTML = shown.map(l => `
      <a class="card" href="${esc(l.url)}" target="_blank" rel="noopener">
        <div class="card__img"><img src="${esc(l.photos[0])}" alt="${esc(typeName(l))} ${esc(l.sqm)} τ.μ., ${esc(where(l))}" loading="lazy">
          <span class="card__tag ${l.purpose === 'rent' ? 'card__tag--rent' : ''}">${l.purpose === 'rent' ? 'Ενοικιάζεται' : 'Πωλείται'}</span></div>
        <div class="card__body">
          <span class="card__title">${esc(typeName(l))} ${esc(l.sqm)} τ.μ.</span>
          <span class="card__price">${esc(l.price)}${l.purpose === 'rent' && l.price ? '<small>/μήνα</small>' : ''}</span>
          <span class="card__meta">${esc(where(l))}, κωδ. ${esc(l.code)}</span>
        </div>
      </a>`).join('') || '<p class="grid__empty">Δεν έχουμε κάτι τέτοιο διαθέσιμο σήμερα. Πείτε μας τι ψάχνετε και θα σας ενημερώσουμε μόλις βρεθεί.</p>';
  }

  moreBtn.addEventListener('click', () => { const from = live.children.length; max = Infinity; draw(); live.children[from].focus(); });

  function areas() {
    const box = $('areas'); if (!box) return;
    const groups = {};
    list.forEach(l => { const k = where(l); (groups[k] = groups[k] || []).push(l); });
    const names = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length || a.localeCompare(b, 'el'));
    const line = k => {
      const s = groups[k].filter(l => l.purpose === 'sale').length, r = groups[k].length - s;
      const txt = [s && `${s} για πώληση`, r && `${r} για ενοικίαση`].filter(Boolean).join(', ');
      return `<button type="button" class="area" aria-pressed="false" data-k="${esc(k)}"><b>${esc(k.replace(', Λάρισα', ''))}</b><span>${txt}</span></button>`;
    };
    $('areasCity').innerHTML = names.filter(k => k.endsWith(', Λάρισα')).map(line).join('');
    $('areasOut').innerHTML = names.filter(k => !k.endsWith(', Λάρισα')).map(line).join('');
    box.addEventListener('click', e => {
      const b = e.target.closest('.area'); if (!b) return;
      fPlace = fPlace === b.dataset.k ? null : b.dataset.k;
      box.querySelectorAll('.area').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === fPlace));
      $('liveTitle').textContent = fPlace ? `Διαθέσιμα: ${fPlace}` : $('liveTitle').dataset.all;
      draw();
      if (fPlace) $('diathesima').scrollIntoView();
    });
  }

  document.querySelectorAll('.live .chip').forEach(ch => ch.addEventListener('click', () => {
    const key = 'p' in ch.dataset ? 'p' : 't', val = ch.dataset[key] || null;
    if (key === 'p') fPurpose = val; else fType = val;
    document.querySelectorAll(`.live .chip[data-${key}]`).forEach(x => { const on = x === ch; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    draw();
  }));

  fetch('data/listings.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
    list = d.listings
      .filter(l => l.photos && l.photos.length && (!purpose || l.purpose === purpose) && (!region || (l.address || '').includes(REGION[region])))
      .sort((a, b) => price(b) - price(a));
    draw(); areas();
    const up = d.updated ? new Date(d.updated) : null;
    if (up && $('updated')) $('updated').textContent = up.toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' });
  }).catch(() => { live.innerHTML = '<p class="grid__empty">Τα ακίνητα δεν φόρτωσαν. Δείτε τα στο <a href="https://www.remax-deltaktima.gr/single-agent/62/agent-page/" target="_blank" rel="noopener">remax-deltaktima.gr</a>.</p>'; });
})();
