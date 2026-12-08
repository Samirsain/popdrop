// POPDROPS has no service worker. Another app once registered one on this origin
// (cache "ads2pub-static-v1"); it served stale script chunks and broke hydration.
// Browsers re-fetch this file to update that worker, so this version removes itself and its caches.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await caches.delete("ads2pub-static-v1");
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" })) client.navigate(client.url);
  })());
});
