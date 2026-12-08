/* トップページの演出（この1行を消すと元に戻ります：index.html の effects.js）
   1. スクロールで、項目がふわっと浮かび上がる
   2. 一番上の写真（背景）が、ゆっくり近づく
   3. 今夜の月（月の形と名前）を、一番上に小さく出す
   スマホで「視差効果を減らす」にしている方には、動きを出さない */
(function () {
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var css = document.createElement("style");
  css.textContent =
    ".fx-rv{opacity:0;transform:translateY(22px);transition:opacity .9s ease,transform .9s cubic-bezier(.2,.7,.2,1)}" +
    ".fx-rv.fx-in{opacity:1;transform:none}" +
    ".fx-zoom{position:absolute;inset:0;z-index:-2;background-repeat:no-repeat;transform:scale(1.08);transform-origin:50% 45%;animation:fxZoom 14s ease-out forwards;will-change:transform}" +
    "@keyframes fxZoom{to{transform:scale(1)}}" +
    ".hero .hero-logo{animation:fxLogo 1.6s ease both}" +
    "@keyframes fxLogo{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}" +
    ".fx-moon{display:inline-flex;align-items:center;gap:12px;margin:20px auto 0;padding:9px 20px 9px 12px;max-width:100%;box-sizing:border-box;border:1px solid rgba(227,198,142,.35);border-radius:999px;background:rgba(20,12,8,.35);color:#F3E6CC;font-family:'Shippori Mincho','Noto Serif JP',serif;font-size:13.5px;letter-spacing:.12em;line-height:1.4;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:fxLogo 1.6s .5s ease both}" +
    ".fx-moon svg{width:34px;height:34px;flex:none;filter:drop-shadow(0 0 6px rgba(255,230,170,.45))}" +
    ".fx-mt{display:flex;flex-direction:column;text-align:left}" +
    ".fx-moon small{font-family:'Playfair Display',serif;font-style:italic;font-size:11px;letter-spacing:.06em;color:#C9A468}" +
    ".fx-moon b{font-weight:600;font-size:14.5px;letter-spacing:.14em}" +
    ".fx-moon em{font-style:normal;font-size:11.5px;letter-spacing:.04em;opacity:.8}" +
    ".fx-full .fx-moon{border-color:rgba(251,232,181,.75);box-shadow:0 0 0 1px rgba(251,232,181,.15),0 0 28px rgba(251,232,181,.28)}" +
    ".fx-full .fx-moon svg{animation:fxGlow 3.6s ease-in-out infinite}" +
    "@keyframes fxGlow{0%,100%{filter:drop-shadow(0 0 5px rgba(255,230,170,.5))}50%{filter:drop-shadow(0 0 16px rgba(255,236,190,.95))}}" +
    ".fx-fullband{position:relative;z-index:2;display:block;margin:0 auto 18px;max-width:340px;padding:6px 14px;border-radius:999px;font-family:'Shippori Mincho','Noto Serif JP',serif;font-size:13px;letter-spacing:.14em;color:#3E2A20;background:linear-gradient(100deg,#E9CF92 0%,#FFF3D2 45%,#E9CF92 60%,#D8B56E 100%);background-size:220% 100%;animation:fxShine 5s linear infinite;box-shadow:0 4px 16px rgba(0,0,0,.25)}" +
    ".fx-fullband i{font-family:'Playfair Display',serif;font-style:italic;letter-spacing:.06em;margin-right:6px}" +
    "@keyframes fxShine{from{background-position:120% 0}to{background-position:-100% 0}}" +
    ".calendar-table td.fx-today{background:rgba(201,164,104,.08)}" +
    ".calendar-table td.fx-today .cal-date{position:relative;display:inline-flex;align-items:center;justify-content:center;width:2em;height:2em;margin:-.25em auto calc(5px - .25em);border-radius:50%;background:#A68B5B;color:#fff !important;box-shadow:0 0 0 0 rgba(166,139,91,.55);animation:fxToday 2.4s ease-out infinite}" +
    ".calendar-table td.fx-today::after{content:'TODAY';display:block;font-family:'Playfair Display',serif;font-size:9px;letter-spacing:.12em;color:#A68B5B;margin-top:1px}" +
    "@keyframes fxToday{0%{box-shadow:0 0 0 0 rgba(166,139,91,.55)}70%{box-shadow:0 0 0 9px rgba(166,139,91,0)}100%{box-shadow:0 0 0 0 rgba(166,139,91,0)}}" +
    "@media (prefers-reduced-motion: reduce){.fx-rv{opacity:1;transform:none;transition:none}.fx-zoom,.hero .hero-logo,.fx-moon,.fx-full .fx-moon svg,.fx-fullband,.calendar-table td.fx-today .cal-date{animation:none;transform:none}}";
  document.head.appendChild(css);

  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }

  /* ---------- 3. 今夜の月 ---------- */
  var SYN = 29.530588853, NEW0 = Date.UTC(2000, 0, 6, 18, 14) / 864e5;   // 基準の新月（2000/1/6）
  function moonAge(d) { var a = (d.getTime() / 864e5 - NEW0) % SYN; return a < 0 ? a + SYN : a; }
  function moonName(a) {
    if (a < 1.5 || a >= 28.6) return ["新月", "月のない夜は、灯りの下でゆっくりと"];
    if (a < 4.5) return ["三日月", "細い月の夜に、あたたかい一杯を"];
    if (a < 6.5) return ["夕月", "宵の月を眺めながら、ひと息ついて"];
    if (a < 9) return ["上弦の月", "半分の月の夜、半分だけ夜更かしを"];
    if (a < 12.5) return ["十日夜の月", "満ちていく月と、今夜もおしゃべりを"];
    if (a < 13.8) return ["十三夜", "満月の少し手前の、美しい月の夜に"];
    if (a < 15.8) return ["満月", "まんまるの月の夜、少し夜更かしを"];
    if (a < 16.8) return ["十六夜", "満月のつぎの夜も、お待ちしています"];
    if (a < 18.5) return ["立待月", "月の出を待つあいだに、もう一杯"];
    if (a < 21) return ["寝待月", "ゆっくり昇る月のように、のんびりと"];
    if (a < 23.5) return ["下弦の月", "夜ふけの月の下で、今日をほどいて"];
    return ["有明の月", "帰り道の空に、月がそっと残る夜"];
  }
  // 月の形（光っている部分）を SVG で描く
  function moonSvg(a) {
    var r = 11, cx = 13, cy = 13, ph = a / SYN, k = Math.cos(2 * Math.PI * ph), rx = Math.abs(k) * r;
    var waxing = ph < 0.5, lit;
    if (a < 0.8 || a > SYN - 0.8) lit = "";
    else if (Math.abs(a - SYN / 2) < 0.6) lit = '<circle cx="13" cy="13" r="11" fill="#FBE8B5"/>';
    else lit = '<path d="M' + cx + " " + (cy - r) + " A" + r + " " + r + " 0 0 1 " + cx + " " + (cy + r) + " A" + rx.toFixed(2) + " " + r + " 0 0 " + (k > 0 ? 0 : 1) + " " + cx + " " + (cy - r) + 'Z" fill="#FBE8B5"' + (waxing ? "" : ' transform="translate(26 0) scale(-1 1)"') + "/>";
    return '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="rgba(251,232,181,.12)" stroke="rgba(251,232,181,.35)" stroke-width=".8"/>' + lit + "</svg>";
  }
  function addMoon() {
    var hero = document.querySelector(".hero"); if (!hero || hero.querySelector(".fx-moon")) return;
    // 「今夜」＝朝5時までは前の日。その夜の21時の月で表す
    var n = new Date(Date.now() - 5 * 3600e3), night = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 21, 0, 0);
    var a = moonAge(night), nm = moonName(a);
    var el = document.createElement("div");
    el.className = "fx-moon";
    el.innerHTML = moonSvg(a) + "<span class=\"fx-mt\"><small>Tonight's Moon</small><b>今夜は " + nm[0] + "</b><em>" + nm[1] + "</em></span>";
    el.setAttribute("title", "月齢 " + a.toFixed(1));
    var wrap = document.createElement("div"); wrap.appendChild(el);
    hero.appendChild(wrap);
    // 満月の夜だけ：月がふんわり光り、ロゴの上に「今夜は満月の夜」の帯が出る
    if (nm[0] === "満月") {
      hero.classList.add("fx-full");
      var band = document.createElement("div"); band.className = "fx-fullband";
      band.innerHTML = "<i>Full Moon Night</i>今夜は満月の夜です";
      hero.insertBefore(band, hero.querySelector("h1") || hero.firstChild);
    }
  }

  /* ---------- 2. 写真がゆっくり近づく ---------- */
  function addZoom() {
    if (still) return;
    var hero = document.querySelector(".hero"); if (!hero || hero.querySelector(".fx-zoom")) return;
    var cs = getComputedStyle(hero);
    if (!cs.backgroundImage || cs.backgroundImage === "none") return;
    var z = document.createElement("div"); z.className = "fx-zoom"; z.setAttribute("aria-hidden", "true");
    z.style.backgroundImage = cs.backgroundImage;
    z.style.backgroundSize = cs.backgroundSize;
    z.style.backgroundPosition = cs.backgroundPosition;
    z.style.backgroundColor = cs.backgroundColor;
    hero.insertBefore(z, hero.firstChild);
    hero.style.backgroundImage = "none";
  }

  /* ---------- 1. ふわっと表示 ---------- */
  function addReveal() {
    if (still || !("IntersectionObserver" in window)) return;
    var sel = ".container > .section-wrapper, .container > section, .enjoy-wrapper h2, .enjoy-card, #contact > h2, #contact > div, #contact > p, #contact > a, .access h2, .access-info, .kb-link, .map-container";
    var els = [].slice.call(document.querySelectorAll(sel));
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("fx-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    var vh = window.innerHeight;
    els.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < vh * 0.9) return;   // 最初から見えているものは、そのまま
      el.classList.add("fx-rv");
      if (el.classList.contains("enjoy-card")) el.style.transitionDelay = ((i % 2) * 0.12) + "s";
      io.observe(el);
    });
  }

  /* ---------- カレンダーの「今日」 ---------- */
  function markToday() {
    var body = document.getElementById("calendarBody"); if (!body) return;
    var n = new Date(Date.now() - 5 * 3600e3);   // 朝5時までは前の日
    var key = n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2);
    function mark() { var td = body.querySelector('td[data-date="' + key + '"]'); if (td && !td.classList.contains("fx-today")) td.classList.add("fx-today"); }
    mark();
    new MutationObserver(mark).observe(body, { childList: true });   // 月を切りかえたとき・データが届いたとき
  }

  ready(function () {
    addMoon();
    // クリスマス・お正月の飾りが背景を変えたあとに動かす
    setTimeout(addZoom, 60);
    addReveal();
    markToday();
  });
})();
