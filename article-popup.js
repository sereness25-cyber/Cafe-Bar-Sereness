/* ブログ記事をポップアップで開く（トップページ・記事一覧で共通）
   リンクは news.html?id=… のまま（Google 用）。押したときだけ、その場でポップアップを出す */
(function () {
    var articles = {};
    window.setPopupArticles = function (list) {
        (list || []).forEach(function (a) { if (a && a.id) articles[a.id] = a; });
    };
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
    function imgUrl(u) {
        if (u && u.indexOf('drive.google.com') >= 0) { var m = u.match(/[-\w]{25,}/); if (m) return 'https://lh3.googleusercontent.com/d/' + m[0]; }
        return u || '';
    }
    var css = document.createElement('style');
    css.textContent =
        '.ap-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:2000;display:none;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}' +
        '.ap-overlay.open{display:flex}' +
        '.ap-box{background:#fff;color:#333;border-radius:10px;width:100%;max-width:640px;max-height:88vh;overflow-y:auto;position:relative;padding:28px 22px 24px;box-sizing:border-box;box-shadow:0 10px 40px rgba(0,0,0,.35);text-align:left;font-family:"Noto Serif JP",serif;line-height:1.8}' +
        '.ap-close{position:sticky;top:0;float:right;margin:-14px -8px 0 0;width:36px;height:36px;border:none;border-radius:50%;background:#f1ece4;color:#555;font-size:22px;line-height:36px;cursor:pointer}' +
        '.ap-date{color:#A68B5B;font-size:.85em;letter-spacing:.05em}' +
        '.ap-title{font-size:1.25em;margin:4px 0 16px;line-height:1.5;border-bottom:1px solid #eee;padding-bottom:12px}' +
        '.ap-img{width:100%;height:auto;border-radius:6px;margin-bottom:16px;display:block}' +
        '.ap-body{white-space:pre-wrap;word-break:break-word;font-size:.95em;color:#444}' +
        '.ap-body a{color:#A68B5B}' +
        'body.ap-lock{overflow:hidden}';
    document.head.appendChild(css);
    var ov = document.createElement('div');
    ov.className = 'ap-overlay';
    ov.innerHTML = '<div class="ap-box" role="dialog" aria-modal="true"><button class="ap-close" aria-label="閉じる">×</button><div class="ap-inner"></div></div>';
    function close() { ov.classList.remove('open'); document.body.classList.remove('ap-lock'); }
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.classList.contains('ap-close')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () { document.body.appendChild(ov); });
    window.openArticlePopup = function (a) {
        var img = imgUrl(a.image);
        var body = esc(a.content).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
        ov.querySelector('.ap-inner').innerHTML =
            '<div class="ap-date">' + esc(a.date) + '</div><h2 class="ap-title">' + esc(a.title) + '</h2>' +
            (img ? '<img class="ap-img" src="' + esc(img) + '" alt="' + esc(a.title) + '" referrerpolicy="no-referrer">' : '') +
            '<div class="ap-body">' + body + '</div>';
        ov.classList.add('open'); document.body.classList.add('ap-lock');
        ov.querySelector('.ap-box').scrollTop = 0;
    };
    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[data-popup-id]');
        if (!link) return;
        var id = link.getAttribute('data-popup-id');
        var a = articles[id];
        if (!a) {   // ページが先にデータを読んでいた場合は、端末に保存されたデータから探す
            try {
                var d = JSON.parse(localStorage.getItem('sereness_data_cache') || 'null');
                if (d) window.setPopupArticles((d.blog || []).concat(d.news || []));
                a = articles[id];
            } catch (err) {}
        }
        if (!a) return;   // データがまだなら、ふつうに記事ページを開く
        e.preventDefault();
        window.openArticlePopup(a);
    });
})();
