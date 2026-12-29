// 배치 검사: 스타일·뒷면·QR·전화·학위·겸직·근무지를 모두 섞어 경고, 글자 겹침, 안전선 이탈을 찾는다
// 실행: node tools/check.cjs   문제가 있으면 목록을 찍고 1로 끝난다
require('./load.cjs').then(() => {
  const C = CARDS, P = Object.entries(C.PLACES), bad = {}; let n = 0;
  const hit = (a, b) => a[1] < b[1] + b[3] - .7 && b[1] < a[1] + a[3] - .7 && a[2] < b[2] + b[4] - .9 && b[2] < a[2] + a[4] - .9;
  const styles = C.GROUPS.flatMap(g => g[1].map(s => s[0]));
  for (const style of styles) for (const back of ['영문', '단색', '없음']) for (const qr of ['없음', '홈페이지', '연락처 저장']) for (const telOn of ['넣기', '빼기']) for (const deg of ['', 'Ph.D.']) for (const role2 of ['', '조선대학교 디자인공학과 초빙교수']) for (const [place, co] of P) {
    if (back !== '영문' && (deg || role2)) continue; n++;
    for (const p of C.draw({ ...C.DEF, style, back, qr, telOn, deg, role2, name: '남궁민수', en: 'Namkoong Min Soo' }, { ...C.CO, ...co })) {
      const e = [...p.warn], H = p.hot.filter(h => h[0] !== 'role2' || role2);
      H.forEach((h, i) => {
        if (h[1] < 1.8 || h[1] + h[3] > p.W - 1.8 || h[2] < 1.8 || h[2] + h[4] > p.H - .9) e.push('안전선 이탈: ' + h[0]);
        H.slice(i + 1).forEach(g => { if (hit(h, g)) e.push('글자 겹침: ' + h[0] + ' + ' + g[0]); });
        if (p.qrBox && hit(h, ['', ...p.qrBox])) e.push('QR 겹침: ' + h[0]);
      });
      for (const m of new Set(e)) (bad[`${style} ${p.name} ${m}`] ??= []).push(`${qr}/${telOn}/${place}`);
    }
  }
  console.log(`조합 ${n}개 검사`); for (const k in bad) console.log(' -', k, `(${bad[k].length}건, 예: ${bad[k][0]})`);
  if (Object.keys(bad).length) process.exitCode = 1; else console.log('문제 없음');
});
