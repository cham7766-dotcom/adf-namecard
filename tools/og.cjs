// 카톡 미리보기 이미지(og.png, 1200×630)를 다시 만든다. 실행: node tools/og.cjs   (크롬 또는 엣지 필요)
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), { pathToFileURL } = require('url');
require('./load.cjs').then(() => {
  const C = CARDS, d = C.DEF;
  const inner = (p, id) => `<clipPath id="${id}"><rect width="${p.W}" height="${p.H}"/></clipPath><g clip-path="url(#${id})"><rect width="${p.W}" height="${p.H}" fill="#fff"/>${p.it.map(i => `<path d="${i.p.map(c => c[0] + c.slice(1).map(v => v.toFixed(3)).join(' ')).join('')}" fill="${ENG.COL[i.c][0]}"${i.eo ? ' fill-rule="evenodd"' : ''}/>`).join('')}</g>`;
  const put = (p, id, x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x=".9" y="1.3" width="${p.W}" height="${p.H}" fill="#1D0A33" opacity=".35"/>${inner(p, id)}</g>`;
  const bg = new ENG.Page('바탕', 240, 126); bg.rect(0, 0, 240, 126, 'pur'); bg.symbol(-40, -40, 175, 'bar', 'bar');
  bg.text('짠주임표', 18, 57, 72, { k: 'kb', c: 'white' }); bg.text('명함', 18, 85, 72, { k: 'kb', c: 'or' }); bg.text('이름만 바꾸면 재단 명함 완성', 18.6, 101, 19, { k: 'km', c: 'white' });
  const white = C.draw({ ...d, style: 'e' }, C.CO)[0], orange = C.draw({ ...d, style: 'g', qr: '없음', telOn: '넣기', tone: '주황' }, C.CO)[1];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 126" width="1200" height="630">${inner(bg, 'b')}${put(orange, 'o', 132, 13, -5, .86)}${put(white, 'w', 128, 64, 4, .98)}</svg>`;
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'og-')), html = path.join(T, 'og.html'), out = path.resolve('og.png');
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>*{margin:0}svg{display:block}</style>${svg}`);
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
  execFileSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${path.join(T, 'p')}`, '--window-size=1200,630', `--screenshot=${out}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60000 });
  console.log('og.png', fs.statSync(out).size, 'bytes');
});
