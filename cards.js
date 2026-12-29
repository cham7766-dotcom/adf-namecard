// 재단 명함. 「지금 쓰는 명함」은 실제 명함 파일(2026년 8~12월)에서 잰 좌표이고, 「새 디자인」은 같은 로고·색으로 새로 짠 것이다.
window.CARDS = (() => {
  const { Page, width, wrap } = ENG, L = 3.61, R = 85.85, FULL = R - L;
  const PLACES = { // 근무지 세 곳
    '조선대': { addr: '61452 전남광주통합특별시 동구 조선대4길 2 바이오메디컬융합연구관 4313호', en1: 'Room 4313, Biomedical Convergence Research Building, 2, Chosun-dae 4-gil,', en2: 'Dong-gu, Gwangju Special City, 61452, Rep. of Korea', tel: '062-973-0109' },
    '재단 본부': { addr: '61003 전남광주통합특별시 북구 추암로 249, 치매기술실증센터 101호', en1: 'Room 101, Dementia Technology Demonstration Center,', en2: '249, Chuam-ro, Buk-gu, Gwangju Special City, 61003, Rep. of Korea', tel: '062-973-0101' },
    '치매예방센터': { addr: '전남광주통합특별시 남구 덕남길 37, 빛고을노인건강타운 내 치매예방센터', en1: 'Dementia Prevention Center, 37, Deongnam-gil,', en2: 'Nam-gu, Gwangju Special City, Rep. of Korea', tel: '062-675-7790' },
  };
  const QR_URL = 'https://m.site.naver.com/2fyTJ'; // 지금 명함에 인쇄된 QR과 같은 주소. a-neurobank.org로 연결된다
  const DEF = { style: 'e', back: '영문', tone: '보라', name: '짠지혜', role: '사무국 / 주임', role2: '', mobile: '010-0000-0000', tel: '', telOn: '빼기', email: 'jjan@adf.re.kr', en: 'Jjan Ji Hye', deg: '', roleEn: 'Secretariat / Associate', qr: '홈페이지' };
  const CO = { ...PLACES['조선대'], web: 'a-neurobank.org' };
  const phone = s => { // 어떻게 적어도 재단 표기(010. 0000. 0000)로 맞춘다
    s = String(s || '').trim(); const d = s.replace(/\D/g, ''); if (!d || s.startsWith('+')) return s;
    const m = d.match(/^(02|0\d{2})(\d{3,4})(\d{4})$/) || d.match(/^(1\d{3})(\d{4})$/); return m ? m.slice(1).join('. ') : s;
  };
  const intl = s => { s = phone(s); return /^0\d/.test(s) ? '+82. ' + s.slice(1) : s; };
  const mail = s => String(s || '').trim();
  const spaced = s => { s = String(s || '').trim(); return /^[가-힣]{2,4}$/.test(s) ? [...s].join(s.length === 4 ? ' ' : '  ') : s; };
  const items = (d, co, f = phone) => [['M.', 'mobile', f(d.mobile)], ['T.', d.tel ? 'tel' : 'co.tel', d.telOn === '빼기' ? '' : f(d.tel || co.tel)], ['E.', 'email', mail(d.email)]].filter(a => a[2]);
  const vcard = (d, co) => ['BEGIN:VCARD', 'VERSION:3.0', `N:;${d.name};;;`, `FN:${d.name}`, 'ORG:아시안치매재단', `TITLE:${d.role}`, d.mobile && `TEL;TYPE=CELL:${d.mobile}`, d.telOn !== '빼기' && `TEL;TYPE=WORK:${d.tel || co.tel}`, d.email && `EMAIL:${mail(d.email)}`, 'END:VCARD'].filter(Boolean).join('\n');
  // QR: 홈페이지는 x에서 폭 w, 연락처는 내용이 많아 17mm로 키운다(오른쪽에 둘 때는 오른쪽 끝을 맞춘다)
  const qr = (p, d, co, x, y, w, c = 'pur') => { if (d.qr === '홈페이지') p.qr(QR_URL, x, y, w, c); else if (d.qr !== '없음') p.qr(vcard(d, co), x > p.W / 2 ? x + w - 17 : x, y, 17, c); };

  // 휴대폰 / 사무실 / 이메일을 양 끝에 맞추고 빗금은 사이 가운데에 둔다 (10월·8월 명함)
  function slashes(p, d, co, y, pt, k, c, x0, x1) {
    const A = items(d, co); if (!A.length) return;
    const W = x1 - x0, sl = width('/', pt, k), min = sl + 1.6; let ws = A.map(a => width(a[2], pt, k)), sum = ws.reduce((a, b) => a + b, 0);
    const room = W - min * (A.length - 1); if (sum > room) { const r = Math.max(.7, room / sum); pt *= r; ws = ws.map(w => w * r); sum *= r; if (sum > room + .05) p.warn.push('연락처 줄이 너무 깁니다. 이메일을 줄여 주세요.'); }
    const gap = A.length > 2 ? Math.min((W - sum) / 2, 14) : 7; let x = x0;
    A.forEach(([, f, s], i) => { p.text(s, x, y, pt, { k, c, f }); x += ws[i]; if (i < A.length - 1) { p.text('/', x + (gap - sl) / 2, y, pt, { k, c }); x += gap; } });
  }
  // M. / T. / E. 표기를 한 줄로. 셋을 다 쓰면 사이에 세로줄을 둔다
  function mte(p, A, y, pt, x0, x1, kb, k, c) {
    if (!A.length) return; const bar = A.length > 2, W = x1 - x0, g = .9, meas = t => A.map(a => width(a[0], t, kb) + g + width(a[2], t, k)), add = a => a.reduce((x, z) => x + z, 0), room = W - (A.length - 1) * (bar ? 3 : 4);
    let ws = meas(pt), sum = add(ws); if (sum > room) { pt *= Math.max(.7, room / sum); ws = meas(pt); sum = add(ws); if (sum > room + .5) p.warn.push('연락처 줄이 너무 깁니다. 이메일을 줄이거나 사무실 전화를 빼세요.'); }
    const gap = bar ? Math.min((W - sum) / 2, 9) : 6; let x = x0;
    A.forEach(([t, f, s], i) => { const w = p.text(t, x, y, pt, { k: kb, c }); p.text(s, x + w + g, y, pt, { k, c, f }); x += ws[i]; if (bar && i < 2) p.rect(x + gap / 2 - .05, y - pt * .29, .1, pt * .34, c); x += gap; });
  }
  // M. / T. / E. 를 아래 줄(y)까지 세로로 쌓는다. 맨 윗줄 y를 돌려준다
  function stack(p, A, x, y, pt, lh, max, kb, k, c, cb = c) {
    const y0 = y - (A.length - 1) * lh; A.forEach(([t, f, s], i) => { p.text(t, x, y0 + i * lh, pt, { k: kb, c: cb }); p.text(s, x + pt * .5, y0 + i * lh, pt, { k, c, max: max - pt * .5, f }); }); return y0;
  }
  // 주소를 폭에 맞춰 나눠 y가 마지막 줄이 되게 쌓는다. 맨 윗줄 y를 돌려준다
  function block(p, list, x, y, pt, lh, w, k, c) {
    const lines = list.flatMap(([f, s]) => wrap(s, w, pt, k).map(l => [f, l])), y0 = y - (lines.length - 1) * lh; lines.forEach(([f, l], i) => p.text(l, x, y0 + i * lh, pt, { k, c, max: w, f })); return y0;
  }
  const degR = (p, d, x, y, pt, c) => d.deg ? p.text(d.deg, x, y, pt, { k: 'kl', c, al: 'r' }) + 1.2 : 0; // 오른쪽 정렬 앞면의 학위. 차지한 폭을 돌려준다
  const enAddr = co => [['co.en1', co.en1 + ' ' + co.en2]]; // 좁은 자리에서는 이어 붙여 줄을 나눈다
  const en2 = (p, co, x, y, lh, pt, max, k, c) => { pt *= Math.min(1, max / Math.max(width(co.en1, pt, k), width(co.en2, pt, k))); p.text(co.en1, x, y, pt, { k, c, f: 'co.en1' }); p.text(co.en2, x, y + lh, pt, { k, c, f: 'co.en2' }); if (pt < 5) p.warn.push('영문 주소가 너무 깁니다. 두 줄로 고르게 나눠 주세요.'); };
  const clash = (p, y, lim) => { if (y < lim) p.warn.push(p.name + '의 주소가 길어 글자가 겹칩니다. 주소를 줄이거나 사무실 전화를 빼세요.'); };

  // ── 지금 쓰는 명함
  function e(d, co, en) { // 가로 로고, 왼쪽 정렬. 뒷면도 같은 틀의 영문
    const p = new Page(en ? '뒷면' : '앞면'), X = 4.85, big = d.qr === '연락처 저장', kb = en ? 'p6' : 'kb', k = en ? 'p4' : 'km'; p.logo(en ? 'hen' : 'hko', 0, 0, big ? .98 : 1); qr(p, d, co, 76, 4.2, 9.8);
    const w = p.text(en ? d.en : spaced(d.name), X, 26.7, 14, { k: kb, max: 60, f: en ? 'en' : 'name' }); if (d.deg) p.text(d.deg, X + w + 1.8, 26.7, 7, { k: en ? 'p4' : 'kl' });
    p.text(en ? d.roleEn : d.role, X, 31, 8, { k, max: 80, f: en ? 'roleEn' : 'role' }); if (!en) p.text(d.role2, X, 34.8, 8, { k, max: 80, f: 'role2' });
    mte(p, items(d, co, en ? intl : phone), en ? 39.4 : 42, 8, X, 85.8, kb, k, 'k100');
    if (en) en2(p, co, X, 43.4, 3, 7.2, 81, 'p4', 'k100'); else p.text(co.addr, X, 46.1, 7.5, { k: 'km', max: 81, f: 'co.addr' });
    return p;
  }
  const FZ = 81.2 / 82.24, FX = 4.9 - 3.61 * FZ, FY = 4 - 3.41 * FZ;
  function f(d, co) { // 이름 오른쪽, 직함이 그 왼쪽
    const p = new Page('앞면'), X = 4.9, E = 86.1; p.logo('front', FX, FY, FZ); p.rect(X, 14.47, E - X, .106, 'k100'); p.text(co.web, 85.9, 13.4, 6.8, { k: 'kl', c: 'k80', al: 'r', max: 45, f: 'co.web' }); qr(p, d, co, X, 18, 12);
    const dw = d.deg ? p.text(d.deg, E - .1, 29.6, 7, { k: 'kl', al: 'r' }) + 1.2 : 0, w = p.text(spaced(d.name), E - .1 - dw, 29.6, 14, { k: 'kb', al: 'r', max: 42, f: 'name' }), x = E - dw - w - 3, m = x - X - (d.qr === '없음' ? 0 : 19);
    if (d.role2) { p.text(d.role, x, 27.7, 6.6, { k: 'kl', al: 'r', max: m, f: 'role' }); p.text(d.role2, x, 30.5, 6.6, { k: 'kl', al: 'r', max: m, f: 'role2' }); } else p.text(d.role, x, 29.2, 7.6, { k: 'km', al: 'r', max: m, f: 'role' });
    mte(p, items(d, co), 41.8, 7.5, X, 86, 'kb', 'km', 'k100'); p.text(co.addr, X, 45.8, 7.3, { k: 'km', max: E - X, f: 'co.addr' }); return p;
  }
  function fBack(d, co) {
    const p = new Page('뒷면'), X = 4.9, E = 86.1; p.fill('pur'); p.logo('back', FX, FY, FZ); p.rect(X, 14.8, E - X, .69, 'bar'); p.text(co.web, 85.9, 13.4, 6.8, { k: 'kl', c: 'lav', al: 'r', max: 45, f: 'co.web' });
    const dw = d.deg ? p.text(d.deg, E - .1, 28, 7, { k: 'p4', c: 'white', al: 'r' }) + 1.2 : 0; p.text(d.en, E - .1 - dw, 28, 14, { k: 'p6', c: 'white', al: 'r', max: 66, f: 'en' }); p.text(d.roleEn, E - .1, 32.2, 7.8, { k: 'p4', c: 'white', al: 'r', max: 80, f: 'roleEn' });
    mte(p, items(d, co, intl), 39.2, 7.2, X, 86, 'p6', 'p5', 'white'); en2(p, co, X, 43.3, 2.9, 6.8, E - X, 'p4', 'white'); return p;
  }
  function abd(d, co) {
    const p = new Page('앞면'), S = d.style, D = S === 'd', q = d.qr === '없음', mx = q ? 70 : 60, qx = q ? 0 : 20, E = D ? 84.85 : R - .15;
    p.logo('front', 0, D ? -1.25 : 0); p.rect(L, D ? 12.8 : 14.03, FULL, D ? .35 : .106, D ? 'k10' : 'k100');
    p.text(co.web, D ? E : 85.72, D ? 11.68 : 12.95, D ? 6.6 : 6.9, { k: 'kl', c: D ? 'k70' : 'k80', al: 'r', max: 45, f: 'co.web' }); qr(p, d, co, L, 18.5, 12);
    const nm = spaced(d.name);
    if (S === 'b') { const dw = degR(p, d, R - .2, 34.2, 7), w = p.text(nm, R - .2 - dw, 34.2, 14, { k: 'kb', al: 'r', max: 45, f: 'name' }), x = R - 3.3 - dw - w; p.text(d.role, x, 33.55, 7, { al: 'r', max: x - L - qx, f: 'role' }); if (d.role2) p.text(d.role2, x, 30.2, 7, { k: 'kl', c: 'k90', al: 'r', max: x - L - qx, f: 'role2' }); }
    else { const c = D ? 'k70' : 'k90', z = D ? 7 : 7.65, dw = degR(p, d, E, D ? 25.87 : 23.65, 7, c); p.text(nm, E - dw, D ? 25.87 : 23.65, D ? 15.2 : 15.6, { k: D ? 'km' : 'kb', al: 'r', max: mx - dw, f: 'name' }); p.text(d.role, E, D ? 31.34 : 28.85, z, { k: 'kl', c, al: 'r', max: mx, f: 'role' }); p.text(d.role2, E, D ? 34.6 : 32.7, z, { k: 'kl', c, al: 'r', max: mx, f: 'role2' }); }
    const [y, y2, z, z2, c, c2, x0, x1] = S === 'a' ? [41.85, 46, 8, 7.45, 'k90', 'k90', 3.27, 86] : D ? [41.42, 44.62, 6.9, 7.05, 'k80', 'k100', 6.2, E] : [44.14, 47.35, 7.4, 7.4, 'k80', 'k100', 4.2, 85.4];
    slashes(p, d, co, y, z, 'km', c, x0, x1); p.text(co.addr, x0, y2, z2, { c: c2, max: x1 - x0, f: 'co.addr' }); return p;
  }
  function abdBack(d, co) {
    const p = new Page('뒷면'), E = R - .2; p.fill('pur'); p.logo('back'); p.rect(L, 14.47, FULL, .706, 'bar'); p.text(co.web, 85.72, 12.95, 6.9, { k: 'kl', c: 'lav', al: 'r', max: 45, f: 'co.web' });
    const dw = d.deg ? width(d.deg, 5, 'p6') + 1.2 : 0, nw = Math.min(62 - dw, width(d.en || '', 13, 'kb')), x = E - Math.max(nw + dw, Math.min(62, width(d.roleEn || '', 6.7, 'p4'))); // 이름과 직함의 왼쪽 끝을 맞춘다
    p.text(d.en, x, 25.8, 13, { k: 'kb', c: 'white', max: 62 - dw, f: 'en' }); if (d.deg) p.text(d.deg, E, 26.07, 5, { k: 'p6', c: 'white', al: 'r' }); p.text(d.roleEn, x, 29.69, 6.7, { k: 'p4', c: 'white', max: 62, f: 'roleEn' });
    slashes(p, d, co, 40.25, 6.87, 'p6', 'white', 3.2, 85.7); en2(p, co, 3.2, 44.66, 2.6, 6.1, 82.6, 'p5', 'white'); return p;
  }

  // ── 새 디자인. 큰 심볼을 화면 밖으로 잘라 쓴다. tone = 바탕색
  const TONE = { '보라': { bg: 'pur', t: 'white', arc: 'or', tail: 'bar', logo: null, hi: 'or' }, '주황': { bg: 'or', t: 'pur', arc: 'pur', tail: 'or2', logo: 'pur', hi: 'pur' } };
  const enText = (p, d, T, x, y, z, max) => { const w = p.text(d.en, x, y, z, { k: 'p6', c: T.t, max, f: 'en' }); if (d.deg) p.text(d.deg, x + w + 1.4, y, z * .5, { k: 'p4', c: T.t }); };
  function g(d, co) { // 이름 크게
    const p = new Page('앞면'); p.symbol(50, 3, 52, 'pale', 'pale2'); p.logo('hko', 1.9, 2, .62); qr(p, d, co, 75, 5, 10);
    const nw = p.text(spaced(d.name).replace(/ {2}/g, ' '), 4.6, 30, 27, { k: 'kb', c: 'pur', max: (d.qr === '연락처 저장' ? 62 : 80) - (d.deg ? 11 : 0), f: 'name' }); if (d.deg) p.text(d.deg, 6.6 + nw, 30, 10, { k: 'kl', c: 'pur' }); p.text([d.role, d.role2].filter(Boolean).join('  ·  '), 5, 36, 8, { max: 80, f: 'role' });
    mte(p, items(d, co), 42.4, 7.2, 5, 85, 'kb', 'km', 'k100'); p.text(co.addr, 5, 46, 6.6, { k: 'kl', c: 'k90', max: 80, f: 'co.addr' }); return p;
  }
  function gBack(d, co) {
    const p = new Page('뒷면'), T = TONE[d.tone]; p.fill(T.bg); p.symbol(35, -11, 60, T.arc, T.tail); p.logo('back', 1.1, .8, 1, T.logo);
    enText(p, d, T, 4.8, 29.5, 17, 60); p.text(d.roleEn, 5, 34, 7.6, { k: 'p4', c: T.t, max: 78, f: 'roleEn' });
    mte(p, items(d, co, intl), 40.2, 6.8, 5, 85, 'p6', 'p5', T.t); en2(p, co, 5, 43.7, 2.7, 6.1, 80, 'p4', T.t); return p;
  }
  function h(d, co) { // 세로
    const p = new Page('앞면', 50, 90); p.logo('front', 1.3, 2.6, 1); qr(p, d, co, 35.5, 6, 9.5); if (d.qr === '연락처 저장') p.it.pop();
    p.rect(5, 38, 8, .9, 'or'); const nw = p.text(spaced(d.name), 4.8, 47.5, 20, { k: 'kb', max: d.deg ? 31 : 40, f: 'name' }); if (d.deg) p.text(d.deg, 6.3 + nw, 47.5, 8, { k: 'kl' }); p.text(d.role, 5, 53.2, 8, { max: 40, f: 'role' }); p.text(d.role2, 5, 57, 8, { max: 40, f: 'role2' });
    if (d.qr === '연락처 저장') p.qr(vcard(d, co), 28, 19, 17, 'pur');
    const y = block(p, [['co.addr', co.addr]], 5, 84.6, 6.5, 3.2, 40, 'kl', 'k90'); clash(p, stack(p, items(d, co), 5, y - 4.6, 7.4, 3.8, 40, 'kb', 'km', 'k100', 'pur'), 60); return p;
  }
  function hBack(d, co) {
    const p = new Page('뒷면', 50, 90), T = TONE[d.tone]; p.fill(T.bg); p.symbol(11, 18.5, 35, T.arc, T.tail); p.logo('back', 1.3, 1.6, 1, T.logo);
    enText(p, d, T, 4.8, 57, 13, d.deg ? 33 : 40); p.text(d.roleEn, 5, 61.2, 7, { k: 'p4', c: T.t, max: 40, f: 'roleEn' });
    const y = block(p, enAddr(co), 5, 85, 5.6, 2.6, 40, 'p4', T.t); clash(p, stack(p, items(d, co, intl), 5, y - 3.6, 6.4, 3.1, 40, 'p6', 'p5', T.t, T.hi), 64); return p;
  }
  function i(d, co, en) { // 색 면으로 나누기. 뒷면은 좌우를 뒤집은 영문
    const p = new Page(en ? '뒷면' : '앞면'), T = TONE[d.tone], W = 31, X = en ? 5 : W + 5, m = 90 - W - 10, kb = en ? 'p6' : 'kb', k = en ? 'p4' : 'km';
    p.rect(en ? 90 - W : -5, -5, W + 5, 60, T.bg); p.symbol(en ? 63 : -12, 6, 38, T.arc, d.tone === '보라' ? 'white' : 'or2', en ? [90 - W, 90] : [0, W]);
    const z = d.qr === '연락처 저장' ? 17 : 9, lz = z === 17 ? .5 : .55; p.logo(en ? 'hen' : 'hko', X - 5 * lz, 2.6, lz); if (!en && d.qr !== '없음') { if (z === 9) p.qr(QR_URL, 76, 5, z, 'pur'); else p.qr(vcard(d, co), 68, 4.6, z, 'pur'); }
    const w = p.text(en ? d.en : spaced(d.name), X - .2, en ? 18.6 : 22, 16, { k: kb, max: m - (d.deg ? 8 : 0), f: en ? 'en' : 'name' }); if (d.deg) p.text(d.deg, X + w + 1, en ? 18.6 : 22, 7, { k: en ? 'p4' : 'kl' });
    p.text(en ? d.roleEn : [d.role, d.role2].filter(Boolean).join('  ·  '), X, en ? 22.8 : 26.6, 7.6, { k, max: m, f: en ? 'roleEn' : 'role' });
    const y = block(p, en ? enAddr(co) : [['co.addr', co.addr]], X, 45.6, en ? 5.8 : 6.3, 2.6, m, en ? 'p4' : 'kl', 'k90'), top = stack(p, items(d, co, en ? intl : phone), X, y - 3.7, 7, 3.3, m, kb, k, 'k100', 'pur'); clash(p, top, en ? 26 : 29.6); return p;
  }
  function j(d, co) { // 세로 컬러
    const p = new Page('앞면', 50, 90), T = TONE[d.tone]; p.fill(T.bg); p.symbol(-13, 8, 50, T.arc, d.tone === '보라' ? 'white' : 'or2');
    const dw = degR(p, d, 45, 66, 8, T.t); p.text(spaced(d.name), 45.2 - dw, 66, 21, { k: 'kb', c: T.t, al: 'r', max: 40 - dw, f: 'name' }); p.text(d.role, 45, 71.6, 8, { c: T.t, al: 'r', max: 40, f: 'role' }); p.text(d.role2, 45, 75.4, 8, { c: T.t, al: 'r', max: 40, f: 'role2' });
    p.text(phone(d.mobile), 45, 81, 7.6, { k: 'kb', c: T.t, al: 'r', f: 'mobile' }); p.text(mail(d.email), 45, 84.8, 7.6, { c: T.t, al: 'r', max: 40, f: 'email' }); return p;
  }
  function jBack(d, co) { // 뒷면은 흰 바탕에 국·영문 정보
    const p = new Page('뒷면', 50, 90); p.logo('front', 1.3, 2.6, 1); qr(p, d, co, 35.5, 6, 9.5); if (d.qr === '연락처 저장') { p.it.pop(); p.qr(vcard(d, co), 5, 20, 17, 'pur'); }
    p.rect(5, 44, 8, .9, 'or'); const w = p.text(d.en, 4.8, 51.4, 13, { k: 'p6', max: d.deg ? 33 : 40, f: 'en' }); if (d.deg) p.text(d.deg, 6 + w, 51.4, 6.5, { k: 'p4' }); p.text(d.roleEn, 5, 55.6, 7, { k: 'p4', max: 40, f: 'roleEn' });
    let y = block(p, enAddr(co), 5, 85, 5.6, 2.6, 40, 'p4', 'k90'); y = block(p, [['co.addr', co.addr]], 5, y - 3.4, 6, 2.9, 40, 'kl', 'k90'); clash(p, stack(p, items(d, co), 5, y - 3.9, 6.8, 3.3, 40, 'p6', 'p5', 'k100', 'pur'), 58.4); return p;
  }

  const ENG_BACK = { e: (d, co) => e(d, co, true), f: fBack, a: abdBack, b: abdBack, d: abdBack, g: gBack, h: hBack, i: (d, co) => i(d, co, true), j: jBack }, FRONT = { e, f, a: abd, b: abd, d: abd, g, h, i, j };
  const front = (d, co) => FRONT[d.style](d, co);
  function plain(d) { const F = 'hj'.includes(d.style), p = new Page('뒷면', F ? 50 : 90, F ? 90 : 50); return p.fill('ghij'.includes(d.style) ? TONE[d.tone].bg : 'pur'); }
  const draw = (d, co) => d.back === '없음' ? [front(d, co)] : [front(d, co), d.back === '단색' ? plain(d) : ENG_BACK[d.style](d, co)];
  const old = { qr: '없음', telOn: '넣기' }, neu = { qr: '없음', telOn: '넣기' };
  return { DEF, CO, PLACES, draw, front, phone, mail,
    // [값, 이름, 설명, 고를 때 함께 맞추는 값]
    GROUPS: [['지금 쓰는 명함', [['e', '왼쪽 정렬 · QR', '뒷면 흰색', { qr: '홈페이지', telOn: '빼기' }], ['f', '이름 오른쪽', '뒷면 보라', old], ['b', '10월 인쇄본', '뒷면 보라', old], ['a', '이름 아래 직함', '뒷면 보라', old], ['d', '가벼운 글자', '8월 시안', old]]],
      ['새 디자인', [['g', '이름 크게', '심볼 배경', neu], ['i', '색 면 나누기', '심볼 크게', neu], ['h', '세로 흰색', '50 × 90', neu], ['j', '세로 컬러', '50 × 90', neu]]]],
    FIELDS: [['앞면', [['name', '이름'], ['role', '소속 / 직급', '예: 사무국 / 사무국장'], ['role2', '겸직·추가 소속', '없으면 비워 두세요'], ['mobile', '휴대폰'], ['tel', '사무실 직통', '비우면 근무지 전화가 들어갑니다'], ['email', '이메일', '예: name@adf.re.kr']]],
      ['영문 뒷면', [['en', '영문 이름'], ['roleEn', '영문 소속 / 직급']]]],
    COF: [['tel', '근무지 전화'], ['web', '홈페이지'], ['addr', '주소'], ['en1', '영문 주소 1줄'], ['en2', '영문 주소 2줄']] };
})();
