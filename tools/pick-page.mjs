// 상품별 공유 주소 pickdeal.cloud/p/<번호>/ 페이지 (카톡, 스레드 미리보기용 + 본 페이지로 이동)
// node tools/pick-page.mjs  → picks.json 전체로 p/*/index.html 다시 만들기
import fs from 'node:fs';
import path from 'node:path';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => Number(n).toLocaleString('ko-KR') + '원';

export function pickPageHtml(x) {
  const title = `${x.no}번 ${x.name}${x.price ? ` 약 ${won(x.price)}` : ''} | 서운아빠 PICK`;
  const desc = `${x.line || '서운아빠가 고른 로켓배송 상품'}. 가격은 바뀔 수 있어요. (쿠팡 파트너스 활동으로 수수료를 받을 수 있어요)`;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://pickdeal.cloud/p/${x.no}/">
<meta property="og:type" content="product">
<meta property="og:url" content="https://pickdeal.cloud/p/${x.no}/">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${x.image ? `<meta property="og:image" content="${esc(x.image)}">` : '<meta property="og:image" content="https://pickdeal.cloud/icon-512.png">'}
<script>location.replace('/#${x.no}');</script>
<meta http-equiv="refresh" content="0; url=/#${x.no}">
</head><body style="font-family:sans-serif;text-align:center;padding:40px"><a href="/#${x.no}">${esc(x.no)}번 상품 보러 가기</a></body></html>
`;
}

if (process.argv[1] && process.argv[1].endsWith('pick-page.mjs')) {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const picks = JSON.parse(fs.readFileSync(path.join(root, 'picks.json'), 'utf8')).items || [];
  for (const x of picks) {
    const dir = path.join(root, 'p', String(x.no));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), pickPageHtml(x));
  }
  console.log(picks.length, '개 페이지');
}
