{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const many = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const svg = d => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// Catégories : clé enregistrée → libellé, fond, dessin. Ne pas renommer les clés.
const CATS = {
  doudou: ['Doudous et peluches', '#ffc9b8', '<circle cx="13" cy="13" r="6"/><circle cx="35" cy="13" r="6"/><circle cx="24" cy="25" r="16" fill="#fff"/><path d="M18 22v1M30 22v1M20 31q4 4 8 0M24 27v3"/>'],
  poupee: ['Poupées et figurines', '#ffd6e4', '<path d="M16 26h16l7 17H9z" fill="#fff"/><circle cx="24" cy="15" r="10" fill="#fff"/><path d="M14 14q10 0 13-8 3 7 7 8M21 17v1M28 17v1"/>'],
  construction: ['Construction', '#ffe08a', '<path d="M5 26h18v16H5zM25 26h18v16H25zM15 10h18v16H15z" fill="#fff"/><path d="M20 10V6h8v4"/>'],
  vehicule: ['Véhicules', '#b9dcff', '<path d="M4 34V24l8-2 5-9h14l7 9 6 2v10z" fill="#fff"/><path d="M12 22h26M25 13v9"/><circle cx="14" cy="35" r="5" fill="#fff"/><circle cx="34" cy="35" r="5" fill="#fff"/>'],
  jeu: ['Jeux et puzzles', '#cdebc0', '<path d="M7 15h11q-3-9 5-9t5 9h12v11q-8-3-8 4t8 4v8H7z" fill="#fff"/>'],
  livre: ['Livres', '#ffd9a8', '<path d="M24 13q-8-6-19-4v28q11-2 19 4 8-6 19-4V9q-11-2-19 4z" fill="#fff"/><path d="M24 13v28"/>'],
  creatif: ['Dessin et création', '#d9d0ff', '<path d="M8 40l3-11L33 7l8 8-22 22z" fill="#fff"/><path d="M28 12l8 8M11 29l8 8"/>'],
  imitation: ['Dînette et déguisements', '#bfeadf', '<path d="M9 18h24v14q0 8-8 8h-8q-8 0-8-8z" fill="#fff"/><path d="M33 22h4q5 0 5 5t-5 5h-4M17 12V7M25 12V7"/>'],
  musique: ['Musique', '#f6c6ee', '<path d="M17 36V11l22-5v25"/><circle cx="12" cy="36" r="6" fill="#fff"/><circle cx="34" cy="31" r="6" fill="#fff"/>'],
  exterieur: ['Plein air', '#cfe9a5', '<circle cx="24" cy="24" r="18" fill="#fff"/><path d="M24 6q-12 18 0 36M24 6q12 18 0 36M6 24h36"/>'],
  autre: ['Autre', '#dfe5ea', '<path d="M6 17l18-9 18 9v17l-18 9-18-9z" fill="#fff"/><path d="M6 17l18 9 18-9M24 26v17"/>']
};
const STS = { jeu: 'Sorti', reserve: 'En réserve', prete: 'Prêté', donner: 'À donner' };
const COLS = [['#d93a2b', '#fff', 'Rouge'], ['#ffc933', '#1d2530', 'Jaune'], ['#2456b8', '#fff', 'Bleu'], ['#2f7d46', '#fff', 'Vert'], ['#f2874b', '#1d2530', 'Orange'], ['#8a4fb0', '#fff', 'Violet']];
const START = [['Doudous', 0], ['Construction', 1], ['Poupées', 5], ['Livres', 2], ['Jeux et puzzles', 3], ['Dessin', 4]];
const HEART = svg('<path fill="currentColor" d="M24 41C-4 22 13 2 24 15 35 2 52 22 24 41z"/>');
const cat = t => CATS[Object.hasOwn(CATS, t.cat) ? t.cat : 'autre'];

/* ---------- Enregistrement : base de l'artefact, sinon IndexedDB ---------- */
function remoteStore(db, assets) {
  return {
    photos: !!assets,
    watch: (c, ok, ko) => db.collection(c).onSnapshot(s => ok(s.docs.map(d => ({ ...d.data(), id: d.id })), s.metadata.fromCache), ko),
    set: (c, id, v) => db.doc(c + '/' + id).set(v),
    update: (c, id, v) => db.doc(c + '/' + id).update(v),
    del: (c, id) => db.doc(c + '/' + id).delete(),
    addPhoto: async b => (await assets.upload(b)).id,
    delPhoto: id => assets.delete(id),
    url: id => '/_blob/' + encodeURIComponent(id)
  };
}
async function localStore() {
  const idb = await new Promise((ok, ko) => {
    const r = indexedDB.open('coffre-a-jouets', 1);
    r.onupgradeneeded = () => ['toys', 'bins', 'photos'].forEach(n => r.result.createObjectStore(n));
    r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
  });
  const tx = (c, mode, f) => new Promise((ok, ko) => {
    const t = idb.transaction(c, mode), r = f(t.objectStore(c));
    t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ko(t.error);
  });
  const subs = {}, urls = {};
  const tell = async c => subs[c]?.(await tx(c, 'readonly', s => s.getAll()), false);
  for (const id of await tx('photos', 'readonly', s => s.getAllKeys())) urls[id] = URL.createObjectURL(await tx('photos', 'readonly', s => s.get(id)));
  const set = async (c, id, v) => { await tx(c, 'readwrite', s => s.put({ ...v, id }, id)); await tell(c); };
  return {
    photos: true, local: true, set,
    watch: (c, ok, ko) => { subs[c] = ok; tell(c).catch(ko); },
    update: async (c, id, v) => set(c, id, { ...await tx(c, 'readonly', s => s.get(id)), ...v }),
    del: async (c, id) => { await tx(c, 'readwrite', s => s.delete(id)); await tell(c); },
    addPhoto: async b => { const id = newId(); await tx('photos', 'readwrite', s => s.put(b, id)); urls[id] = URL.createObjectURL(b); return id; },
    delPhoto: async id => { await tx('photos', 'readwrite', s => s.delete(id)); URL.revokeObjectURL(urls[id]); delete urls[id]; },
    url: id => urls[id] || ''
  };
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

/* ---------- État ---------- */
let S = null, toys = [], bins = [], fresh = {}, shown = 120;
const ui = { tab: location.hash === '#rotation' ? 'rotation' : 'jouets', q: '', cat: '', st: '', bin: '', n: 5 };
const skip = new Set();
let edit = null;      // { kind:'toy'|'bin', id, color, photo, blob }
let busy = false;
const ready = () => S && fresh.toys && fresh.bins;
const binOf = t => bins.find(b => b.id === t.bin);
const label = t => t.name || 'À nommer';
const days = t => Math.max(0, Math.floor((Date.now() - (t.since || Date.now())) / 864e5));
const since = t => { const d = days(t); return d === 0 ? "depuis aujourd'hui" : d < 60 ? 'depuis ' + many(d, 'jour') : 'depuis ' + Math.floor(d / 30) + ' mois'; };

function pic(t, tag, attrs = '') {
  const src = t.photo && S ? S.url(t.photo) : '';
  return `<${tag} class="pic" style="--k:${cat(t)[1]}" ${attrs}>${svg(cat(t)[2])}${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ''}${t.fav && tag === 'button' ? `<span class="fav" title="Préféré">${HEART}</span>` : ''}</${tag}>`;
}
function put(el, html) {           // ne redessine que si nécessaire, et garde le focus
  if (el._h === html) return;
  const f = el.contains(document.activeElement) ? document.activeElement.id : '';
  el.innerHTML = el._h = html;
  if (f) $(f)?.focus({ preventScroll: true });
}

/* ---------- Affichage ---------- */
function render() {
  const ok = ready();
  $('new').disabled = $('bulk').disabled = !ok;
  $('bulk').hidden = !!S && !S.photos;
  if (ok) {
    const c = k => toys.filter(t => t.status === k).length;
    $('sum').textContent = toys.length ? `${many(toys.length, 'jouet')}, dont ${many(c('jeu'), 'sorti')} et ${c('reserve')} en réserve` : 'Le coffre est encore vide.';
  }
  shelf(ok); list(ok); rotation(ok);
  for (const v of ['jouets', 'rotation']) { $('v-' + v).hidden = ui.tab !== v; $('t-' + v).setAttribute('aria-selected', ui.tab === v); }
}
function shelf(ok) {
  const front = (c, name, sub) => { const k = COLS[c] || COLS[0]; return `<span class="bin" style="--c:${k[0]};--t:${k[1]}"><b>${esc(name)}</b><span>${sub}</span></span>`; };
  if (!ok || !bins.length) {
    put($('shelf'), START.map(([n, c]) => `<div class="cub ghost">${front(c, n, '&nbsp;')}</div>`).join(''));
    return;
  }
  put($('shelf'), bins.map(b => {
    const t = toys.filter(x => x.bin === b.id);
    return `<button class="cub" id="b-${esc(b.id)}" data-bin="${esc(b.id)}" aria-pressed="${ui.bin === b.id}"><span class="peek">${t.slice(0, 3).map(x => x.photo ? `<img src="${esc(S.url(x.photo))}" alt="">` : svg(cat(x)[2])).join('')}</span>${front(b.color, b.name, t.length ? many(t.length, 'jouet') : 'vide')}</button>`;
  }).join('') + '<button class="cub add" id="addbin">Ajouter un bac</button>');
}
function matches() {
  const q = fold(ui.q).split(/\s+/).filter(Boolean);
  return toys.filter(t => (!ui.cat || t.cat === ui.cat) && (!ui.st || t.status === ui.st)
    && (!ui.bin || (ui.bin === '-' ? !binOf(t) : t.bin === ui.bin))
    && q.every(w => fold([t.name, t.memo, t.who, cat(t)[0], binOf(t)?.name, binOf(t)?.room].join(' ')).includes(w)))
    .sort((a, b) => !!a.name - !!b.name || label(a).localeCompare(label(b), 'fr'));
}
function list(ok) {
  if (!ok) { put($('place'), ''); put($('list'), ''); return; }
  const b = bins.find(x => x.id === ui.bin), m = matches(), lost = toys.filter(t => !binOf(t)).length;
  const any = ui.q || ui.cat || ui.st || ui.bin;
  put($('place'), !toys.length && !b ? '' :
    `${b ? `<h2>${esc(b.name)}</h2>` : ui.bin === '-' ? '<h2>Sans bac</h2>' : ''}<p>${b?.room ? esc(b.room) + ' · ' : ''}${many(m.length, 'jouet')}</p>`
    + (b ? '<button id="editbin">Modifier le bac</button>' : '')
    + (!ui.bin && lost && bins.length ? `<button id="lost">${lost} sans bac</button>` : '')
    + (any ? '<button id="clear">Tout voir</button>' : ''));
  let empty = '';
  if (!bins.length && !toys.length) empty = `<div class="none"><h2>Commencez par l'étagère</h2><p>Six bacs pour démarrer, à renommer ou supprimer ensuite. Vous pouvez aussi créer les vôtres un par un.</p><button class="main" id="seed">Créer ces six bacs</button><button id="addbin2">Créer mon propre bac</button></div>`;
  else if (!toys.length) empty = `<div class="none"><h2>Quel jouet entre en premier ?</h2><p>${S.photos ? "Pour aller vite, photographiez les jouets un par un, puis choisissez toutes les photos d'un coup avec « Ajouter en photos ». Vous les nommerez après." : 'Ajoutez-les un par un avec « Ajouter un jouet ».'}</p></div>`;
  else if (!m.length) empty = `<div class="none"><h2>${b && !ui.q && !ui.cat && !ui.st ? 'Ce bac est vide' : 'Aucun jouet trouvé'}</h2><p>${b && !ui.q && !ui.cat && !ui.st ? 'Le prochain jouet ajouté ira directement dedans.' : 'Essayez un autre mot ou retirez un filtre.'}</p></div>`;
  $('list').style.display = empty ? 'block' : '';
  put($('list'), empty || m.slice(0, shown).map(t => {
    const id = esc(t.id), o = t.status === 'jeu', w = binOf(t);
    return `<article class="toy">${pic(t, 'button', `id="o-${id}" data-open="${id}" aria-label="Modifier ${esc(label(t))}"`)}<h3>${esc(label(t))}</h3><p>${w ? esc(w.name) : 'Sans bac'} · ${t.status === 'prete' && t.who ? 'Prêté à ' + esc(t.who) : STS[t.status] || ''}</p><button class="go" id="g-${id}" data-flip="${id}">${o ? 'Mettre en réserve' : t.status === 'prete' ? 'Rendu' : 'Sortir'}</button></article>`;
  }).join(''));
  $('more').hidden = !!empty || m.length <= shown;
}
function plan() {
  const old = (a, b) => (a.since || 0) - (b.since || 0);
  return {
    out: toys.filter(t => t.status === 'jeu' && !t.fav).sort(old).slice(0, ui.n),
    inn: toys.filter(t => t.status === 'reserve').sort(old).slice(0, ui.n)
  };
}
function rotation(ok) {
  if (!ok) return;
  const { out, inn } = plan(), sel = a => a.filter(t => !skip.has(t.id)).length;
  const row = t => `<label><input type="checkbox" id="s-${esc(t.id)}" data-skip="${esc(t.id)}"${skip.has(t.id) ? '' : ' checked'}>${pic(t, 'span')}<span><b>${esc(label(t))}</b><small>${binOf(t) ? esc(binOf(t).name) + ', ' : ''}${since(t)}</small></span></label>`;
  const no = s => `<p>${s}</p>`;
  put($('v-rotation'), `<h2>La prochaine rotation</h2><p>Les jouets sortis depuis le plus longtemps vont se reposer, ceux qui attendent depuis le plus longtemps reviennent. Les préférés restent sortis.</p>
    <div class="step"><span>Jouets à échanger</span><button id="less" aria-label="Moins"${ui.n < 2 ? ' disabled' : ''}>−</button><output>${ui.n}</output><button id="plus" aria-label="Plus"${ui.n > 19 ? ' disabled' : ''}>+</button></div>
    <div class="swap"><div><h2>À ranger</h2>${out.map(row).join('') || no('Aucun jouet sorti à mettre au repos.')}</div><div><h2>À ressortir</h2>${inn.map(row).join('') || no('La réserve est vide. Mettez quelques jouets en réserve pour pouvoir les échanger.')}</div></div>
    <button class="main" id="swap"${sel(out) + sel(inn) && !busy ? '' : ' disabled'}>C'est fait : ${sel(out)} à ranger, ${sel(inn)} à ressortir</button>`);
}

/* ---------- Messages ---------- */
let tt, after;
function toast(msg, undo, done) {
  clearTimeout(tt); after?.(); after = done;
  $('toast').hidden = false;
  $('toast').innerHTML = `<span>${esc(msg)}</span>${undo ? '<button id="undo">Annuler</button>' : ''}`;
  if (undo) $('undo').onclick = () => { after = null; clearTimeout(tt); $('toast').hidden = true; run(undo); };
  tt = setTimeout(() => { $('toast').hidden = true; after?.(); after = null; }, undo ? 8000 : 4000);
}
const why = e => e?.code === 'quota_exceeded' ? "L'espace de stockage est plein. Supprimez des jouets ou des photos."
  : e?.code === 'invalid_argument' ? "Enregistrement refusé : vous n'avez peut-être pas le droit de modifier ce coffre."
  : e?.photo ? e.message : "L'enregistrement a échoué. Vérifiez la connexion et réessayez.";
async function run(f, errEl) {
  if (busy) return false;
  busy = true; const bs = ['save', 'again', 'bsave', 'deltoy', 'delbin'].map($); bs.forEach(b => b.disabled = true);
  if (errEl) errEl.hidden = true;
  try { await f(); return true; }
  catch (e) { console.error(e); if (errEl) { errEl.textContent = why(e); errEl.hidden = false; } else toast(why(e)); return false; }
  finally { busy = false; bs.forEach(b => b.disabled = false); render(); }
}
const strip = ({ id, ...v }) => v;
const killPhoto = id => S.delPhoto(id).catch(e => console.warn('Photo non supprimée', e));

/* ---------- Photos ---------- */
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82));
    if (!b) throw 0;
    return b;
  } catch { throw { photo: 1, message: `La photo « ${file.name} » est illisible. Essayez en JPEG ou PNG.` }; }
  finally { URL.revokeObjectURL(url); }
}
$('files').onchange = async () => {
  const fs = [...$('files').files]; $('files').value = '';
  if (!fs.length) return;
  const bin = bins.some(b => b.id === ui.bin) ? ui.bin : '';
  let n = 0, bad = null;
  await run(async () => {
    for (const f of fs) {
      toast(`Photo ${n + 1} sur ${fs.length}…`);
      let photo;
      try { photo = await S.addPhoto(await shrink(f)); await S.set('toys', newId(), { name: '', cat: 'autre', bin, status: 'jeu', since: Date.now(), age: null, who: '', memo: '', fav: false, photo }); n++; }
      catch (e) { if (photo) killPhoto(photo); bad = e; if (!e.photo) break; }
    }
  });
  go('jouets');
  toast(bad ? `${many(n, 'jouet')} sur ${fs.length} ajoutés. ${why(bad)}` : `${many(n, 'jouet')} à nommer : touchez une photo.`);
};

