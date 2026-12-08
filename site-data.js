/* お店のデータ（メニュー・カレンダー・お知らせ）を早く表示するための読み込み。
   1. 端末に保存したデータがあれば、すぐ表示する（トップページと同じ保存場所）
   2. なければ、サイトに置いた data.json（10分ごとに自動更新）をすぐ表示する
   3. どちらの場合も、Apps Script から最新のデータを取りに行き、届いたら差し替えて保存する */
(function () {
    var KEY = "sereness_data_cache";
    // 説明欄の先頭の [おすすめ][人気] を取り出して i.badges に入れ、説明からは外す
    function prep(d) {
        if (d && d.menu) d.menu.forEach(function (i) {
            var desc = String(i.description || ''), b = [], m, sold = false, free = false;
            while ((m = /^\s*\[(おすすめ|人気|飲み放題|売り切れ)\]/.exec(desc))) { if (m[1] === '売り切れ') sold = true; else if (m[1] === '飲み放題') free = true; else if (b.indexOf(m[1]) < 0) b.push(m[1]); desc = desc.slice(m[0].length); }
            i.badges = b; i.description = desc.trim(); i.soldout = sold; i.free = free;
            // 飲み放題にチェックした商品は、名前の前に ★ を付ける
            if (free && String(i.name || '').charAt(0) !== '★') i.name = '★' + i.name;
        });
        return d;
    }
    // 商品の左上に重ねる、ギザギザの吹き出し（おすすめ＝赤、人気＝金）
    window.menuBurstHtml = function (i) {
        var b = (i.soldout ? ['売り切れ'] : []).concat(i.badges || []);
        if (!b.length) return '';
        return '<span class="mb-bursts">' + b.map(function (x) {
            if (x === '売り切れ') return '<span class="mb-burst mb-b-sold"><span>売り切れ</span></span>';
            return '<span class="mb-burst ' + (x === 'おすすめ' ? 'mb-b-osusume' : 'mb-b-ninki') + '"><span>' + x + '</span></span>';
        }).join('') + '</span>';
    };
    window.menuBadgeHtml = function (i) {
        return (i.soldout ? '<span class="mb-chip mb-sold">売り切れ</span>' : '') + (i.badges || []).map(function (b) { return '<span class="mb-chip ' + (b === 'おすすめ' ? 'mb-osusume' : 'mb-ninki') + '">' + b + '</span>'; }).join('');
    };
    // 売り切れの見た目（どのメニューのページでも同じ）
    try {
        var st = document.createElement('style');
        st.textContent = '.mb-burst.mb-b-sold{background:#6b6b6b!important;color:#fff!important}\n.sr-free-legend{grid-column:1/-1;text-align:center;margin:0 auto 14px;font-size:14px;color:#5a3a1e;letter-spacing:.05em}.sr-free-legend b,.sr-star{color:#c9302c}.mb-chip.mb-sold{display:inline-block;background:#6b6b6b;color:#fff;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:bold;margin-right:4px;vertical-align:2px}';
        (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
    // ★の付いた商品がページにあれば、上に「★＝飲み放題」の説明を出す
    function freeLegend() {
        try {
            var c = document.getElementById('menu-content'); if (!c) return;
            var old = c.querySelector('.sr-free-legend'); if (old) old.remove();
            if (c.textContent.indexOf('★') < 0) return;
            var el = document.createElement('p'); el.className = 'sr-free-legend';
            el.innerHTML = '<b>★</b> ＝ 飲み放題の対象です';
            c.insertBefore(el, c.firstChild);
            // 商品名の先頭の ★ を赤くする
            var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), t, list = [];
            while ((t = w.nextNode())) if (/^\s*★/.test(t.nodeValue) && !(t.parentNode.closest && t.parentNode.closest('.sr-free-legend,.sr-star'))) list.push(t);
            list.forEach(function (t) {
                var i = t.nodeValue.indexOf('★'), rest = t.splitText(i); rest.nodeValue = rest.nodeValue.slice(1);
                var sp = document.createElement('span'); sp.className = 'sr-star'; sp.textContent = '★';
                t.parentNode.insertBefore(sp, rest);
            });
        } catch (e) {}
    }
    window.loadSiteData = function (gasUrl, onDataRaw, onFail) {
        var onData = function (d) { var p = prep(d); onDataRaw(p); freeLegend(); try { (window.srMenuHooks || []).forEach(function (h) { h(p); }); } catch (e) {} };
        var shown = false, live = false;
        try {
            var c = localStorage.getItem(KEY);
            if (c) { onData(JSON.parse(c)); shown = true; }
        } catch (e) {}
        if (!shown) {
            fetch("data.json", { cache: "no-cache" })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (d) { if (d && d.menu && !live) { onData(d); shown = true; } })
                .catch(function () {});
        }
        fetch(gasUrl)
            .then(function (r) { return r.json(); })
            .then(function (d) {
                live = true;
                try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
                onData(d);
            })
            .catch(function (e) { if (!shown && onFail) onFail(e); });
    };
})();
