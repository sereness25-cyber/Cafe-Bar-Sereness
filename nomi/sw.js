// のめる日：ホーム画面のアプリ用。画面のファイルだけを手元に置き、電波が弱くても開けるようにする。
// データ（Firebase）は毎回ネットから読む。画面のファイルも、つながるときは必ず新しいものを使う。
const CACHE = "nomeruhi-v68";
const SHELL = ["./icons/stamp.png?v=1", "./icons/profile-m.png?v=62", "./icons/profile-f.png?v=62", "./evening.css?v=4", "./icons/serenyan.jpg", "./", "./index.html", "./terms.html", "./admin.html", "./manifest.webmanifest?v=33", "./admin.webmanifest?v=35",
  "./icons/serenyan-drink-192.png?v=33", "./icons/serenyan-drink-512.png?v=33", "./icons/serenyan-drink-180.png?v=33", "./icons/serenyan-drink-mask.png?v=33", "./icons/admin-192.png?v=35", "./icons/admin-512.png?v=35", "./icons/admin-maskable-512.png?v=35", "./icons/admin-apple-180.png?v=35"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // Firebase などはさわらない
  // ブラウザに残った古いファイルを使わず、毎回サーバーに新しいものがないか確かめる
  e.respondWith(fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
});