/* ---------- Fiches ---------- */
function preview() {
  const box = $('pv'), c = CATS[$('cat').value] || CATS.autre;
  box.style.setProperty('--k', c[1]); box.innerHTML = svg(c[2]);
  if (edit.purl) URL.revokeObjectURL(edit.purl);
  edit.purl = edit.blob ? URL.createObjectURL(edit.blob) : '';
  const src = edit.purl || (edit.photo ? S.url(edit.photo) : '');
  if (src) { const i = new Image(); i.alt = ''; i.src = src; box.append(i); }
  $('pick').textContent = src ? 'Changer la photo' : 'Choisir une photo'; $('nopic').hidden = !src;
}
const F = ['name', 'cat', 'bin', 'status', 'age', 'who', 'memo'];
function openToy(t, draft) {
  const v = t || { cat: toys.length ? ui.lastCat || 'autre' : 'doudou', bin: bins.some(b => b.id === ui.bin) ? ui.bin : ui.lastBin || '', status: 'jeu' };
  edit = { kind: 'toy', id: t?.id || '', photo: t?.photo || '' };
  $('bin').innerHTML = '<option value="">Sans bac</option>' + bins.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('');
  for (const k of F) $(k).value = draft ? draft[k] ?? '' : v[k] ?? '';
  if ($('bin').selectedIndex < 0) $('bin').value = '';
  $('fav').checked = draft ? draft.fav : !!v.fav;
  $('dt-h').textContent = t ? 'Modifier le jouet' : 'Nouveau jouet';
  $('deltoy').hidden = !t; $('again').hidden = !!t; $('photo').hidden = !S.photos; $('e-toy').hidden = true;
  $('lwho').hidden = $('status').value !== 'prete';
  preview(); if (!$('dtoy').open) $('dtoy').showModal();
  if (!t || !t.name) $('name').focus();
}
async function saveToy(more) {
  const e = edit, old = toys.find(t => t.id === e.id), name = $('name').value.trim(), er = $('e-toy');
  if (!name) { er.textContent = 'Donnez un nom au jouet.'; er.hidden = false; $('name').focus(); return; }
  const st = $('status').value, age = $('age').value === '' ? null : Math.min(18, Math.max(0, Math.round(+$('age').value) || 0));
  const v = { name, cat: $('cat').value, bin: $('bin').value, status: st, since: old?.status === st && old.since ? old.since : Date.now(), age, who: st === 'prete' ? $('who').value.trim() : '', memo: $('memo').value.trim(), fav: $('fav').checked };
  const ok = await run(async () => {
    let photo = e.photo;
    if (e.blob) photo = await S.addPhoto(e.blob);
    try { await S.set('toys', e.id || newId(), { ...v, photo }); } catch (x) { if (e.blob) killPhoto(photo); throw x; }
    if (old?.photo && old.photo !== photo) killPhoto(old.photo);
  }, er);
  if (!ok) return;
  ui.lastCat = v.cat; ui.lastBin = v.bin;
  if (more) { openToy(null); $('bin').value = v.bin; toast(`${name} est dans le coffre.`); }
  else { $('dtoy').close(); toast(old ? 'Modifications enregistrées.' : `${name} est dans le coffre.`); }
}
function colors() {
  $('cols').innerHTML = '<legend>Couleur</legend>' + COLS.map((c, i) => `<button type="button" id="c-${i}" data-col="${i}" style="--c:${c[0]}" aria-label="${c[2]}" aria-pressed="${edit.color === i}"></button>`).join('');
}
function openBin(b, draft) {
  edit = { kind: 'bin', id: b?.id || '', color: draft ? draft.color : b ? b.color : bins.length % COLS.length };
  $('bname').value = draft ? draft.bname : b?.name || ''; $('room').value = draft ? draft.room : b?.room || '';
  $('db-h').textContent = b ? 'Modifier le bac' : 'Nouveau bac'; $('delbin').hidden = !b; $('e-bin').hidden = true;
  colors(); $('dbin').showModal(); if (!b) $('bname').focus();
}

