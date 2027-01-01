{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const many = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const svg = d => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;

// Catégories : clé enregistrée → libellé, fond, dessin. Ne pas renommer les clés.
const CATS = {
  doudou: ['Peluches', '#fbe3d8', '<g fill="#dca68c"><circle cx="12" cy="13" r="7"/><circle cx="36" cy="13" r="7"/><ellipse cx="24" cy="26" rx="18" ry="16"/></g><ellipse cx="24" cy="31" rx="8" ry="6.500" fill="#fdeee6"/><g fill="#4a2c3b"><circle cx="17" cy="24" r="1.800"/><circle cx="31" cy="24" r="1.800"/><ellipse cx="24" cy="28.500" rx="2.800" ry="2"/></g>'],
  poupee: ['Poupées', '#fadce4', '<path d="M24 24l15 20H9z" fill="#d97b92"/><circle cx="24" cy="17" r="14" fill="#a8705c"/><circle cx="24" cy="19" r="10" fill="#fbdac8"/><path d="M14 17q12-1 15-9 1 8 6 9-2-11-11-11T14 17z" fill="#a8705c"/><circle cx="20" cy="20" r="1.500" fill="#4a2c3b"/><circle cx="28" cy="20" r="1.500" fill="#4a2c3b"/>'],
  construction: ['Construction', '#fdeec4', '<rect x="4" y="26" width="19" height="17" rx="3" fill="#a9c9a4"/><rect x="25" y="26" width="19" height="17" rx="3" fill="#e9a1ad"/><path d="M24 4l12 20H12z" fill="#eeba55" stroke="#eeba55" stroke-width="2" stroke-linejoin="round"/>'],
  vehicule: ['Véhicules', '#dce9f6', '<path d="M12 23l5-10q1-2 3-2h10q2 0 4 2l7 10z" fill="#fff"/><rect x="3" y="21" width="42" height="14" rx="6" fill="#86aed6"/><g fill="#4a2c3b"><circle cx="14" cy="35" r="6"/><circle cx="34" cy="35" r="6"/></g><g fill="#fff"><circle cx="14" cy="35" r="2.300"/><circle cx="34" cy="35" r="2.300"/></g>'],
  jeu: ['Jeux et puzzles', '#deecdb', '<path d="M8 15h10q-4-10 5-10t5 10h11v10q-9-3-9 5t9 5v9H8z" fill="#8fb98a" stroke="#8fb98a" stroke-width="2" stroke-linejoin="round"/>'],
  livre: ['Livres', '#fde5cf', '<path d="M4 12q12-3 20 3 8-6 20-3v28q-12-3-20 3-8-6-20-3z" fill="#df8f62"/><path d="M8 9q10-1 16 5v25Q18 34 8 35z" fill="#fff"/><path d="M40 9q-10-1-16 5v25q6-5 16-4z" fill="#fdf1e8"/>'],
  creatif: ['Dessin', '#e9e1f6', '<path d="M24 5C11 5 4 14 4 24s8 19 19 19c7 0 3-7 6-9s15 2 15-11C44 12 35 5 24 5z" fill="#fff"/><circle cx="14" cy="21" r="4" fill="#e9a1ad"/><circle cx="22" cy="13" r="4" fill="#eeba55"/><circle cx="33" cy="16" r="4" fill="#86aed6"/><circle cx="15" cy="32" r="4" fill="#8fb98a"/>'],
  imitation: ['Dînette', '#d9ede9', '<path d="M35 20q9-1 9 7t-10 8" fill="none" stroke="#5fa79a" stroke-width="4"/><path d="M7 17h29v14q0 10-10 10h-9Q7 41 7 31z" fill="#7fc0b4"/><ellipse cx="21.500" cy="17" rx="14.500" ry="4" fill="#fff"/><path d="M21 33c-9-5-4-11 0-7 4-4 9 2 0 7z" fill="#fff"/>'],
  musique: ['Musique', '#f6def0', '<path d="M16 9l24-5v28h-4V13L20 16v21h-4z" fill="#b57cab"/><ellipse cx="13" cy="37" rx="7.500" ry="6" fill="#b57cab"/><ellipse cx="33" cy="32" rx="7.500" ry="6" fill="#b57cab"/>'],
  exterieur: ['Plein air', '#e7f0cf', '<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M24 24V5a19 19 0 0 1 16.500 9.500zM24 24l16.500 9.500A19 19 0 0 1 24 43zM24 24L7.500 33.500a19 19 0 0 1 0-19z" fill="#ef9f8a"/><circle cx="24" cy="24" r="4" fill="#eeba55"/>'],
  autre: ['Autre', '#f2e4e6', '<rect x="7" y="20" width="34" height="23" rx="4" fill="#e9a1ad"/><rect x="4" y="13" width="40" height="10" rx="4" fill="#d97b92"/><path d="M21 13h6v30h-6z" fill="#fff"/><path d="M24 13Q10 12 14 5t10 8q6-15 10-8t-10 8z" fill="#b23f68"/>']
};
const STS = { jeu: 'Sorti', reserve: 'En réserve', prete: 'Prêté', donner: 'À donner', vendre: 'À vendre', vendu: 'Vendu' };
const CONDS = ['Neuf avec étiquette', 'Neuf sans étiquette', 'Très bon état', 'Bon état', 'Satisfaisant'];
const COLS = [['#fad3da', 'Rose'], ['#fdeab5', 'Miel'], ['#d3e4f5', 'Bleu'], ['#d5e7d1', 'Sauge'], ['#ffdcc8', 'Pêche'], ['#e4daf4', 'Lilas']];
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
    getPhoto: id => tx('photos', 'readonly', s => s.get(id)),
    putPhoto: async (id, b) => { await tx('photos', 'readwrite', s => s.put(b, id)); if (urls[id]) URL.revokeObjectURL(urls[id]); urls[id] = URL.createObjectURL(b); },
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
const TABS = ['jouets', 'bacs', 'rotation', 'reglages'];
const ui = { tab: TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'jouets', q: '', cat: '', st: '', bin: '', n: 5 };
const skip = new Set();
let edit = null;      // { kind:'toy'|'bin', id, color, photo, blob }
let busy = false;
let aiKey = ''; try { aiKey = localStorage.getItem('coffre.mistral') || ''; localStorage.removeItem('coffre.key'); } catch {}   // coffre.key : ancienne clé d'un autre service
const queue = [];     // jouets dont l'IA écrit le résumé
const ready = () => S && fresh.toys && fresh.bins;
const here = () => toys.filter(t => t.status !== 'vendu');
const euro = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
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
  $('new').disabled = !ok;
  if (ok) {
    const c = k => toys.filter(t => t.status === k).length;
    $('sum').textContent = here().length ? `${many(here().length, 'jouet')}, dont ${many(c('jeu'), 'sorti')} et ${c('reserve')} en réserve` : 'Le coffre est encore vide.';
  }
  boxes(ok); list(ok); rotation(ok); if (ui.tab === 'reglages') aiState();
  for (const v of TABS) { $('v-' + v).hidden = ui.tab !== v; $('t-' + v).setAttribute('aria-selected', ui.tab === v); }
}
const mini = t => t.photo ? `<img src="${esc(S.url(t.photo))}" alt="">` : cat(t)[2] && svg(cat(t)[2]).replace('<svg', `<svg style="--k:${cat(t)[1]}"`);
function boxes(ok) {
  if (!ok) { put($('v-bacs'), ''); return; }
  const box = (id, name, room, col, ts) => `<button class="box" id="b-${esc(id)}" data-bin="${esc(id)}" style="--c:${col}"><h3>${esc(name)}</h3><p>${room ? esc(room) + '<br>' : ''}${ts.length ? many(ts.length, 'jouet') : 'Vide'}</p><span class="minis">${ts.slice(0, 3).map(mini).join('')}${ts.length > 3 ? `<b>+${ts.length - 3}</b>` : ''}</span></button>`;
  const lost = here().filter(t => !binOf(t));
  put($('v-bacs'), bins.length
    ? `<div class="head" style="margin-top:0"><div><h2>Où sont les jouets ?</h2></div><button id="addbin">Nouveau bac</button></div><div id="bins">${bins.map(b => box(b.id, b.name, b.room, (COLS[b.color] || COLS[0])[0], here().filter(t => t.bin === b.id))).join('')}${lost.length ? box('-', 'Sans bac', 'À ranger quelque part', '#fff', lost) : ''}</div>`
    : `<div class="none"><h2>Aucun bac pour l'instant</h2><p>Partez de six bacs courants (${START.map(s => s[0].toLowerCase()).join(', ')}), à renommer ensuite, ou créez les vôtres.</p><button class="main" id="seed">Créer ces six bacs</button><button id="addbin">Créer mon propre bac</button></div>`);
}
function filters() {
  const used = Object.keys(CATS).filter(k => k === ui.cat || (ui.st === 'vendu' ? toys : here()).some(t => t.cat === k)), sts = Object.keys(STS).filter(k => k === ui.st || toys.some(t => t.status === k));
  $('filters').hidden = !toys.length;
  put($('cats'), used.length < 2 && !ui.cat ? '' : used.map(k => `<button id="k-${k}" data-cat="${k}" aria-pressed="${ui.cat === k}" style="--k:${CATS[k][1]}">${svg(CATS[k][2])}${CATS[k][0]}</button>`).join(''));
  put($('states'), sts.length < 2 && !ui.st && sts[0] !== 'vendu' ? '' : [['', 'Tous'], ...sts.map(k => [k, STS[k]])].map(([k, l]) => `<button id="e-${k || 'tous'}" data-st="${k}" aria-pressed="${ui.st === k}">${l}</button>`).join(''));
}
function matches() {
  const q = fold(ui.q).split(/\s+/).filter(Boolean);
  return toys.filter(t => (!ui.cat || t.cat === ui.cat) && (ui.st ? t.status === ui.st : t.status !== 'vendu')
    && (!ui.bin || (ui.bin === '-' ? !binOf(t) : t.bin === ui.bin))
    && q.every(w => fold([t.name, t.resume, t.memo, t.who, cat(t)[0], binOf(t)?.name, binOf(t)?.room].join(' ')).includes(w)))
    .sort((a, b) => !!a.name - !!b.name || label(a).localeCompare(label(b), 'fr'));
}
function list(ok) {
  if (!ok) { $('filters').hidden = true; put($('place'), ''); put($('list'), ''); return; }
  filters();
  const b = bins.find(x => x.id === ui.bin), m = matches(), only = b && !ui.q && !ui.cat && !ui.st;
  const any = ui.q || ui.cat || ui.st || ui.bin;
  put($('place'), !toys.length && !b ? '' : `<div class="head"><div>${b ? `<h2>${esc(b.name)}</h2>` : ui.bin === '-' ? '<h2>Sans bac</h2>' : ''}<p>${b?.room ? esc(b.room) + ', ' : ''}${many(m.length, 'jouet')}${ui.st === 'vendu' && m.some(t => t.sale?.price) ? ' pour ' + euro(m.reduce((s, t) => s + (t.sale?.price || 0), 0)) : ''}</p></div>${b ? '<button id="editbin">Modifier le bac</button>' : ''}${any ? '<button id="clear">Tout voir</button>' : ''}</div>`);
  let empty = '';
  if (!toys.length && !b) empty = `<div class="none"><h2>Quel jouet entre en premier ?</h2><p>${S.photos ? 'Le plus rapide : photographiez les jouets un par un, puis choisissez toutes les photos ensemble. Vous les nommerez après.' : 'Ajoutez-les un par un.'}</p>${S.photos ? '<button class="main" id="bulk2">Partir de mes photos</button>' : ''}${bins.length ? '' : '<button id="tobins">Préparer les bacs</button>'}</div>`;
  else if (!m.length) empty = `<div class="none"><h2>${only ? 'Ce bac est vide' : 'Aucun jouet trouvé'}</h2><p>${only ? 'Le prochain jouet ajouté ira directement dedans.' : 'Essayez un autre mot ou retirez un filtre.'}</p></div>`;
  $('list').style.display = empty ? 'block' : '';
  put($('list'), empty || m.slice(0, shown).map(t => {
    const id = esc(t.id), o = t.status === 'jeu', w = binOf(t);
    return `<article class="toy">${pic(t, 'button', `id="o-${id}" data-open="${id}" aria-label="Modifier ${esc(label(t))}"`)}<h3>${esc(label(t))}</h3>${t.resume || queue.includes(t.id) ? `<p class="sum">${t.resume ? esc(t.resume) : 'Résumé en cours…'}</p>` : ''}<p>${w ? esc(w.name) : 'Sans bac'} · ${t.status === 'prete' && t.who ? 'Prêté à ' + esc(t.who) : STS[t.status] || ''}${/^vend/.test(t.status) && t.sale?.price ? ' ' + euro(t.sale.price) : ''}</p><button class="go" id="g-${id}" ${/^vend/.test(t.status) ? 'data-sell' : 'data-flip'}="${id}">${/^vend/.test(t.status) ? 'Annonce' : o ? 'Ranger' : t.status === 'prete' ? 'Rendu' : 'Sortir'}</button></article>`;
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
function sales() {
  const on = toys.filter(t => t.status === 'vendre').sort((a, b) => !!vinted(a.sale?.link) - !!vinted(b.sale?.link) || label(a).localeCompare(label(b), 'fr')), off = toys.filter(t => t.status === 'vendu');
  const sum = a => a.reduce((s, t) => s + (t.sale?.price || 0), 0), no = on.filter(t => !t.sale?.price).length;
  const fig = (n, l, m) => `<div><b>${n}</b><span>${l}</span><span>${m}</span></div>`;
  return `<section class="market"><h2>À vendre</h2><div class="figs">${fig(on.length, 'à vendre', `${euro(sum(on))} demandés`)}${fig(off.length, off.length > 1 ? 'vendus' : 'vendu', `${euro(sum(off))} gagnés`)}</div>
    ${on.map(t => `<button class="line" id="v-${esc(t.id)}" data-sell="${esc(t.id)}">${pic(t, 'span')}<span><b>${esc(label(t))}</b><small>${vinted(t.sale?.link) ? 'Annonce en ligne' : 'Annonce à publier'}</small></span><strong>${t.sale?.price ? euro(t.sale.price) : 'Sans prix'}</strong></button>`).join('') || '<p>Aucun jouet en vente. Ouvrez un jouet, puis touchez « Vendre sur Vinted ».</p>'}
    ${no && on.length > 1 ? `<p>${no} sans prix, non ${no > 1 ? 'comptés' : 'compté'} dans le total.</p>` : ''}${off.length ? '<button id="seesold">Voir les jouets vendus</button>' : ''}</section>`;
}
function rotation(ok) {
  if (!ok) return;
  const { out, inn } = plan(), sel = a => a.filter(t => !skip.has(t.id)).length;
  const row = t => `<label><input type="checkbox" id="s-${esc(t.id)}" data-skip="${esc(t.id)}"${skip.has(t.id) ? '' : ' checked'}>${pic(t, 'span')}<span><b>${esc(label(t))}</b><small>${binOf(t) ? esc(binOf(t).name) + ', ' : ''}${since(t)}</small></span></label>`;
  const no = s => `<p>${s}</p>`;
  put($('v-rotation'), `<h2>La prochaine rotation</h2><p>Les jouets sortis depuis le plus longtemps vont se reposer, ceux qui attendent depuis le plus longtemps reviennent. Les préférés restent sortis.</p>
    <div class="step"><span>Jouets à échanger</span><button id="less" aria-label="Moins"${ui.n < 2 ? ' disabled' : ''}>−</button><output>${ui.n}</output><button id="plus" aria-label="Plus"${ui.n > 19 ? ' disabled' : ''}>+</button></div>
    <div class="swap"><div><h2>À ranger</h2>${out.map(row).join('') || no('Aucun jouet sorti à mettre au repos.')}</div><div><h2>À ressortir</h2>${inn.map(row).join('') || no('La réserve est vide. Mettez quelques jouets en réserve pour pouvoir les échanger.')}</div></div>
    <button class="main" id="swap"${sel(out) + sel(inn) && !busy ? '' : ' disabled'}>C'est fait : ${sel(out)} à ranger, ${sel(inn)} à ressortir</button>${sales()}`);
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
  : e?.photo || e?.copy ? e.message : "L'enregistrement a échoué. Vérifiez la connexion et réessayez.";
async function run(f, errEl) {
  if (busy) return false;
  busy = true; const bs = ['save', 'again', 'bsave', 'deltoy', 'delbin', 'sell', 'ssave', 'sold'].map($); bs.forEach(b => b.disabled = true);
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
  let n = 0, bad = null; const ids = [];
  await run(async () => {
    for (const f of fs) {
      toast(`Photo ${n + 1} sur ${fs.length}…`);
      let photo;
      try { photo = await S.addPhoto(await shrink(f)); const id = newId(); await S.set('toys', id, { name: '', cat: 'autre', bin, status: 'jeu', since: Date.now(), age: null, who: '', memo: '', fav: false, photo }); ids.push(id); n++; }
      catch (e) { if (photo) killPhoto(photo); bad = e; if (!e.photo) break; }
    }
  });
  go('jouets');
  toast(bad ? `${many(n, 'jouet')} sur ${fs.length} ajoutés. ${why(bad)}` : `${many(n, 'jouet')} ${aiKey ? 'ajoutés, l\'IA les décrit.' : 'à nommer : touchez une photo.'}`);
  autoSum(ids);
};

/* ---------- Fiches ---------- */
function preview() {
  const box = $('pv'), c = CATS[$('cat').value] || CATS.autre;
  box.style.setProperty('--k', c[1]); box.innerHTML = svg(c[2]);
  if (edit.purl) URL.revokeObjectURL(edit.purl);
  edit.purl = edit.blob ? URL.createObjectURL(edit.blob) : '';
  const src = edit.purl || (edit.photo ? S.url(edit.photo) : '');
  if (src) { const i = new Image(); i.alt = ''; i.src = src; box.append(i); }
  $('pick').textContent = src ? 'Changer la photo' : 'Choisir une photo'; $('nopic').hidden = !src; $('ai').hidden = !src; $('ai').textContent = $('resume').value.trim() ? 'Refaire le résumé avec la photo' : 'Écrire le résumé avec la photo';
}
const F = ['resume', 'name', 'cat', 'bin', 'status', 'age', 'who', 'memo'];
function openToy(t, draft) {
  const v = t || { cat: toys.length ? ui.lastCat || 'autre' : 'doudou', bin: bins.some(b => b.id === ui.bin) ? ui.bin : ui.lastBin || '', status: 'jeu' };
  edit = { kind: 'toy', id: t?.id || '', photo: t?.photo || '', resume0: t?.resume || '' };
  $('bin').innerHTML = '<option value="">Sans bac</option>' + bins.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('');
  for (const k of F) $(k).value = draft ? draft[k] ?? '' : v[k] ?? '';
  if ($('bin').selectedIndex < 0) $('bin').value = '';
  $('fav').checked = draft ? draft.fav : !!v.fav;
  $('dt-h').textContent = t ? 'Modifier le jouet' : 'Nouveau jouet';
  $('deltoy').hidden = $('sell').hidden = !t; $('again').hidden = !!t; $('photo').hidden = !S.photos; $('bulk').hidden = !!t || !S.photos; $('e-toy').hidden = true;
  $('lwho').hidden = $('status').value !== 'prete';
  preview(); if (!$('dtoy').open) $('dtoy').showModal();
  if (!t || !t.name) $('name').focus();
}
async function saveToy(more, sell) {
  const e = edit, old = toys.find(t => t.id === e.id), name = $('name').value.trim(), er = $('e-toy');
  if (!name) { er.textContent = 'Donnez un nom au jouet.'; er.hidden = false; $('name').focus(); return; }
  const st = $('status').value, age = $('age').value === '' ? null : Math.min(18, Math.max(0, Math.round(+$('age').value) || 0));
  const v = { name, cat: $('cat').value, bin: $('bin').value, status: st, since: old?.status === st && old.since ? old.since : Date.now(), age, who: st === 'prete' ? $('who').value.trim() : '', memo: $('memo').value.trim(), fav: $('fav').checked, resume: $('resume').value.trim() === e.resume0 ? old?.resume ?? e.resume0 : $('resume').value.trim(), ...(old?.sale ? { sale: old.sale } : {}) };
  let saved;
  const ok = await run(async () => {
    let photo = e.photo;
    if (e.blob) photo = await S.addPhoto(e.blob);
    try { saved = { ...v, photo, id: e.id || newId() }; await S.set('toys', saved.id, strip(saved)); } catch (x) { if (e.blob) killPhoto(photo); throw x; }
    if (old?.photo && old.photo !== photo) killPhoto(old.photo);
  }, er);
  if (!ok) return;
  ui.lastCat = v.cat; ui.lastBin = v.bin;
  if (saved.photo && !saved.resume && (!old || e.blob)) autoSum([saved.id]);
  if (sell) { $('dtoy').close(); openSell(saved); }
  else if (more) { openToy(null); $('bin').value = v.bin; toast(`${name} est dans le coffre.`); }
  else { $('dtoy').close(); toast(old ? 'Modifications enregistrées.' : `${name} est dans le coffre.`); }
}
function colors() {
  $('cols').innerHTML = '<legend>Couleur</legend>' + COLS.map((c, i) => `<button type="button" id="c-${i}" data-col="${i}" style="--c:${c[0]}" aria-label="${c[1]}" aria-pressed="${edit.color === i}"></button>`).join('');
}
function openBin(b, draft) {
  edit = { kind: 'bin', id: b?.id || '', color: draft ? draft.color : b ? b.color : bins.length % COLS.length };
  $('bname').value = draft ? draft.bname : b?.name || ''; $('room').value = draft ? draft.room : b?.room || '';
  $('db-h').textContent = b ? 'Modifier le bac' : 'Nouveau bac'; $('delbin').hidden = !b; $('e-bin').hidden = true;
  colors(); $('dbin').showModal(); if (!b) $('bname').focus();
}

/* ---------- Vente : Vinted n'ouvre pas son API aux particuliers, on prépare donc l'annonce à coller ---------- */
const vinted = s => {  // garde seulement une adresse vinted.*, même au milieu d'un texte partagé
  try { const u = new URL(/(https:\/\/|www\.)\S+/i.exec(s)[0].replace(/^www/i, 'https://www')); return u.protocol === 'https:' && /^(www\.)?vinted\.(fr|be|lu|com|co\.uk|ie|es|it|de|at|nl|pt|pl|cz|sk|hu|ro|hr|gr|lt|se|dk|fi)$/.test(u.hostname) ? u.href : ''; } catch { return ''; }
};
const link = (el, url) => { el.hidden = !url; if (url) el.href = url; else el.removeAttribute('href'); };
const describe = t => [$('stitle').value.trim() + ($('sbrand').value.trim() ? `, marque ${$('sbrand').value.trim()}` : '') + '.', `État : ${$('scond').value.toLowerCase()}.`, t.age != null ? `À partir de ${many(t.age, 'an')}.` : '', t.resume, t.memo].filter(Boolean).join('\n');
function openSell(t) {
  const s = t.sale || {};
  edit = { kind: 'sell', id: t.id, auto: '' };
  const e = edit;
  $('stitle').value = s.title ?? t.name; $('scond').value = CONDS.includes(s.cond) ? s.cond : 'Très bon état';
  $('sprice').value = s.price != null ? String(s.price).replace('.', ',') : ''; $('sbrand').value = s.brand || ''; $('slink').value = s.link || '';
  $('sdesc').value = s.desc ?? (e.auto = describe(t));
  if (s.desc === describe(t)) e.auto = s.desc;
  $('spv').outerHTML = pic(t, 'div', 'id="spv"'); link($('sview'), vinted(s.link));
  $('sphoto').hidden = !t.photo; $('sold').hidden = t.status === 'vendu'; $('e-sell').hidden = true;
  if (t.photo) (S.getPhoto ? S.getPhoto(t.photo) : fetch(S.url(t.photo)).then(r => r.blob())).then(b => { e.blob = b; }).catch(() => {});
  $('dsell').showModal(); $('dsell').scrollTop = 0;
}
function saveSell(sold) {
  const t = toys.find(x => x.id === edit?.id), er = $('e-sell'), raw = $('sprice').value.replace(/[€\s]/g, '').replace(',', '.');
  const bad = m => { er.textContent = m; er.hidden = false; er.scrollIntoView({ block: 'nearest' }); return false; };
  if (!t) return bad("Ce jouet n'existe plus.");
  if (raw && !/^\d{1,5}(\.\d{1,2})?$/.test(raw)) return bad('Écrivez le prix en chiffres, par exemple 8 ou 8,50.');
  const l = $('slink').value.trim(), url = vinted(l);
  if (l && !url) return bad("Ce lien ne vient pas de Vinted. Dans l'annonce, touchez Partager puis Copier le lien.");
  const status = sold || t.status === 'vendu' ? 'vendu' : 'vendre';
  return run(() => S.update('toys', t.id, { status, since: t.status === status ? t.since || Date.now() : Date.now(), who: '', sale: { title: $('stitle').value.trim(), cond: $('scond').value, price: raw ? +raw : null, brand: $('sbrand').value.trim(), desc: $('sdesc').value.trim(), link: url } }), er);
}
$('fsell').oninput = e => {
  const t = toys.find(x => x.id === edit?.id);
  if (t && ['stitle', 'scond', 'sbrand'].includes(e.target.id) && edit.auto && $('sdesc').value === edit.auto) $('sdesc').value = edit.auto = describe(t);
  if (e.target.id === 'slink') link($('sview'), vinted($('slink').value));
};
$('fsell').onsubmit = async e => { e.preventDefault(); if (await saveSell()) { $('dsell').close(); toast('Annonce enregistrée.'); } };
$('sopen').onclick = () => { saveSell(); };
$('sold').onclick = async () => {
  const t = toys.find(x => x.id === edit?.id), old = t && strip(t);
  if (await saveSell(true)) { $('dsell').close(); toast(`${label(t)} est vendu.`, () => S.set('toys', t.id, old)); }
};
$('sphoto').onclick = async () => {
  const b = edit?.blob; if (!b) { said('La photo se charge, réessayez.'); return; }
  const f = new File([b], 'jouet.jpg', { type: b.type || 'image/jpeg' });
  try {
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch (x) { if (x.name !== 'AbortError') said("La photo n'a pas pu être enregistrée."); }
};
const said = m => { $('e-sell').textContent = m; $('e-sell').hidden = false; };
for (const b of document.querySelectorAll('[data-copy]')) b.onclick = async () => {
  const f = $(b.dataset.copy), was = b.dataset.was ||= b.textContent;
  try { await navigator.clipboard.writeText(f.value); b.textContent = 'Copié'; setTimeout(() => { b.textContent = was; }, 1800); }
  catch { f.focus(); f.select(); said('Copie impossible. Le texte est sélectionné : copiez-le à la main.'); }
};
let profile = '';
function setProfile(s) { profile = vinted(s); try { localStorage.setItem('coffre.vinted', profile); } catch {} link($('goprofile'), profile); }
try { setProfile(localStorage.getItem('coffre.vinted') || ''); } catch {}
$('myvinted').onchange = () => {
  const s = $('myvinted').value.trim(); setProfile(s);
  $('e-prof').hidden = !s || !!profile; $('e-prof').textContent = "Ce lien ne vient pas de Vinted. Collez l'adresse de votre profil.";
};

/* ---------- Actions ---------- */
function go(tab) { if (tab === 'reglages' && ui.tab !== tab) fillSettings(); ui.tab = tab; if (location.hash !== '#' + tab) location.hash = tab; render(); }
addEventListener('hashchange', () => { if (TABS.includes(location.hash.slice(1))) go(location.hash.slice(1)); });
for (const v of TABS) $('t-' + v).onclick = () => { if (v === 'jouets' && ui.tab === v) ui.bin = ''; go(v); scrollTo(0, 0); };
$('new').onclick = () => openToy(null);
$('bulk').onclick = () => { $('files').click(); $('dtoy').close(); }; $('pick').onclick = () => $('file').click();
$('file').onchange = async () => {
  const f = $('file').files[0], e = edit; $('file').value = '';
  if (f) await run(async () => { const b = await shrink(f); if (edit === e) { e.blob = b; preview(); } }, $('e-toy'));
};
$('nopic').onclick = () => { edit.blob = null; edit.photo = ''; preview(); };
$('cat').onchange = () => preview();
$('status').onchange = () => { $('lwho').hidden = $('status').value !== 'prete'; };
$('ftoy').onsubmit = e => { e.preventDefault(); saveToy(false); };
$('again').onclick = () => saveToy(true);
$('sell').onclick = () => saveToy(false, true);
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
  const b = bins.find(x => x.id === edit.id), n = here().filter(t => t.bin === b?.id).length;
  if (b && await run(() => S.del('bins', b.id), $('e-bin'))) { ui.bin = ''; $('dbin').close(); render(); toast(`Bac supprimé.${n ? ` ${many(n, 'jouet')} sans bac.` : ''}`, () => S.set('bins', b.id, strip(b))); }
};
$('cols').onclick = e => { const c = e.target.dataset.col; if (c) { edit.color = +c; colors(); $('c-' + c).focus(); } };
for (const d of [$('dtoy'), $('dbin'), $('dsell')]) {
  d.querySelector('[data-close]').onclick = () => d.close();
  d.onclose = () => { if (!$('dtoy').open && !$('dbin').open && !$('dsell').open) edit = null; };
}
const seed = () => run(async () => { const at = Date.now(); for (const [i, [name, color]] of START.entries()) await S.set('bins', newId(), { name, room: '', color, at: at + i }); });
$('v-bacs').onclick = e => {
  const b = e.target.closest('[data-bin]');
  if (b) { Object.assign(ui, { bin: b.dataset.bin, q: '', cat: '', st: '' }); $('q').value = ''; shown = 120; go('jouets'); scrollTo(0, 0); }
  else if (e.target.id === 'addbin') openBin(null);
  else if (e.target.id === 'seed') seed();
};
$('filters').onclick = e => {
  const c = e.target.closest('[data-cat]'), s = e.target.closest('[data-st]');
  if (c) ui.cat = ui.cat === c.dataset.cat ? '' : c.dataset.cat;
  if (s) ui.st = s.dataset.st;
  if (c || s) { shown = 120; render(); }
};
$('place').onclick = e => {
  const id = e.target.id;
  if (id === 'editbin') openBin(bins.find(b => b.id === ui.bin));
  if (id === 'clear') { ui.q = ui.cat = ui.st = ui.bin = $('q').value = ''; render(); }
};
$('list').onclick = e => {
  const o = e.target.closest('[data-open]'), f = e.target.closest('[data-flip]');
  if (o) openToy(toys.find(t => t.id === o.dataset.open));
  else if (e.target.closest('[data-sell]')) openSell(toys.find(t => t.id === e.target.closest('[data-sell]').dataset.sell));
  else if (f) move([toys.find(t => t.id === f.dataset.flip)]);
  else if (e.target.id === 'bulk2') $('files').click();
  else if (e.target.id === 'tobins') go('bacs');
};
async function move(ts) {
  const old = ts.map(t => [t.id, { status: t.status, since: t.since || Date.now(), who: t.who || '' }]), since = Date.now();
  const back = async () => { for (const [id, v] of old) await S.update('toys', id, v); };
  if (await run(async () => { for (const t of ts) await S.update('toys', t.id, { status: t.status === 'jeu' ? 'reserve' : 'jeu', since, who: '' }); }))
    toast(ts.length > 1 ? 'Rotation enregistrée.' : `${label(ts[0])} : ${ts[0].status === 'jeu' ? 'en réserve' : 'sorti'}.`, back);
}
$('v-rotation').onclick = e => {
  const id = e.target.id, s = e.target.closest('[data-sell]');
  if (s) openSell(toys.find(t => t.id === s.dataset.sell));
  if (id === 'seesold') { Object.assign(ui, { st: 'vendu', q: '', cat: '', bin: '' }); $('q').value = ''; go('jouets'); scrollTo(0, 0); }
  if (id === 'less' || id === 'plus') { ui.n = Math.min(20, Math.max(1, ui.n + (id === 'plus' ? 1 : -1))); try { localStorage.setItem('rotation-n', ui.n); } catch {} render(); }
  if (id === 'swap') { const p = plan(); move([...p.out, ...p.inn].filter(t => !skip.has(t.id))); }
};
$('v-rotation').onchange = e => { const id = e.target.dataset.skip; if (id) { e.target.checked ? skip.delete(id) : skip.add(id); render(); } };
$('q').oninput = () => { ui.q = $('q').value; shown = 120; render(); };
$('more').onclick = () => { shown += 120; render(); };

/* ---------- Résumé d'après la photo, avec la clé API de la famille ---------- */
const MISTRAL = 'https://api.mistral.ai/v1/', MODEL = 'mistral-small-latest';   // accepte les images
const SCHEMA = { type: 'object', additionalProperties: false, required: ['jouet_visible', 'nom', 'categorie', 'resume'], properties: {
  jouet_visible: { type: 'boolean', description: "Vrai si la photo montre un jouet, un jeu ou un livre d'enfant" },
  nom: { type: 'string', description: 'Nom court du jouet, 2 à 5 mots' },
  categorie: { type: 'string', enum: Object.keys(CATS) },
  resume: { type: 'string', description: 'Une ou deux phrases, 200 caractères au plus' } } };
const RULES = `Tu décris les jouets d'un enfant pour l'inventaire de ses parents, d'après une photo.
Écris en français simple, une ou deux phrases et 200 caractères au plus : ce que c'est, sa couleur ou sa matière visible, et à quoi on y joue.
Ne dis que ce qui se voit. Ne cite une marque que si elle est lisible. Ne parle ni de l'état, ni de la sécurité, ni du prix.
Ne décris jamais les personnes présentes sur la photo ni la pièce. Le nom donné par les parents, s'il y en a un, est juste : reprends-le.
Catégories : ${Object.entries(CATS).map(([k, v]) => k + ' = ' + v[0]).join(', ')}.`;
const pause = ms => new Promise(r => setTimeout(r, ms));
const aiFail = (m, skip) => ({ ai: m, skip });
async function mistral(path, key, body) {
  for (let tries = 0; ; tries++) {
    let r;
    try { r = await fetch(MISTRAL + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout?.(60000) }); }
    catch (e) { console.warn(e); throw aiFail("L'IA est injoignable. Vérifiez la connexion."); }
    if (r.ok) return r.json();
    if ((r.status === 429 || r.status >= 500) && tries < 2) { await pause(2500 * (tries + 1)); continue; }   // l'offre gratuite limite le rythme
    console.warn('Mistral', r.status, await r.text().catch(() => ''));
    throw aiFail(r.status === 401 ? 'Clé API refusée. Vérifiez-la dans les réglages.'
      : r.status === 402 || r.status === 403 ? "Votre compte Mistral n'a pas accès à cette IA. Vérifiez qu'une offre y est activée."
      : r.status === 429 ? "Limite gratuite atteinte. Réessayez un peu plus tard."
      : r.status >= 500 ? "L'IA n'a pas pu répondre. Réessayez plus tard." : "L'IA n'a pas accepté cette demande.");
  }
}
async function summarize(blob, name) {
  const r = await mistral('chat/completions', aiKey, {
    model: MODEL, max_tokens: 1000, temperature: .2,
    response_format: { type: 'json_schema', json_schema: { name: 'jouet', strict: true, schema: SCHEMA } },
    messages: [{ role: 'system', content: RULES }, { role: 'user', content: [
      { type: 'text', text: name ? `Nom donné par les parents : ${name}` : "Ce jouet n'a pas encore de nom." },
      { type: 'image_url', image_url: await toData(blob) }] }]
  });
  const c = r.choices?.[0]?.message?.content, text = Array.isArray(c) ? c.filter(x => x.type === 'text').map(x => x.text).join('') : c;
  let o; try { o = JSON.parse(text); } catch { throw aiFail("L'IA n'a pas pu décrire cette photo.", true); }
  if (o?.jouet_visible !== true || typeof o.resume !== 'string' || !o.resume.trim()) throw aiFail("L'IA ne reconnaît pas de jouet sur cette photo.", true);
  return { resume: o.resume.trim().slice(0, 600), name: String(o.nom || '').trim().slice(0, 80), cat: Object.hasOwn(CATS, o.categorie) ? o.categorie : 'autre' };
}
const photoOf = id => S.getPhoto ? S.getPhoto(id) : fetch(S.url(id)).then(r => r.blob());
let working = false;
async function autoSum(ids) {
  if (!aiKey || !ids.length) return;
  queue.push(...ids.filter(i => !queue.includes(i))); render();
  if (working) return;
  working = true; let done = 0, missed = '';
  while (queue.length) {
    const id = queue[0], t = toys.find(x => x.id === id);
    try {
      const b = t?.photo && !t.resume && await photoOf(t.photo);
      if (b) {
        const o = await summarize(b, t.name), now = toys.find(x => x.id === id);   // la fiche a pu changer entre-temps
        if (now && !now.resume && now.photo === t.photo) { await S.update('toys', id, { resume: o.resume, ...(now.name ? {} : { name: o.name, cat: now.cat === 'autre' ? o.cat : now.cat }) }); done++; }
      }
    } catch (e) { missed = e.ai || why(e); if (!e.skip) queue.length = 0; }
    queue.shift(); render();
    if (queue.length) await pause(1200);
  }
  working = false;
  if (missed) toast(missed); else if (done) toast(done > 1 ? `${done} résumés écrits.` : 'Résumé écrit.');
}
$('ai').onclick = async () => {
  const e = edit, er = $('e-toy'), b = $('ai');
  const say = m => { if (edit === e) { er.textContent = m; er.hidden = false; er.scrollIntoView({ block: 'nearest' }); } };
  if (!aiKey) { say("Ajoutez d'abord votre clé API dans l'onglet Réglages."); return; }
  er.hidden = true; b.disabled = true; b.textContent = "L'IA regarde la photo…";
  try {
    const o = await summarize(e.blob || await photoOf(e.photo), $('name').value.trim());
    if (edit === e) { $('resume').value = o.resume; if (!$('name').value.trim()) { $('name').value = o.name; if ($('cat').value === 'autre') $('cat').value = o.cat; } }
  } catch (x) { say(x.ai || 'Le résumé a échoué. Réessayez.'); }
  finally { b.disabled = false; if (edit === e) preview(); }
};
const missing = () => here().filter(t => t.photo && !t.resume).map(t => t.id);
function aiState() {
  const n = missing().length;
  $('aistate').textContent = aiKey ? 'Activés. À chaque ajout avec photo, la photo et le nom du jouet sont envoyés à Mistral, qui écrit le résumé.' : "Mistral, une IA française, peut décrire chaque jouet à partir de sa photo. La photo et le nom du jouet lui seront alors envoyés.";
  $('keybox').hidden = $('keyon').hidden = !!aiKey; $('keyoff').hidden = !aiKey;
  $('aiall').hidden = !aiKey || !n; $('aiall').disabled = working; $('aiall').textContent = working ? 'Résumés en cours…' : n > 1 ? `Décrire les ${n} jouets sans résumé` : 'Décrire le jouet sans résumé';
}
const setKey = k => { aiKey = k; try { k ? localStorage.setItem('coffre.mistral', k) : localStorage.removeItem('coffre.mistral'); } catch {} $('aikey').value = ''; aiState(); };
$('keyon').onclick = async () => {
  const k = $('aikey').value.trim(), er = $('e-key'), b = $('keyon');
  er.hidden = true;
  if (!/^[\x21-\x7e]{16,}$/.test(k) || k.startsWith('sk-ant-')) { er.textContent = 'Collez la clé API créée sur console.mistral.ai.'; er.hidden = false; return; }
  b.disabled = true; b.textContent = 'Vérification…';
  try { await mistral('models', k); setKey(k); toast('Résumés activés.'); }
  catch (e) { er.textContent = (e.ai || 'La vérification a échoué. Réessayez.').replace(' dans les réglages', ''); er.hidden = false; }
  finally { b.disabled = false; b.textContent = 'Activer les résumés'; }
};
$('keyoff').onclick = () => setKey('');
$('aiall').onclick = () => { autoSum(missing()); aiState(); };

/* ---------- Sauvegarde (mode local) ---------- */
function fillSettings() { for (const k of ['prof', 'key', 'save']) $('e-' + k).hidden = true; $('myname').value = owner; $('myvinted').value = profile; aiState(); }
$('fset').onsubmit = e => e.preventDefault();
$('import').onclick = () => $('fcopy').click();
const toData = b => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(r.error); r.readAsDataURL(b); });
$('export').onclick = () => run(async () => {
  const photos = {};
  for (const t of toys) { const b = t.photo && await S.getPhoto(t.photo); if (b) photos[t.photo] = await toData(b); }
  const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'coffre-a-jouets', v: 1, name: owner, vinted: profile, bins, toys, photos })], { type: 'application/json' }));
  a.download = `jouets-${day}.json`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}, $('e-save'));
