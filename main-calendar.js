/* メインのホームページの営業日（管理画面のカレンダー）を、ほかのページでも使うための部品
   ・サブページ、かわばた日和の「本日営業のお店」が読みこむ
   ・メインのカレンダーに入っている日は、メインの内容をいちばん優先する（入力は1か所で済む）
   使い方：SereMainCal.load().then(function (cal) { var ex = SereMainCal.exceptions(cal, usualFn); ... })
     usualFn(曜日0-6) → いつもの営業時間 {open:"19:00", close:"25:00"} または null（定休日） */
(function () {
  var URL = "https://sereness25-cyber.github.io/Cafe-Bar-Sereness/data.json";
  // 管理画面で入れた内容がすぐ出るように、まず Apps Script（いちばん新しい内容）から読む。だめなら data.json（10分ごとの写し）
  var LIVE = "https://script.google.com/macros/s/AKfycbzQRAhDa8-BhxaB6IqsQ-hTmkAYLlu_x-5VK44U20hibIarUrgLSGz7wmZDgPgFsQKD6g/exec";
  var cache = null;
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function key(d) { return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()); }
  function toMin(t) { var a = String(t).split(":"); return (+a[0]) * 60 + (+a[1] || 0); }
  function parseRange(t) {
    var re = /(\d{1,2}):(\d{2})\s*[〜~～\-－]\s*(\d{1,2}):(\d{2})/g, m = null, x;
    while ((x = re.exec(String(t || "").replace(/：/g, ":")))) m = x;   // いちばん最後の時間（昼：休み 夜：20:00〜25:00 なら夜）
    if (!m) return null;
    var oh = +m[1], om = +m[2], ch = +m[3], cm = +m[4];
    if (ch * 60 + cm <= oh * 60 + om) ch += 24;
    return { open: two(oh) + ":" + two(om), close: two(ch) + ":" + two(cm) };
  }
  function getJson(u, ms) {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, ms);
    return fetch(u, ctl ? { cache: "no-store", signal: ctl.signal } : { cache: "no-store" })
      .then(function (r) { clearTimeout(t); return r.json(); }, function (e) { clearTimeout(t); throw e; });
  }
  function snapshot() {
    return getJson(URL + "?t=" + Math.floor(Date.now() / 60000), 8000)
      .then(function (j) { return (j && Array.isArray(j.calendar)) ? j.calendar : []; })
      .catch(function () { return []; });
  }
  function load(force) {   // force：前に読んだ内容を使わず、読み直す
    if (cache && !force) return Promise.resolve(cache);
    return getJson(LIVE + "?t=" + Date.now(), 10000)
      .then(function (j) { if (!j || !Array.isArray(j.calendar)) throw new Error("no calendar"); return j.calendar; })
      .catch(snapshot)
      .then(function (c) { cache = c; return c; });
  }
  // 日付 → その日だけの変更 {date, closed, open, close, note}、いつも通りなら null
  function exceptions(cal, usualFn, fromKey) {
    fromKey = fromKey || key(new Date(Date.now() - 6 * 3600 * 1000));   // 朝5〜6時までは前の日として扱う
    var by = {};
    (cal || []).forEach(function (c) { if (c && c.date && c.date >= fromKey) (by[c.date] = by[c.date] || []).push(c); });
    var out = {};
    Object.keys(by).forEach(function (k) {
      var list = by[k], d = new Date(k + "T00:00:00"), usual = usualFn(d.getDay());
      var off = list.filter(function (c) { return /休/.test(c.type || ""); })[0];
      if (off) {
        var n = String(off.note || "").trim();
        if (!usual && /^定休日?$/.test(n)) { out[k] = null; return; }
        out[k] = { date: k, closed: true, note: (n === "定休日" || n === "臨時休業") ? "" : n };
        return;
      }
      var res = null, notes = [];
      list.forEach(function (c) {
        if (/イベント/.test(c.type || "")) return;
        var r = parseRange(c.note);
        if (/貸切/.test(c.type || "")) { notes.push("貸切" + (r ? " " + (+r.open.split(":")[0] % 24) + ":" + r.open.split(":")[1] + "〜" + (+r.close.split(":")[0] % 24) + ":" + r.close.split(":")[1] : "")); return; }
        if (r) { res = r; if (/短縮/.test(c.type || "")) notes.push("短縮営業"); }
      });
      var same = res && usual && toMin(res.open) === toMin(usual.open) && toMin(res.close) === toMin(usual.close);
      if (res && !same) out[k] = { date: k, closed: false, open: res.open, close: res.close, note: notes.join("・") };
      else if (notes.length && usual) out[k] = { date: k, closed: false, open: usual.open, close: usual.close, note: notes.join("・") };
      else out[k] = null;
    });
    return out;
  }
  // もとの変更の一覧に、メインのカレンダーの内容を重ねる（メインに入っている日はメインが優先）
  function merge(list, ex) {
    var out = (list || []).filter(function (e) { return e && !(e.date in ex); });
    Object.keys(ex).forEach(function (k) { if (ex[k]) out.push(ex[k]); });
    return out;
  }
  window.SereMainCal = { load: load, exceptions: exceptions, merge: merge, parseRange: parseRange };
})();
