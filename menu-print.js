/* メニューを A4 縦 1 ページに収めて印刷する（全メニューページ共通）
   印刷のときだけカードを幅 900px・2列にして、A4 の大きさに合わせて縮小する。
   印刷ボタン（autoScaleAndPrint）でも、ブラウザの印刷メニューからでも同じように印刷される。 */
(function () {
    // 印刷できる大きさ。iPhone などは紙のまわりに自分で余白を足したり、A4より短いレターの紙で印刷したりするので、
    // A4（210×297mm）とレター（216×279mm）のどちらでも、まわりに8mmずつ余白があっても入る大きさ（194×263mm）にする
    var A4_W = 733, A4_H = 994;
    function prepare() {
        var root = document.documentElement;
        root.classList.add('printing');
        Array.prototype.forEach.call(document.querySelectorAll('img[loading="lazy"]'), function (i) { i.loading = 'eager'; });
        var p = document.querySelector('.menu-paper');
        if (!p) return;
        // カードの幅と「見出しの中を2列にするか」をいくつか試して、A4にいちばん大きく印刷できる形を選ぶ
        // ぜんぶの形を試して、いちばん大きく（＝字が大きく）印刷できる形を使う
        var tries = [], best = null;
        [false, true].forEach(function (wide) { for (var w = 760; w <= 2000; w += 20) tries.push([w, wide]); });
        p.style.setProperty('--print-scale', '1');
        p.style.minHeight = '';
        tries.forEach(function (t) {
            root.style.setProperty('--bw', t[0] + 'px');
            root.classList.toggle('print-wide', t[1]);
            var s = Math.min(A4_W / p.offsetWidth, A4_H / p.offsetHeight, 1);
            var v = t[1] ? s / 1.5 : s;   // 見出しの中の2列は、名前が折り返して読みにくいので、ずっと大きくなるときだけ
            var fits = p.offsetHeight <= p.offsetWidth * A4_H / A4_W;   // 紙の横幅いっぱいに印刷できる形か（細長いと左右があいてしまう）
            if (!best || (fits && !best.fits) || (fits === best.fits && v > best.v + 0.001)) best = { t: t, s: s, v: v, fits: fits };
        });
        root.style.setProperty('--bw', best.t[0] + 'px');
        root.classList.toggle('print-wide', best.t[1]);
        // 紙の部分を縦に伸ばしてA4の縦横比に合わせ、用紙いっぱいに印刷する（余白を出さない）
        var fitH = p.offsetWidth * A4_H / A4_W;
        if (p.offsetHeight < fitH) p.style.minHeight = Math.ceil(fitH) + 'px';
        // 印刷のときは画面より少しだけ縦に長くなることがあるので、2%小さめにして下が切れないようにする
        var s = Math.min(A4_W / p.offsetWidth, A4_H / p.offsetHeight, 1) * 0.98;
        p.style.setProperty('--print-scale', (Math.floor(s * 10000) / 10000).toFixed(4));
    }
    function cleanup() { var r = document.documentElement; r.classList.remove('printing', 'print-wide'); r.style.removeProperty('--bw'); var p = document.querySelector('.menu-paper'); if (p) p.style.minHeight = ''; }
    window.addEventListener('beforeprint', prepare);
    window.addEventListener('afterprint', cleanup);
    // 印刷ボタン：写真の読み込みを少し待ってから印刷する
    window.autoScaleAndPrint = function () {
        prepare();
        var waiting = Array.prototype.filter.call(document.images, function (i) { return !i.complete; });
        Promise.race([
            Promise.all(waiting.map(function (i) { return new Promise(function (r) { i.addEventListener('load', r); i.addEventListener('error', r); }); })),
            new Promise(function (r) { setTimeout(r, 3000); })
        ]).then(function () { prepare(); window.print(); });
    };
})();