/* ---------- Actions ---------- */
function go(tab) { ui.tab = tab; if (location.hash !== '#' + tab) location.hash = tab; render(); }
addEventListener('hashchange', () => { if (['#jouets', '#rotation'].includes(location.hash)) { ui.tab = location.hash.slice(1); render(); } });
$('t-jouets').onclick = () => go('jouets'); $('t-rotation').onclick = () => go('rotation');
$('new').onclick = () => openToy(null);
$('bulk').onclick = () => $('files').click(); $('pick').onclick = () => $('file').click();
$('file').onchange = async () => {
  const f = $('file').files[0], e = edit; $('file').value = '';
  if (f) await run(async () => { const b = await shrink(f); if (edit === e) { e.blob = b; preview(); } }, $('e-toy'));
};
$('nopic').onclick = () => { edit.blob = null; edit.photo = ''; preview(); };
$('cat').onchange = () => preview();
$('status').onchange = () => { $('lwho').hidden = $('status').value !== 'prete'; };
$('ftoy').onsubmit = e => { e.preventDefault(); saveToy(false); };
$('again').onclick = () => saveToy(true);
$('deltoy').onclick = async () => {
  const t = toys.find(x => x.id === edit.id);
  if (t && await run(() => S.del('toys', t.id), $('e-toy'))) { $('dtoy').close(); toast(`${label(t)} supprimé.`, () => S.set('toys', t.id, strip(t)), t.photo && (() => killPhoto(t.photo))); }
};
$('fbin').onsubmit = async e => {
  e.preventDefault();
  const name = $('bname').value.trim(), old = bins.find(b => b.id === edit.id), er = $('e-bin');
  if (!name) { er.textContent = 'Donnez un nom au bac.'; er.hidden = false; $('bname').focus(); return; }
  if (await run(() => S.set('bins', edit.id || newId(), { name, room: $('room').value.trim(), color: edit.color, at: old?.at || Date.now() }), er)) { $('dbin').close(); toast(`Bac « ${name} » enregistré.`); }
};
$('delbin').onclick = async () => {  // les jouets gardent l'id du bac : annuler les y remet
  const b = bins.find(x => x.id === edit.id), n = toys.filter(t => t.bin === b?.id).length;
  if (b && await run(() => S.del('bins', b.id), $('e-bin'))) { ui.bin = ''; $('dbin').close(); render(); toast(`Bac supprimé.${n ? ` ${many(n, 'jouet')} sans bac.` : ''}`, () => S.set('bins', b.id, strip(b))); }
};
$('cols').onclick = e => { const c = e.target.dataset.col; if (c) { edit.color = +c; colors(); $('c-' + c).focus(); } };
for (const d of [$('dtoy'), $('dbin')]) {
  d.querySelector('[data-close]').onclick = () => d.close();
  d.onclose = () => { if (!$('dtoy').open && !$('dbin').open) edit = null; };
}
$('shelf').onclick = e => {
  const b = e.target.closest('[data-bin]');
  if (b) { ui.bin = ui.bin === b.dataset.bin ? '' : b.dataset.bin; shown = 120; go('jouets'); }
  else if (e.target.closest('#addbin')) openBin(null);
};
$('place').onclick = e => {
  const id = e.target.id;
  if (id === 'editbin') openBin(bins.find(b => b.id === ui.bin));
  if (id === 'lost') { ui.bin = '-'; render(); }
  if (id === 'clear') { ui.q = ui.cat = ui.st = ui.bin = $('q').value = $('fcat').value = $('fst').value = ''; render(); }
};
$('list').onclick = e => {
  const o = e.target.closest('[data-open]'), f = e.target.closest('[data-flip]');
  if (o) openToy(toys.find(t => t.id === o.dataset.open));
  else if (f) move([toys.find(t => t.id === f.dataset.flip)]);
  else if (e.target.id === 'addbin2') openBin(null);
  else if (e.target.id === 'seed') run(async () => { const at = Date.now(); for (const [i, [name, color]] of START.entries()) await S.set('bins', newId(), { name, room: '', color, at: at + i }); });
};
async function move(ts) {
  const old = ts.map(t => [t.id, { status: t.status, since: t.since || Date.now(), who: t.who || '' }]), since = Date.now();
  const back = async () => { for (const [id, v] of old) await S.update('toys', id, v); };
  if (await run(async () => { for (const t of ts) await S.update('toys', t.id, { status: t.status === 'jeu' ? 'reserve' : 'jeu', since, who: '' }); }))
    toast(ts.length > 1 ? 'Rotation enregistrée.' : `${label(ts[0])} : ${ts[0].status === 'jeu' ? 'en réserve' : 'sorti'}.`, back);
}
$('v-rotation').onclick = e => {
  const id = e.target.id;
  if (id === 'less' || id === 'plus') { ui.n = Math.min(20, Math.max(1, ui.n + (id === 'plus' ? 1 : -1))); try { localStorage.setItem('rotation-n', ui.n); } catch {} render(); }
  if (id === 'swap') { const p = plan(); move([...p.out, ...p.inn].filter(t => !skip.has(t.id))); }
};
$('v-rotation').onchange = e => { const id = e.target.dataset.skip; if (id) { e.target.checked ? skip.delete(id) : skip.add(id); render(); } };
$('q').oninput = () => { ui.q = $('q').value; shown = 120; render(); };
$('fcat').onchange = () => { ui.cat = $('fcat').value; render(); };
$('fst').onchange = () => { ui.st = $('fst').value; render(); };
$('more').onclick = () => { shown += 120; render(); };

