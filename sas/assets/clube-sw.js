self.addEventListener('push', event => {
  let payload;
  try { payload = event.data?.json(); } catch { /* mensagem do provedor indisponível */ }
  event.waitUntil(self.registration.showNotification(payload?.title || 'SAS · Clube do Apoiador', {
    body: payload?.body || 'Confira as novidades das bandas.',
    tag: payload?.tag || 'sas-show',
    icon: '/src/assets/images/clube-192.png',
    data: { path: '/#ao-vivo' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL('/#ao-vivo', self.location.origin).href;
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const tab = tabs.find(client => new URL(client.url).origin === self.location.origin);
    if (tab) {
      await tab.focus();
      return tab.navigate(target);
    }
    return self.clients.openWindow(target);
  })());
});
