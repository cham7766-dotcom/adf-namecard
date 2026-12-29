(() => {
  const $ = id => document.getElementById(id), C = CARDS, KEY = 'adf-namecard-2';
  const fresh = () => ({ d: { ...C.DEF }, co: { ...C.CO }, opt: { pack: '한 명씩' } });
  let st = fresh(), hist = [], last = '', lastT = 0;
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { const f = fresh(); st = { d: { ...f.d, ...s.d }, co: { ...f.co, ...s.co }, opt: { ...f.opt, ...s.opt } }; } } catch { }
  const get = k => k.startsWith('co.') ? st.co[k.slice(3)] : k.startsWith('opt.') ? st.opt[k.slice(4)] : st.d[k];
  const put = (k, v) => { if (k.startsWith('co.')) st.co[k.slice(3)] = v; else if (k.startsWith('opt.')) st.opt[k.slice(4)] = v; else st.d[k] = v; };
  const push = k => { const n = Date.now(); if (k !== last || n - lastT > 1200) { hist.push(JSON.stringify(st)); if (hist.length > 100) hist.shift(); } last = k; lastT = n; };
  const el = (t, p = {}, ...c) => { const e = document.createElement(t); for (const k in p) k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c); return e; };
  const say = m => $('msg').textContent = m;
  const LABEL = {}, preset = v => C.GROUPS.flatMap(g => g[1]).find(s => s[0] === v)[3];

  const input = (k, l, ph = '') => { LABEL[k] = l; return el('div', { className: 'f' }, el('label', { htmlFor: 'i-' + k, textContent: l }), el('input', { id: 'i-' + k, placeholder: ph, autocomplete: 'off', 'data-k': k })); };
  const seg = (k, l, opts) => el('div', { className: 'f' }, el('span', { textContent: l }), el('div', { className: 'seg', role: 'group', 'aria-label': l }, ...opts.map(([v, t]) => { const b = el('button', { type: 'button', textContent: t, 'data-seg': k }); b.dataset.v = v; return b; })));
  function build() {
    const f = $('form'); C.FIELDS.forEach(([h, L], i) => { f.append(el('h2', { textContent: h })); if (i) f.append(seg('back', '뒷면', [['영문', '영문'], ['단색', '단색'], ['없음', '없음']]), seg('deg', '학위', [['', '없음'], ['Ph.D.', 'Ph.D.']])); f.append(...L.map(a => input(...a))); });
    const pl = el('div', { className: 'f' }, el('span', { textContent: '주소 (근무지)' }), el('div', { className: 'seg' }, ...Object.keys(C.PLACES).map(k => el('button', { type: 'button', textContent: k, 'data-place': k }))));
    $('choice').append(pl, seg('qr', 'QR 코드', [['없음', '없음'], ['홈페이지', '홈페이지'], ['연락처 저장', '연락처 저장']]), seg('telOn', '사무실 전화', [['넣기', '넣기'], ['빼기', '빼기']]), seg('tone', '새 디자인 바탕색', [['보라', '보라'], ['주황', '주황']]));
    $('co').append(...C.COF.map(([k, l]) => input('co.' + k, l)));
    $('opt').append(seg('opt.pack', '파일 묶는 방식', [['한 명씩', '한 명에 파일 하나'], ['5명씩', '한 판에 5명씩']]));
    C.GROUPS.forEach(([t, L]) => $('styles').append(el('div', {}, el('h2', { textContent: t }), el('div', { className: 'grid' }, ...L.map(([v, n, s]) => { const b = el('button', { type: 'button', 'data-seg': 'style' }, el('div', { className: 'th' }), n); b.title = s; b.dataset.v = v; return b; })))));
  }
  let raf = 0; const changed = () => { localStorage.setItem(KEY, JSON.stringify(st)); cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
  function render() {
    const P = C.draw(st.d, st.co), g = $('lines').checked, B = g ? 1 : 0;
    $('view').className = P[0].H > P[0].W ? 'tall' : ''; $('size').textContent = `${P[0].W} × ${P[0].H} mm`; document.querySelector('[data-seg=tone]').closest('.f').hidden = !'ghij'.includes(st.d.style);
    $('view').replaceChildren(...P.map(p => {
      const hot = p.hot.map(([f, x, y, w, h]) => `<rect class="hot" tabindex="0" role="button" aria-label="${LABEL[f]} 고치기" data-f="${f}" x="${x - .4}" y="${y - .2}" width="${w + .8}" height="${h + .3}"/>`).join('');
      const gd = g ? `<rect width="${p.W}" height="${p.H}" fill="none" stroke="#E5007F" stroke-width=".15"/><rect x="2" y="2" width="${p.W - 4}" height="${p.H - 4}" fill="none" stroke="#00A0E9" stroke-width=".15" stroke-dasharray="1 .8"/>` : '';
      const fig = el('figure', {}, el('figcaption', { textContent: p.name + (g ? ` · 분홍 = 잘리는 선, 파랑 = 안전선` : '') })); fig.insertAdjacentHTML('beforeend', ENG.svg(p, { bleed: B, extra: gd + hot })); return fig;
    }));
    document.querySelectorAll('[data-seg]').forEach(b => { b.setAttribute('aria-pressed', String(get(b.dataset.seg)) === b.dataset.v); });
    document.querySelectorAll('[data-place]').forEach(b => b.setAttribute('aria-pressed', C.PLACES[b.dataset.place].addr === st.co.addr));
    document.querySelectorAll('#styles button').forEach(b => b.firstChild.innerHTML = ENG.svg(C.front({ ...st.d, ...(b.dataset.v === st.d.style ? {} : preset(b.dataset.v)), style: b.dataset.v }, st.co)));
    document.querySelectorAll('[data-k]').forEach(i => { if (i !== document.activeElement) i.value = get(i.dataset.k) ?? ''; });
    $('warn').replaceChildren(...[...new Set(P.flatMap(p => p.warn))].map(t => el('li', { textContent: t }))); $('undo').disabled = !hist.length;
  }
  // 명함 위 글자를 누르면 그 자리에서 고친다
  let popK = '';
  function openPop(r) {
    popK = r.dataset.f; const b = r.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), p = $('pop'); p.hidden = false; p.firstChild.textContent = LABEL[popK]; $('popIn').value = get(popK) ?? ''; $('popIn').placeholder = $('i-' + popK)?.placeholder || '';
    p.style.left = Math.max(12, Math.min(b.left - s.left, s.width - p.offsetWidth - 12)) + 'px'; p.style.top = b.bottom - s.top + 8 + 'px'; $('popIn').focus(); $('popIn').select();
  }
  const closePop = () => { $('pop').hidden = true; };
  const clean = s => s.replace(/[\\/:*?"<>|\s]+/g, '') || '이름없음';
  const give = (n, b, t) => { const u = URL.createObjectURL(b instanceof Blob ? b : new Blob([b], { type: t })), a = el('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
  const PS = 'application/postscript', nm = () => '명함92x52_' + clean(st.d.name);
  async function png(p) {
    const W = Math.round(p.W / 25.4 * 600), H = Math.round(p.H / 25.4 * 600), im = new Image(); im.src = URL.createObjectURL(new Blob([ENG.svg(p, { px: W })], { type: 'image/svg+xml' })); await im.decode();
    const c = el('canvas', { width: W, height: H }); c.getContext('2d').drawImage(im, 0, 0, W, H); URL.revokeObjectURL(im.src); return new Promise(r => c.toBlob(r, 'image/png'));
  }
  async function run(btn, fn) { btn.disabled = true; try { await fn(); } catch (e) { console.error(e); say('파일을 만들지 못했습니다. 새로고침한 뒤 다시 눌러 주세요.'); } btn.disabled = false; }
  const DO = {
    async eps() { give(nm() + '.eps', ENG.eps([C.draw(st.d, st.co)]), PS); say('EPS를 받았습니다. 왼쪽이 앞면, 오른쪽이 뒷면입니다.'); },
    async ai() { give(nm() + '.ai', await ENG.pdf([[C.draw(st.d, st.co)]], nm()), 'application/pdf'); say('AI 파일을 받았습니다. 일러스트레이터에서 고칠 때 쓰세요.'); },
    async pdf() { give(`명함_${clean(st.d.name)}.pdf`, await ENG.pdf(C.draw(st.d, st.co).map(p => [[p]]), nm()), 'application/pdf'); say('PDF를 받았습니다. 앞면과 뒷면이 한 쪽씩 들어 있습니다.'); },
    async png() { const P = C.draw(st.d, st.co), z = new JSZip(); for (const p of P) z.file(`명함_${clean(st.d.name)}_${p.name}.png`, await png(p)); if (P.length === 1) give(`명함_${clean(st.d.name)}.png`, await png(P[0])); else give(`명함_${clean(st.d.name)}_이미지.zip`, await z.generateAsync({ type: 'blob' })); say('이미지를 받았습니다. 화면·카톡용이며, 인쇄소에는 EPS 파일을 보내세요.'); },
  };
  const people = s => s.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(c => c[0] && !/^(이름|성명)$/.test(c[0])).map(([name, role = '', tel = '', mobile = '', email = '', en = '', roleEn = '', place = '']) => ({ ...st.d, place, telOn: tel ? '넣기' : st.d.telOn, role2: '', deg: /ph\.?\s*d/i.test(en) ? 'Ph.D.' : '', name, role, tel, mobile, email, en: en.replace(/[,\s]*ph\.?\s*d\.?/i, ''), roleEn }));
  async function batch() {
    const L = people($('batch').value); if (!L.length) { say('직원 명단을 먼저 붙여 넣어 주세요.'); $('batch').focus(); return; }
    const z = new JSZip(), seen = {}, bad = [], rows = [], five = st.opt.pack === '5명씩';
    for (const d of L) { let n = clean(d.name); seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1) n += '_' + seen[n]; const at = d.place && Object.keys(C.PLACES).find(k => k.includes(d.place) || d.place.includes(k)); if (C.draw(d, { ...st.co, ...(C.PLACES[at] || {}) }).some(p => p.warn.length) || !d.mobile || !d.email || (d.place && !at)) bad.push(d.name); const P = C.draw(d, { ...st.co, ...(C.PLACES[at] || {}) }); five ? rows.push(P) : z.file(`명함92x52_${n}.eps`, ENG.eps([P])); say(`${L.length}명 가운데 ${Object.values(seen).reduce((a, b) => a + b)}명째 만드는 중입니다.`); await new Promise(r => setTimeout(r)); }
    for (let i = 0; i < rows.length; i += 5) z.file(`명함92x52_${i / 5 + 1}판_${rows.slice(i, i + 5).length}명.eps`, ENG.eps(rows.slice(i, i + 5)));
    give(`아시안치매재단_명함_${L.length}명.zip`, await z.generateAsync({ type: 'blob' })); say(`${L.length}명 명함을 만들었습니다.` + (bad.length ? ` 확인할 명함(빈칸이나 긴 글자): ${bad.join(', ')}` : ''));
  }
  document.addEventListener('input', e => { const k = e.target.dataset.k || (e.target.id === 'popIn' && popK); if (!k) return; push(k); put(k, e.target.value); changed(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'), h = e.target.closest('.hot'); if (h) return openPop(h); if (!e.target.closest('#pop')) closePop(); if (!b) return;
    if (b.dataset.seg) { const k = b.dataset.seg; push(k + b.dataset.v); put(k, b.dataset.v); if (k === 'style') Object.assign(st.d, preset(b.dataset.v)); changed(); }
    else if (b.dataset.place) { push('place'); Object.assign(st.co, C.PLACES[b.dataset.place]); changed(); }
    else if (b.dataset.do) run(b, DO[b.dataset.do]);
    else if (b.id === 'batchGo') run(b, batch);
    else if (b.id === 'undo' && hist.length) { st = JSON.parse(hist.pop()); last = ''; changed(); }
    else if (b.id === 'reset') { push('reset' + Date.now()); st = fresh(); changed(); say('처음 값으로 바꿨습니다. ‘되돌리기’로 살릴 수 있습니다.'); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('hot')) { e.preventDefault(); openPop(e.target); } });
  $('pop').addEventListener('submit', e => { e.preventDefault(); closePop(); });
  $('lines').addEventListener('change', render);
  $('check').addEventListener('change', () => { const L = [...$('check').querySelectorAll('input')], n = L.filter(i => !i.checked).length; $('checked').textContent = n === L.length ? '' : n ? `${n}개 남았습니다.` : '전부 통과했습니다. 이제 보내도 됩니다. 수고했어요, 짠주임!'; $('checked').className = n ? '' : 'ok'; });
  build();
  ENG.init().then(() => { $('load').hidden = true; $('app').hidden = false; render(); }).catch(e => { console.error(e); $('load').textContent = '서체를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.'; });
})();
