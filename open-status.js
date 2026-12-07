/* トップページの「今、開いてる？」表示と、時間で変わる空の色
   ・営業カレンダー（data.calendar）に、その日の時間（例 19:00~3:00）や「休業日」があればそれを使う
   ・なければ いつもの営業時間（水曜定休／金土 19:00〜3:00／ほか 19:00〜1:00）
   ・深夜0時〜6時は「前の日の営業」として数える */
(function () {
  var W = ["日", "月", "火", "水", "木", "金", "土"];
  var css = ''
    + '.hero-sky{position:absolute;inset:0;z-index:-2;pointer-events:none;transition:background 2s;opacity:.55}'
    + '.hero.sky-dusk .hero-sky{background:linear-gradient(180deg,rgba(255,153,102,.55) 0%,rgba(160,80,120,.35) 45%,rgba(40,30,60,0) 100%)}'
    + '.hero.sky-night .hero-sky{background:linear-gradient(180deg,rgba(30,45,110,.55) 0%,rgba(20,25,60,.25) 60%,rgba(0,0,0,0) 100%)}'
    + '.hero.sky-late .hero-sky{background:radial-gradient(1.5px 1.5px at 20% 18%,#fff,transparent),radial-gradient(1px 1px at 70% 12%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 30%,#fff,transparent),radial-gradient(1px 1px at 40% 8%,#fff,transparent),linear-gradient(180deg,rgba(8,10,35,.75) 0%,rgba(10,10,30,.3) 70%,rgba(0,0,0,0) 100%)}'
    + '.hero.sky-day .hero-sky{background:linear-gradient(180deg,rgba(120,160,200,.30) 0%,rgba(0,0,0,0) 70%)}'
    + '.open-pill{display:inline-flex;align-items:center;gap:8px;margin-top:18px;padding:8px 16px;border-radius:999px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.25);color:#fff;font-size:14px;letter-spacing:.04em;line-height:1.4;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);text-decoration:none}'
    + '.open-pill i{width:9px;height:9px;border-radius:50%;flex:none;background:#999}'
    + '.open-pill.on i{background:#3ddc84;box-shadow:0 0 0 0 rgba(61,220,132,.7);animation:opPulse 2s infinite}'
    + '.open-pill.soon i{background:#ffc04d}.open-pill.off i{background:#ff6b6b}'
    + '.open-pill b{font-family:Georgia,serif;letter-spacing:.08em}'
    + '@keyframes opPulse{0%{box-shadow:0 0 0 0 rgba(61,220,132,.7)}70%{box-shadow:0 0 0 9px rgba(61,220,132,0)}100%{box-shadow:0 0 0 0 rgba(61,220,132,0)}}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var cal = [];
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var ymd = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  function hm(s) { var m = /(\d{1,2})[:：](\d{2})/.exec(s || ""); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  // その日の営業：{open, close, priv:[[始,終]…]}（分。翌日にまたがるなら +1440） または null（休み・終日貸切）
  var RANGE = /(\d{1,2}[:：]\d{2})\s*[~〜～\-－]\s*(\d{1,2}[:：]\d{2})/;
  function span(note, after) { var m = RANGE.exec(note || ""); if (!m) return null; var o = hm(m[1]), c = hm(m[2]); if (o < after) o += 1440; if (c <= o) c += 1440; return [o, c]; }
  function dayInfo(d) {
    var key = ymd(d), evs = cal.filter(function (e) { return e.date === key; });
    if (evs.some(function (e) { return e.type === "休業日"; })) return null;
    var inf = null;
    evs.forEach(function (e) { if (e.type !== "貸切" && !inf) { var sp = span(e.note, 0); if (sp) inf = { open: sp[0], close: sp[1] }; } });
    if (!inf) { if (d.getDay() === 3 && !evs.some(function (e) { return e.type !== "貸切"; })) return null; inf = base(d); }
    inf.priv = [];
    for (var i = 0; i < evs.length; i++) if (evs[i].type === "貸切") { var p = span(evs[i].note, 6 * 60); if (!p) return null; inf.priv.push(p); }   // 時間のない貸切は終日
    return inf;
  }
  function base(d) { var w = d.getDay(); return { open: 19 * 60, close: (w === 5 || w === 6 ? 27 : 25) * 60 }; }
  var t = function (min) { min = min % 1440; return Math.floor(min / 60) + ":" + pad(min % 60); };
  function nextOpen(from) {
    for (var k = 1; k <= 14; k++) { var d = new Date(from); d.setDate(d.getDate() + k); var inf = dayInfo(d); if (inf) return { d: d, inf: inf }; }
    return null;
  }
  function render() {
    var hero = document.querySelector(".hero"); if (!hero) return;
    var now = new Date(), h = now.getHours();
    // 空の色
    var sky = h >= 16 && h < 19 ? "dusk" : h >= 19 ? "night" : h < 5 ? "late" : "day";
    hero.classList.remove("sky-dusk", "sky-night", "sky-late", "sky-day"); hero.classList.add("sky-" + sky);
    if (!hero.querySelector(".hero-sky")) { var s = document.createElement("div"); s.className = "hero-sky"; s.setAttribute("aria-hidden", "true"); hero.insertBefore(s, hero.firstChild); }
    // 営業中？
    var bd = new Date(now); if (h < 6) bd.setDate(bd.getDate() - 1);    // 深夜は前の日の営業
    var inf = dayInfo(bd), min = (now - new Date(bd.getFullYear(), bd.getMonth(), bd.getDate())) / 6e4;
    var cls, html;
    var pv = inf && inf.priv.filter(function (p) { return min >= p[0] && min < p[1]; })[0];
    if (pv) {
      cls = "off"; html = "ただいま貸切中" + (pv[1] < inf.close ? "・" + t(pv[1]) + "から営業します" : "");
    } else if (inf && min >= inf.open && min < inf.close) {
      var left = inf.close - min;
      cls = left <= 30 ? "soon" : "on";
      html = left <= 30 ? "<b>OPEN</b>　まもなく閉店（" + t(inf.close) + "まで）" : "<b>OPEN</b>　営業中・今夜は" + t(inf.close) + "まで";
    } else if (inf && min < inf.open) {
      var wait = inf.open - min;
      cls = wait <= 180 ? "soon" : "off";
      html = wait <= 60 ? "まもなくOPEN・今夜は" + t(inf.open) + "〜" + t(inf.close)
        : "本日 " + t(inf.open) + "〜" + t(inf.close) + " 営業";
    } else {
      var n = nextOpen(bd); cls = "off";
      var today = !inf && ymd(bd) === ymd(now);
      html = (today ? "本日はお休み" : "本日の営業は終了しました")
        + (n ? "・次は " + (n.d.getMonth() + 1) + "/" + n.d.getDate() + "（" + W[n.d.getDay()] + "）" + t(n.inf.open) + "〜" : "");
    }
    var pill = hero.querySelector(".open-pill");
    if (!pill) { pill = document.createElement("a"); pill.href = "#calendar"; hero.appendChild(pill); }
    pill.className = "open-pill " + cls; pill.innerHTML = "<i></i><span>" + html + "</span>";
  }
  try { if (typeof calData !== "undefined" && Array.isArray(calData)) cal = calData; } catch (e) {}   // 先にカレンダーが読めていたら使う
  window.SrOpen = { update: function (c) { if (Array.isArray(c)) cal = c; render(); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
  setInterval(render, 60000);
})();
