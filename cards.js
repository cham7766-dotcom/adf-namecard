// 재단 명함 4종. 좌표·크기·색은 2026년 8~10월에 만든 명함 원본 파일에서 잰 값이다.
window.CARDS = (() => {
  const { Page, width } = ENG, L = 3.61, R = 85.85, FULL = R - L;
  const PLACES = {
    '조선대 연구실': { addr: '61452 전남광주통합특별시 동구 조선대4길 2 바이오메디컬융합연구관 4313호', en1: 'Room 4313, Biomedical Convergence Research Building, 2, Chosun-dae 4-gil,', en2: 'Dong-gu, Gwangju Special City, 61452, Rep. of Korea', tel: '062-973-0109' },
    '재단 본부': { addr: '광주광역시 북구 추암로 249', en1: '249, Chuam-ro, Buk-gu,', en2: 'Gwangju, Republic of Korea', tel: '062-973-0101' },
    '치매예방센터': { addr: '광주광역시 남구 덕남길 37', en1: '37, Deongnam-gil, Nam-gu,', en2: 'Gwangju, Republic of Korea', tel: '062-675-7790' },
  };
  const DEF = { style: 'a', back: '영문', name: '홍길동', role: '사무국 / 담당', role2: '', mobile: '010-0000-0000', tel: '', email: 'hong', en: 'Hong Gil Dong', deg: '', roleEn: 'Secretariat / Staff', qr: '없음' };
  const CO = { ...PLACES['조선대 연구실'], web: 'a-neurobank.org', dom: 'a-neurobank.org' };
  const phone = s => { // 어떻게 적어도 재단 표기(010. 0000. 0000)로 맞춘다
    s = String(s || '').trim(); const d = s.replace(/\D/g, ''); if (!d || s.startsWith('+')) return s;
    const m = d.match(/^(02|0\d{2})(\d{3,4})(\d{4})$/) || d.match(/^(1\d{3})(\d{4})$/); return m ? m.slice(1).join('. ') : s;
  };
  const mail = (s, co) => { s = String(s || '').trim(); return !s || s.includes('@') ? s : s + '@' + co.dom; };
  const spaced = s => { s = String(s || '').trim(); return /^[가-힣]{2,4}$/.test(s) ? [...s].join(s.length === 4 ? ' ' : '  ') : s; };
  // 휴대폰 / 사무실 / 이메일을 양 끝에 맞추고 빗금은 사이 가운데에 둔다
  function contacts(p, d, co, y, pt, k, c, x0 = L, x1 = R) {
    const A = [['mobile', phone(d.mobile)], [d.tel ? 'tel' : 'co.tel', phone(d.tel || co.tel)], ['email', mail(d.email, co)]].filter(a => a[1]); if (!A.length) return;
    const W = x1 - x0, sl = width('/', pt, k), min = sl + 1.6; let ws = A.map(a => width(a[1], pt, k)), sum = ws.reduce((a, b) => a + b, 0);
    const room = W - min * (A.length - 1); if (sum > room) { const r = Math.max(.7, room / sum); pt *= r; ws = ws.map(w => w * r); sum *= r; if (sum > room + .05) p.warn.push('연락처 줄이 너무 깁니다. 이메일을 줄여 주세요.'); }
    const gap = A.length > 1 ? Math.min((W - sum) / (A.length - 1), 14) : 0; let x = x0;
    A.forEach(([f, s], i) => { p.text(s, x, y, pt, { k, c, f }); x += ws[i]; if (i < A.length - 1) { p.text('/', x + (gap - sl) / 2, y, pt, { k, c }); x += gap; } });
  }
  const vcard = (d, co) => ['BEGIN:VCARD', 'VERSION:3.0', `N:;${d.name};;;`, `FN:${d.name}`, 'ORG:아시안치매재단', `TITLE:${d.role}`, d.mobile && `TEL;TYPE=CELL:${d.mobile}`, `TEL;TYPE=WORK:${d.tel || co.tel}`, d.email && `EMAIL:${mail(d.email, co)}`, 'END:VCARD'].filter(Boolean).join('\n');
  function front(d, co) {
    const p = new Page('앞면'), S = d.style, mx = d.qr === '없음' ? 70 : 60, qx = d.qr === '없음' ? 0 : 20, r = (s, y, pt, o) => p.text(s, R - .15, y, pt, { al: 'r', max: mx, ...o });
    p.logo('front', 0, S === 'd' ? -1.25 : 0);
    p.rect(L, S === 'd' ? 12.8 : 14.03, FULL, S === 'd' ? .35 : .106, S === 'd' ? 'k8' : 'k100');
    p.text(co.web, S === 'd' ? 84.85 : 85.72, S === 'd' ? 11.68 : 12.95, S === 'd' ? 6.6 : 6.9, { k: 'kl', c: S === 'd' ? 'k70' : 'k80', al: 'r', max: 45, f: 'co.web' });
    const nm = spaced(d.name);
    if (S === 'b') { // 직함이 이름 왼쪽
      const w = p.text(nm, R - .2, 34.2, 14, { k: 'kb', al: 'r', max: 45, f: 'name' }), x = R - .2 - w - 3.1;
      p.text(d.role, x, 33.55, 7, { k: 'km', al: 'r', max: x - L - qx, f: 'role' });
      if (d.role2) p.text(d.role2, x, 30.2, 7, { k: 'kl', c: 'k90', al: 'r', max: x - L - qx, f: 'role2' });
    } else if (S === 'd') { // 가벼운 글자
      p.text(nm, 84.85, 25.87, 15.2, { k: 'km', al: 'r', max: mx, f: 'name' });
      p.text(d.role, 84.85, 31.34, 7, { k: 'kl', c: 'k70', al: 'r', max: mx, f: 'role' });
      p.text(d.role2, 84.85, 34.6, 7, { k: 'kl', c: 'k70', al: 'r', max: mx, f: 'role2' });
    } else { // a·c: 이름 아래 직함
      r(nm, 23.65, 15.6, { k: 'kb', f: 'name' }); r(d.role, 28.85, 7.65, { k: 'kl', c: 'k90', f: 'role' }); r(d.role2, 32.7, 7.65, { k: 'kl', c: 'k90', f: 'role2' });
    }
    if (S === 'a') { contacts(p, d, co, 41.85, 8, 'km', 'k90', 3.27, 86); p.text(co.addr, 3.27, 46, 7.45, { k: 'km', c: 'k90', max: 82.75, f: 'co.addr' }); }
    else if (S === 'd') { contacts(p, d, co, 41.42, 6.9, 'km', 'k80', 6.2, 84.85); p.text(co.addr, 6.2, 44.62, 7.05, { k: 'km', max: 78.65, f: 'co.addr' }); }
    else { contacts(p, d, co, 44.14, 7.4, 'km', 'k80', 4.2, 85.4); p.text(co.addr, 4.2, 47.35, 7.4, { k: 'km', max: 81.2, f: 'co.addr' }); }
    if (d.qr !== '없음') p.qr(d.qr === '홈페이지' ? 'https://' + co.web : vcard(d, co), L, 18.5, d.qr === '홈페이지' ? 12 : 17);
    return p;
  }
  function back(d, co) {
    const p = new Page('뒷면'); p.fill('pur'); if (d.back === '보라 단색') return p;
    p.logo('back'); p.rect(L, 14.47, FULL, .706, 'bar'); p.text(co.web, 85.72, 12.95, 6.9, { k: 'kl', c: 'lav', al: 'r', max: 45, f: 'co.web' });
    const dw = d.deg ? width(d.deg, 5, 'p6') + 1.2 : 0, nw = Math.min(62 - dw, width(d.en || '', 13, 'kb')), rw = Math.min(62, width(d.roleEn || '', 6.7, 'p4'));
    const x = R - .2 - Math.max(nw + dw, rw); // 이름과 직함의 왼쪽 끝을 맞추고, 긴 쪽이 오른쪽 끝에 닿는다
    p.text(d.en, x, 25.8, 13, { k: 'kb', c: 'white', max: 62 - dw, f: 'en' }); if (d.deg) p.text(d.deg, R - .2, 26.07, 5, { k: 'p6', c: 'white', al: 'r', f: 'deg' });
    p.text(d.roleEn, x, 29.69, 6.7, { k: 'p4', c: 'white', max: 62, f: 'roleEn' });
    contacts(p, d, co, 40.25, 6.87, 'p6', 'white', 3.2, 85.7);
    p.text(co.en1, 3.2, 44.66, 6.1, { k: 'p5', c: 'white', max: 82.6, f: 'co.en1' }); p.text(co.en2, 3.2, 47.26, 6.1, { k: 'p5', c: 'white', max: 82.6, f: 'co.en2' });
    return p;
  }
  const draw = (d, co) => d.back === '없음' ? [front(d, co)] : [front(d, co), back(d, co)];
  return { DEF, CO, PLACES, draw, front, phone, mail,
    STYLES: [['a', '이름 위 · 기본', '10월 최신'], ['b', '직함이 이름 옆', '10월 인쇄본'], ['c', '이름 위 · 연락처 아래', '8월 양면'], ['d', '가벼운 글자', '8월 첫 시안']],
    FIELDS: [['앞면', [['name', '이름'], ['role', '소속 / 직급', '예: 사무국 / 사무국장'], ['role2', '겸직·추가 소속', '없으면 비워 두세요'], ['mobile', '휴대폰'], ['tel', '사무실 직통', '비우면 재단 전화가 들어갑니다'], ['email', '이메일 아이디', '아이디만 적으면 주소가 완성됩니다']]],
      ['영문 뒷면', [['en', '영문 이름'], ['deg', '학위', '예: Ph.D.'], ['roleEn', '영문 소속 / 직급']]]],
    COF: [['tel', '재단 전화'], ['web', '홈페이지'], ['dom', '이메일 도메인'], ['addr', '주소'], ['en1', '영문 주소 1줄'], ['en2', '영문 주소 2줄']] };
})();
