// Kill-switch: clears old caches and unregisters itself, without reloading the page.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        const own = keys.filter((key) => /(^|-)precache-v\d+-|(^|-)runtime-|(^|-)googleAnalytics-/.test(key) && key.endsWith(self.registration.scope));
        await Promise.allSettled(own.map((key) => caches.delete(key)));
      } finally {
        await self.registration.unregister();
      }
    })()
  );
});