$('fcopy').onchange = async () => {
  const f = $('fcopy').files[0]; $('fcopy').value = '';
  if (!f) return;
  let n = 0, name = '';
  const ok = await run(async () => {
    let d; try { d = JSON.parse(await f.text()); } catch {}
    const good = a => Array.isArray(a) && a.every(x => x && typeof x.id === 'string' && /^[\w-]{1,60}$/.test(x.id));
    if (d?.app !== 'coffre-a-jouets' || !good(d.bins) || !good(d.toys)) throw { copy: 1, message: "Ce fichier n'est pas une copie du coffre à jouets." };
    if (typeof d.name === 'string') name = d.name;
    if (!profile && d.vinted) setProfile(d.vinted);
    for (const [id, s] of Object.entries(d.photos || {})) {
      const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(s);
      if (m) await S.putPhoto(id, new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] }));
    }
    for (const b of d.bins) await S.set('bins', b.id, strip(b));
    for (const t of d.toys) { await S.set('toys', t.id, strip(t)); n++; }
  }, $('e-save'));
  if (ok) { if (!owner && name) setOwner(name); $('myvinted').value = profile; go('jouets'); scrollTo(0, 0); toast(`${many(n, 'jouet')} dans la copie restaurée.`); }
};
if (!window.claude && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(e => console.warn(e));

/* ---------- Nom du coffre et écran d'ouverture ---------- */
// Une fois par lancement. Le prénom reste sur le téléphone : il n'est pas dans le code.
let owner = '';
try { owner = (localStorage.getItem('coffre.name') || '').slice(0, 24); } catch {}
const of = n => n ? (/^[aeiouhœæ]/.test(fold(n)) ? " d'" : ' de ') + n : '';   // d'Emma, de Léa
const title = n => 'Le coffre à jouets' + of(n);
function setOwner(n) {
  owner = String(n).trim().slice(0, 24);
  try { localStorage.setItem('coffre.name', owner); } catch {}
  $('title').textContent = document.title = title(owner); $('myname').value = owner;
}
$('myname').onchange = () => setOwner($('myname').value);
function welcome() {
  try { if (sessionStorage.getItem('coffre.in')) return; } catch {}
  const big = of(owner).trim().replace(/^de /, '');   // « d'Emma » reste d'un seul tenant
  const w = document.createElement('form'), rest = [...document.querySelectorAll('body > header, body > .wrap')];
  w.id = 'welcome'; w.noValidate = true; w.setAttribute('aria-label', 'Accueil');
  w.innerHTML = $('bear').outerHTML.replace('id="bear"', '') + `<div class="hello">${owner
    ? `<p>Le coffre à jouets${big === owner ? ' de' : ''}</p><h1 style="font-size:min(76px,calc(min(84vw,430px) / ${Math.max(4, big.length)} / .62))">${esc(big)}</h1>`
    : '<label for="who1">À qui est ce coffre à jouets ?</label><input id="who1" maxlength="24" autocomplete="off" autocapitalize="words" enterkeyhint="go" placeholder="Son prénom"><output for="who1" id="say">Le coffre à jouets de…</output>'}<button class="main">${owner ? 'Ouvrir le coffre' : 'Créer le coffre'}</button></div>`;
  document.body.append(w); rest.forEach(e => e.inert = true); document.documentElement.classList.add('locked');
  const f = $('who1');
  if (f) f.oninput = () => { const n = f.value.trim(); $('say').textContent = n ? title(n) : 'Le coffre à jouets de…'; };
  w.onsubmit = e => {
    e.preventDefault();
    if (f) { if (!f.value.trim()) { f.value = ''; f.focus(); return; } setOwner(f.value); }
    try { sessionStorage.setItem('coffre.in', '1'); } catch {}
    rest.forEach(x => x.inert = false); document.documentElement.classList.remove('locked');
    document.activeElement?.blur(); w.classList.add('out'); setTimeout(() => w.remove(), 450);
  };
}
setOwner(owner); welcome(); fillSettings();

/* ---------- Démarrage ---------- */
const opts = o => Object.entries(o).map(([k, v]) => `<option value="${k}">${Array.isArray(v) ? v[0] : v}</option>`).join('');
$('cat').innerHTML = opts(CATS); $('status').innerHTML = opts(STS); $('scond').innerHTML = CONDS.map(c => `<option>${c}</option>`).join('');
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
  $('q').value = ui.q; render(); reopen();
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
  } else { S = await localStore(); $('backup').hidden = false; navigator.storage?.persist?.().catch(() => {}); }
  const sub = (c, f) => S.watch(c, (rows, cached) => {
    f(rows);
    if (!cached) { fresh[c] = true; if (ready()) { clearTimeout(late); note(''); } }
    render(); reopen();
  }, e => { clearTimeout(late); console.error(e); note('La connexion au coffre est perdue. Rouvrez la page pour continuer.'); });
  sub('bins', r => { bins = r.sort((a, b) => (a.at || 0) - (b.at || 0)); });
  sub('toys', r => { toys = r; });
}
render();
start().catch(e => { console.error(e); note("Impossible d'ouvrir le coffre dans ce navigateur."); });
}
