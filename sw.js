// 관리 앱 설치용 서비스워커 (v8). 저장(캐시) 없이 항상 최신 파일을 받아요.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).then(() => self.clients.claim())
));
