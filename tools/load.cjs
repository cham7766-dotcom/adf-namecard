// 브라우저용 스크립트를 node에서 그대로 읽는다
const fs = require('fs'), vm = require('vm'), path = require('path');
process.chdir(path.join(__dirname, '..'));
globalThis.window = globalThis; globalThis.self = globalThis;
globalThis.fetch = async u => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(u); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } });
for (const f of ['vendor/pdf-lib.min.js', 'vendor/fontkit.umd.min.js', 'vendor/qrcode.js', 'logo.js', 'engine.js', 'cards.js']) vm.runInThisContext(fs.readFileSync(f, 'utf8'), f);
module.exports = ENG.init();
