// Retire the old demo worker without touching the trial or any user data.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const scope = new URL(self.registration.scope);
    if (scope.pathname !== '/comitomo-demo/') return;
    await self.clients.claim();
    const prefix = 'comitomo:' + scope.pathname + ':shell-v';
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix)) await caches.delete(key);
    }
  })());
});

// A returning visitor may still have the old HTML in the HTTP cache.
// Redirect navigations without loading it or interrupting an open form.
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin ||
      !['/comitomo-demo/', '/comitomo-demo/index.html'].includes(url.pathname)) return;
  const query = url.searchParams;
  const target = new URL('/comitomo-try/', location.origin);
  target.searchParams.set('event', query.get('event') === 'C108' ? 'C108' : 'C109');
  const language = query.get('lang');
  target.searchParams.set('lang', ['ja', 'en', 'zh', 'zh-TW', 'ko'].includes(language) ? language : 'ja');
  const mode = query.get('import');
  if (target.searchParams.get('event') === 'C109' && ['post', 'menu'].includes(mode)) {
    target.searchParams.set('import', mode);
  }
  event.respondWith(Response.redirect(target.href, 302));
});
