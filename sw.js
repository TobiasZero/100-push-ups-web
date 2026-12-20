/* 100 Push-Ups — Service Worker for iOS 16.4+ & Web Push Notifications */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let title = '100 Push-Ups are waiting! 🔥';
  let body = 'Time for your daily push-ups! Keep your streak alive 💪';
  let tag = 'pushups100-reminder';

  if (event.data) {
    try {
      const data = event.data.json();
      if (data && typeof data.title === 'string' && data.title.trim()) title = data.title;
      if (data && typeof data.body === 'string' && data.body.trim()) body = data.body;
      if (data && typeof data.tag === 'string' && data.tag.trim()) tag = data.tag;
    } catch {
      const text = event.data.text();
      if (text && text.trim()) body = text.trim();
    }
  }

  const iconUrl = new URL('icon-192.png', self.registration.scope).href;

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: iconUrl,
      badge: iconUrl,
      tag,
      renotify: true,
      data: { url: self.registration.scope },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) || self.registration.scope;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      for (const client of clientsList) {
        if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
