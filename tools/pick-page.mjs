// 상품별 공유 주소 pickdeal.cloud/p/<번호>/ 페이지 (카톡, 스레드 미리보기용 + 본 페이지로 이동)
// node tools/pick-page.mjs  → picks.json 전체로 p/*/index.html 다시 만들기
import fs from 'node:fs';
import path from 'node:path';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => Number(n).toLocaleString('ko-KR') + '원';

export function pickPageHtml(x) {
  const title = `${x.name}${x.price ? ` 가격 약 ${won(x.price)}` : ''} | 서운아빠 PICK ${x.no}번`; // 검색어(상품명)를 제목 맨 앞에
  const desc = `${x.line || '서운아빠가 고른 로켓배송 상품'}. 가격은 바뀔 수 있어요. (쿠팡 파트너스 활동으로 수수료를 받을 수 있어요)`;
  const img = x.image || 'https://pickdeal.cloud/icon-512.png';
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://pickdeal.cloud/p/${x.no}/">
<meta property="og:type" content="product">
<meta property="og:url" content="https://pickdeal.cloud/p/${x.no}/">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<style>body{margin:0;font-family:-apple-system,"Noto Sans KR",sans-serif;background:#F4F1EA;color:#1B2A4A}main{max-width:480px;margin:0 auto;padding:20px 16px 40px}
.top{display:flex;align-items:center;gap:8px;font-weight:900;text-decoration:none;color:#1B2A4A;font-size:15px}.top b{background:#FFC93C;border-radius:10px;padding:4px 8px}
.card{background:#fff;border-radius:22px;padding:18px;margin-top:14px;text-align:center}.no{display:inline-block;background:#1B2A4A;color:#FFC93C;font-weight:900;border-radius:12px;padding:4px 12px;font-size:18px}
img{width:100%;max-width:340px;aspect-ratio:1;object-fit:contain;margin:10px auto;display:block}h1{font-size:21px;margin:8px 0 4px}.pr{font-size:22px;font-weight:900;margin:6px 0}.pr small{font-size:12px;color:#888;font-weight:600;margin-left:6px}
.ln{color:#555;font-size:14.5px;margin:4px 0 14px}.btn{display:block;border-radius:14px;padding:14px;font-weight:900;text-decoration:none;margin-top:8px}.buy{background:#E8423F;color:#fff}.all{background:#1B2A4A;color:#fff}
.note{font-size:11px;color:#888;margin-top:14px;line-height:1.5}</style>
</head><body><main>
<a class="top" href="/"><b>🚐</b>서·운·아빠 PICK DEAL</a>
<div class="card">
<span class="no">${esc(x.no)}번</span>
<img src="${esc(img)}" alt="${esc(x.name)}" referrerpolicy="no-referrer">
<h1>${esc(x.name)}</h1>
${x.price ? `<div class="pr">약 ${won(x.price)} <small>${esc(String(x.priceDate || x.date || '').slice(5).replace('-', '/'))} 기준</small></div>` : ''}
${x.line ? `<p class="ln">${esc(x.line)}</p>` : ''}
${x.link ? `<a class="btn buy" href="${esc(x.link)}" rel="sponsored noopener" target="_blank">쿠팡에서 보기 →</a>` : ''}
<a class="btn all" href="/#${esc(x.no)}">오늘의 로켓배송 특가 전체 보기</a>
<p class="note">이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 가격은 바뀔 수 있으니 쿠팡에서 확인해주세요.</p>
</div></main></body></html>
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
  fs.writeFileSync(path.join(root, 'rss.xml'), rssXml(picks));
  console.log(picks.length, '개 페이지 + rss.xml');
}

// 네이버 서치어드바이저 RSS 제출용 (최근 상품 50개)
export function rssXml(items) {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  const w = n => Number(n).toLocaleString('ko-KR') + '원';
  const list = [...items].sort((a, b) => (Number(b.no) || 0) - (Number(a.no) || 0)).slice(0, 50);
  const date = d => new Date(`${String(d || '').slice(0, 10) || '2026-12-01'}T09:00:00+09:00`).toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>서운아빠 PICK DEAL - 쿠팡 로켓배송 특가</title>
<link>https://pickdeal.cloud/</link>
<description>아빠가 매일 모으는 쿠팡 로켓배송 특가와 골드박스, 가격 내림 상품</description>
<language>ko</language>
${list.map(x => `<item><title>${e(`${x.name}${x.price ? ` 가격 약 ${w(x.price)}` : ''}`)}</title><link>https://pickdeal.cloud/p/${x.no}/</link><guid>https://pickdeal.cloud/p/${x.no}/</guid><description>${e(x.line || '서운아빠가 고른 로켓배송 상품')}</description><pubDate>${date(x.date)}</pubDate></item>`).join('\n')}
</channel></rss>
`;
}
