// のめる日：ホーム画面のアプリ用。画面のファイルだけを手元に置き、電波が弱くても開けるようにする。
// データ（Firebase）は毎回ネットから読む。画面のファイルも、つながるときは必ず新しいものを使う。
const CACHE = "nomeruhi-v81";
const SHELL = ["./icons/stamp.png?v=1", "./icons/profile-m.png?v=62", "./icons/profile-f.png?v=62", "./evening.css?v=4", "./icons/serenyan.jpg", "./", "./index.html", "./terms.html", "./admin.html", "./manifest.webmanifest?v=33", "./admin.webmanifest?v=35",
  "./icons/serenyan-drink-192.png?v=33", "./icons/serenyan-drink-512.png?v=33", "./icons/serenyan-drink-180.png?v=33", "./icons/serenyan-drink-mask.png?v=33", "./icons/admin-192.png?v=35", "./icons/admin-512.png?v=35", "./icons/admin-maskable-512.png?v=35", "./icons/admin-apple-180.png?v=35"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 画面のファイル（HTML）：新しいものを取りに行く。電波が弱くて3秒たっても届かないときは、手元の分で先に開く（届いたものは次に使う）
// 画像・CSS・Firebase の部品：手元にあればすぐ使い、裏で新しいものに入れかえる（Firebase の部品は版ごとに中身が変わらないので、そのまま）
const FB_SDK = /^https:\/\/www\.gstatic\.com\/firebasejs\/[0-9.]+\//;
const put = (req, r) => { if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; };
self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET") return;
  if (FB_SDK.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => put(req, r))));
    return;
  }
  if (u.origin !== location.origin) return; // Firebase のデータなどはさわらない
  const isPage = req.mode === "navigate" || /\.html$|\/$/.test(u.pathname);
  if (isPage) {
    // ブラウザに残った古いファイルを使わず、サーバーに新しいものがないか確かめる
    const net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(r => put(req, r));
    const slow = new Promise(res => setTimeout(res, 3000)).then(() => caches.match(req, { ignoreSearch: true }));
    e.respondWith(Promise.race([net.catch(() => null), slow]).then(r => r || net)
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
    return;
  }
  const net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(r => put(req, r));
  e.respondWith(caches.match(req).then(hit => {
    if (hit) { net.catch(() => {}); return hit; }
    return net.catch(() => caches.match(req, { ignoreSearch: true }));
  }));
});
