// পুরোনো ডেমোর সার্ভিস ওয়ার্কার সরানো: ক্যাশ মুছে নিজেকে বাতিল করে, খোলা পাতা নতুন ঠিকানায় পাঠায়
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.map((k) => caches.delete(k)));
  await self.registration.unregister();
  const clients = await self.clients.matchAll({ type: 'window' });
  for (const c of clients) {
    const hash = new URL(c.url).hash;
    c.navigate('https://onedss.services/' + hash);
  }
})()));
