// 도면 엔진: 명함 한 면을 도형 목록으로 만들고, 같은 목록을 화면(SVG)과 인쇄 파일(PDF 구조의 AI)로 내보낸다. 단위는 mm.
window.ENG = (() => {
  // [화면색, 인쇄 CMYK] — 2026년 재단 명함 원본(AI)의 색상값
  const COL = {
    pur: ['#4D157B', [.8, 1, 0, .15]], or: ['#F18E00', [0, .55, 1, 0]], white: ['#FFFFFF', [0, 0, 0, 0]],
    k100: ['#231916', [0, 0, 0, 1]], k90: ['#3E3A39', [0, 0, 0, .9]], k80: ['#595757', [0, 0, 0, .8]], k70: ['#727171', [0, 0, 0, .7]],
    k8: ['#EFEFEF', [0, 0, 0, .08]], bar: ['#804698', [.585, .802, 0, 0]], lav: ['#B4B0BD', [.334, .305, .183, 0]],
  };
  const FILES = { kl: 'KoPubWorldDotum-Light.otf', km: 'KoPubWorldDotum-Medium.otf', kb: 'KoPubWorldDotum-Bold.otf', p4: 'Paperlogy-4Regular.ttf', p5: 'Paperlogy-5Medium.ttf', p6: 'Paperlogy-6SemiBold.ttf' };
  const PT = 25.4 / 72, F = {};
  async function init() {
    await Promise.all(Object.entries(FILES).map(async ([k, f]) => {
      const r = await fetch('fonts/' + f); if (!r.ok) throw Error(f + ' ' + r.status);
      const fk = fontkit.create(new Uint8Array(await r.arrayBuffer())); F[k] = { fk, up: fk.unitsPerEm, g: new Map() };
    }));
  }
  function glyph(k, ch) {
    const f = F[k], cp = ch.codePointAt(0); let g = f.g.get(cp);
    if (!g) {
      const has = f.fk.hasGlyphForCodePoint(cp);
      if (!has && k[0] === 'p') g = glyph(k === 'p4' ? 'kl' : 'km', ch); // 영문 서체에 없는 글자는 돋움으로
      else { const q = f.fk.glyphForCodePoint(cp); g = { miss: !has, adv: q.advanceWidth / f.up, cmd: q.path.commands.map(c => [c.command, ...c.args.map(a => a / f.up)]) }; }
      f.g.set(cp, g);
    }
    return g;
  }
  const width = (s, pt, k) => [...s].reduce((a, c) => a + glyph(k, c).adv, 0) * pt * PT;
  function glyphPath(g, x, y, z) {
    const o = [], X = v => x + v * z, Y = v => y - v * z; let cx = 0, cy = 0;
    for (const [c, ...a] of g.cmd) {
      if (c === 'moveTo') { o.push(['M', X(a[0]), Y(a[1])]); [cx, cy] = a; }
      else if (c === 'lineTo') { o.push(['L', X(a[0]), Y(a[1])]); [cx, cy] = a; }
      else if (c === 'quadraticCurveTo') { const [q, r, e, f] = a; o.push(['C', X(cx + (q - cx) * 2 / 3), Y(cy + (r - cy) * 2 / 3), X(e + (q - e) * 2 / 3), Y(f + (r - f) * 2 / 3), X(e), Y(f)]); cx = e; cy = f; }
      else if (c === 'bezierCurveTo') { o.push(['C', X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), X(a[4]), Y(a[5])]); cx = a[4]; cy = a[5]; }
      else o.push(['Z']);
    }
    return o;
  }
  const parse = d => [...d.matchAll(/([MLCZ])([^MLCZ]*)/g)].map(m => [m[1], ...(m[2].match(/-?[\d.]+/g) || []).map(Number)]);
  const LOGO = {}; for (const k in ADF_LOGO) LOGO[k] = ADF_LOGO[k].map(([c, eo, d]) => ({ c, eo, p: parse(d) }));

  class Page {
    constructor(name) { Object.assign(this, { name, W: 90, H: 50, it: [], hot: [], warn: [] }); }
    path(p, c, eo = 0) { this.it.push({ p, c, eo }); return this; }
    rect(x, y, w, h, c) { return this.path([['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']], c); }
    fill(c) { return this.rect(-5, -5, this.W + 10, this.H + 10, c); }
    logo(k, dx = 0, dy = 0) { for (const q of LOGO[k]) this.path(q.p.map(c => [c[0], ...c.slice(1).map((v, i) => v + (i % 2 ? dy : dx))]), q.c, q.eo); return this; }
    // o: k 서체, c 색, al 정렬(l·r), max 최대 폭(mm), f 눌러서 고칠 칸
    text(s, x, y, pt, { k = 'km', c = 'k100', al = 'l', max = 0, min = .7, f } = {}) {
      s = String(s ?? '').replace(/[\r\n\t]+/g, ' ');
      if (!s.trim()) { if (f) this.hot.push([f, al === 'r' ? x - 16 : x, y - pt * PT, 16, pt * PT * 1.3]); return 0; }
      let w = width(s, pt, k);
      if (max && w > max) { const r = Math.max(min, max / w); pt *= r; w *= r; if (w > max + .05) this.warn.push(`‘${s.slice(0, 16)}…’ 글자가 자리보다 깁니다. 줄여 주세요.`); }
      if ([...s].some(ch => glyph(k, ch).miss)) this.warn.push(`‘${s.slice(0, 16)}’에 서체에 없는 글자가 있어 빈칸으로 나옵니다.`);
      const X = al === 'r' ? x - w : x, z = pt * PT; let cx = X; const p = [];
      for (const ch of s) { const g = glyph(k, ch); if (!g.miss) p.push(...glyphPath(g, cx, y, z)); cx += g.adv * z; }
      this.path(p, c); if (f) this.hot.push([f, X, y - z * .95, w, z * 1.25]); return w;
    }
    qr(s, x, y, w, c = 'k100') {
      qrcode.stringToBytes = t => [...new TextEncoder().encode(t)];
      let q; try { q = qrcode(0, 'L'); q.addData(s); q.make(); } catch { this.warn.push('QR에 담을 내용이 너무 깁니다.'); return; }
      const n = q.getModuleCount(), m = w / n, p = [];
      for (let r = 0; r < n; r++) for (let a = 0; a < n; a++) if (q.isDark(r, a)) { let e = a; while (e < n && q.isDark(r, e)) e++; p.push(['M', x + a * m, y + r * m], ['L', x + e * m, y + r * m], ['L', x + e * m, y + (r + 1) * m], ['L', x + a * m, y + (r + 1) * m], ['Z']); a = e; }
      this.path(p, c);
    }
  }
  const n3 = v => { const s = v.toFixed(3).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; };
  const dstr = p => p.map(c => c[0] + c.slice(1).map(n3).join(' ')).join('');
  function svg(pg, { bleed = 0, extra = '', px = 0 } = {}) {
    const w = pg.W + 2 * bleed, h = pg.H + 2 * bleed;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-bleed} ${-bleed} ${w} ${h}"${px ? ` width="${px}" height="${Math.round(px * h / w)}"` : ''}><rect x="${-bleed}" y="${-bleed}" width="${w}" height="${h}" fill="#fff"/>` +
      pg.it.map(i => `<path d="${dstr(i.p)}" fill="${COL[i.c][0]}"${i.eo ? ' fill-rule="evenodd"' : ''}/>`).join('') + extra + '</svg>';
  }
  // ── 인쇄 파일. 성원애드피아 명함 양식 기준: 작업 92×52(재단 90×50 + 도련 1), 왼쪽 앞면·오른쪽 뒷면, 사람마다 한 줄.
  // sheet = [[앞, 뒤], [앞, 뒤], …]. 글자는 모두 윤곽선, 색은 CMYK, 안내선은 넣지 않는다.
  const BL = 1, GX = 6, GY = 2, U = 72 / 25.4;
  function ops(sheet) {
    const w = 90 + 2 * BL, h = 50 + 2 * BL, cols = Math.max(...sheet.map(r => r.length)), W = cols * w + (cols - 1) * GX, H = sheet.length * h + (sheet.length - 1) * GY; let s = '';
    sheet.forEach((row, r) => row.forEach((pg, c) => {
      const ox = BL + c * (w + GX), oy = BL + r * (h + GY), X = v => n3((v + ox) * U), Y = v => n3((H - v - oy) * U);
      s += `q\n${X(-BL)} ${Y(50 + BL)} ${n3(w * U)} ${n3(h * U)} re W n\n`;
      for (const i of pg.it) s += COL[i.c][1].join(' ') + ' k\n' + i.p.map(c => c[0] === 'Z' ? 'h' : c.slice(1).map((v, j) => j % 2 ? Y(v) : X(v)).join(' ') + ' ' + c[0].toLowerCase()).join('\n') + (i.eo ? '\nf*\n' : '\nf\n');
      s += 'Q\n';
    }));
    return { s, W: W * U, H: H * U };
  }
  async function pdf(sheets, title = '') {
    const { PDFDocument, PDFName } = PDFLib, doc = await PDFDocument.create();
    doc.setTitle(title); doc.setCreator('아시안치매재단 명함 만들기'); doc.setProducer('아시안치매재단 명함 만들기');
    for (const sh of sheets) {
      const o = ops(sh), page = doc.addPage([o.W, o.H]);
      if (sh.length === 1 && sh[0].length === 1) page.setTrimBox(BL * U, BL * U, 90 * U, 50 * U);
      page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(o.s)));
    }
    return doc.save({ useObjectStreams: false });
  }
  function eps(sheet) { // PDF 연산자를 같은 이름의 PostScript 명령으로 정의해 그대로 쓴다
    const o = ops(sheet);
    return `%!PS-Adobe-3.0 EPSF-3.0
%%BoundingBox: 0 0 ${Math.ceil(o.W)} ${Math.ceil(o.H)}
%%HiResBoundingBox: 0 0 ${n3(o.W)} ${n3(o.H)}
%%Title: ADF business card 92x52
%%Creator: ADF namecard maker
%%DocumentProcessColors: Cyan Magenta Yellow Black
%%LanguageLevel: 2
%%Pages: 1
%%EndComments
%%BeginProlog
40 dict begin
/q {gsave} bind def /Q {grestore} bind def /m {moveto} bind def /l {lineto} bind def /c {curveto} bind def /h {closepath} bind def
/f {fill} bind def /f* {eofill} bind def /k {setcmykcolor} bind def /W {clip} bind def /n {newpath} bind def
/re {4 2 roll moveto 1 index 0 rlineto 0 exch rlineto neg 0 rlineto closepath} bind def
%%EndProlog
%%Page: 1 1
${o.s}end
showpage
%%Trailer
%%EOF
`;
  }
  return { init, Page, width, svg, pdf, eps, COL };
})();