/* ---------- Démarrage ---------- */
const opts = o => Object.entries(o).map(([k, v]) => `<option value="${k}">${Array.isArray(v) ? v[0] : v}</option>`).join('');
$('cat').innerHTML = opts(CATS); $('status').innerHTML = opts(STS);
$('fcat').innerHTML = '<option value="">Toutes les catégories</option>' + opts(CATS);
$('fst').innerHTML = '<option value="">Tous les états</option>' + opts(STS);
try { ui.n = Math.min(20, Math.max(1, +localStorage.getItem('rotation-n') || 5)); } catch {}
const note = m => { $('note').textContent = m; $('note').hidden = !m; };

// Une mise à jour de la page recharge tout : on garde les filtres et la fiche en cours.
let draft = null;
const hot = window.claude?.hot;
hot?.snapshot?.(() => {
  let form = null;
  if (edit?.kind === 'toy') { form = { kind: 'toy', id: edit.id, fav: $('fav').checked }; for (const k of F) form[k] = $(k).value; }
  if (edit?.kind === 'bin') form = { kind: 'bin', id: edit.id, color: edit.color, bname: $('bname').value, room: $('room').value };
  return { ui: { ...ui }, form };
});
function restore(d) {
  if (!d?.ui) return;
  Object.assign(ui, d.ui); draft = d.form;
  $('q').value = ui.q; $('fcat').value = ui.cat; $('fst').value = ui.st; render(); reopen();
}
function reopen() {
  if (!draft || !ready()) return;
  const d = draft; draft = null;
  const it = (d.kind === 'toy' ? toys : bins).find(x => x.id === d.id);
  if (d.id && !it) return;
  (d.kind === 'toy' ? openToy : openBin)(it, d);
}
if (hot?.ready) hot.ready(restore); else restore(hot?.data);

async function start() {
  const late = setTimeout(() => note('Le coffre ne répond pas encore. Vérifiez la connexion ; il s\'ouvrira tout seul dès que possible.'), 10000);
  if (window.claude?.use) {
    const [db, assets] = await Promise.all([claude.use('db'), claude.use('assets')]);
    if (!db) { clearTimeout(late); note("Impossible d'ouvrir le coffre ici. Connectez-vous à Claude, puis rouvrez la page."); return; }
    S = remoteStore(db, assets);
  } else S = await localStore();
  const sub = (c, f) => S.watch(c, (rows, cached) => {
    f(rows);
    if (!cached) { fresh[c] = true; if (ready()) { clearTimeout(late); note(S.local ? 'Mode local : ce coffre est enregistré uniquement dans ce navigateur.' : ''); } }
    render(); reopen();
  }, e => { clearTimeout(late); console.error(e); note('La connexion au coffre est perdue. Rouvrez la page pour continuer.'); });
  sub('bins', r => { bins = r.sort((a, b) => (a.at || 0) - (b.at || 0)); });
  sub('toys', r => { toys = r; });
}
render();
start().catch(e => { console.error(e); note("Impossible d'ouvrir le coffre dans ce navigateur."); });
}
