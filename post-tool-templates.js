/* 投稿づくりツール：自分で直した文（テンプレ）を保存する
   ・文を直すと、その「話題・切り口」（ブログは SEOのねらい も）ごとに、この端末へ自動で保存
   ・次に同じ話題・切り口を開くと、直した文が出る
   ・「元に戻す」で、自動で作る文に戻せる */
(function () {
  const PRE = "postTool_tpl|";
  const FIELDS = [
    { id: "blogTitle", label: "題名" }, { id: "blogBody", label: "ブログ" }, { id: "gbpBody", label: "Google" },
    { id: "igBody", label: "インスタ" }, { id: "reelBody", label: "リール台本" }, { id: "storyBody", label: "ストーリーズ" }
  ];
  const $ = id => document.getElementById(id);
  function key(field) {
    if (typeof current === "undefined" || current === "free") return null;   // 「自由に書く」は毎回入力するので保存しない
    const ang = (typeof ANGLES !== "undefined" && ANGLES[current]) ? angleOf(current) : "-";
    const st = (field === "blogTitle" || field === "blogBody") && typeof seoType !== "undefined" ? "|" + seoType : "";
    return PRE + field + "|" + current + "|" + ang + st;
  }
  const get = k => { try { return k ? localStorage.getItem(k) : null; } catch (e) { return null; } };
  const set = (k, v) => { try { if (k) localStorage.setItem(k, v); } catch (e) {} };
  const del = k => { try { if (k) localStorage.removeItem(k); } catch (e) {} };

  // 各入力欄の下に「保存中」と「元に戻す」を付ける
  FIELDS.forEach(f => {
    const el = $(f.id); if (!el) return;
    const bar = document.createElement("div"); bar.className = "tplBar"; bar.id = "tpl_" + f.id; bar.hidden = true;
    bar.innerHTML = '<span>✎ 直した文を保存しています</span><button type="button">元に戻す</button>';
    el.insertAdjacentElement("afterend", bar);
    bar.querySelector("button").onclick = () => {
      if (!confirm("この" + f.label + "の文を、自動で作る文に戻しますか？（直した分は消えます）")) return;
      del(key(f.id)); window.render(); if (window.toast) toast("元に戻しました");
    };
    let t = null;
    el.addEventListener("input", () => {
      const k = key(f.id); if (!k) return;
      clearTimeout(t); t = setTimeout(() => { set(k, el.value); bar.hidden = false; }, 400);
    });
  });

  // 文を作ったあとに、保存してある文があれば差しかえる
  const prev = window.render;
  window.render = function () {
    prev();
    FIELDS.forEach(f => {
      const el = $(f.id), bar = $("tpl_" + f.id); if (!el || !bar) return;
      const saved = get(key(f.id));
      if (saved != null) { el.value = saved; bar.hidden = false; } else bar.hidden = true;
    });
    if (typeof seoCheck === "function") seoCheck();
    if (typeof counts === "function") counts();
  };
  // 画像と一緒に投稿する文も保存できるように（post-tool-extras.js から呼ぶ）
  window.tplCaption = function (kind, ta, box) {
    const k = PRE + "cap|" + kind;
    const saved = get(k); if (saved != null) ta.value = saved;
    const bar = document.createElement("div"); bar.className = "tplBar"; bar.hidden = saved == null;
    bar.innerHTML = '<span>✎ 直した文を保存しています</span><button type="button">元に戻す</button>';
    ta.insertAdjacentElement("afterend", bar);
    let t = null;
    ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { set(k, ta.value); bar.hidden = false; }, 400); });
    bar.querySelector("button").onclick = () => {
      if (!confirm("この文を、自動で作る文に戻しますか？")) return;
      clearTimeout(t); del(k); ta.value = box(); bar.hidden = true; if (ta.oninput) ta.oninput();
      if (window.toast) toast("元に戻しました");
    };
  };
  window.render();
})();
