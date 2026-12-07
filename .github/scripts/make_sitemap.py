# data.json の記事も含めて sitemap.xml（Google にページの一覧を伝えるファイル）を作る
import json, re
from xml.sax.saxutils import escape
B = "https://sereness25-cyber.github.io/Cafe-Bar-Sereness/"
pages = [("", "1.0", "daily"), ("menu.html", "0.9", "weekly"), ("menu_food.html", "0.8", "weekly"),
         ("menu_cafe.html", "0.8", "weekly"), ("menu_drink.html", "0.8", "weekly"),
         ("menu_drink_premium.html", "0.8", "weekly"), ("events.html", "0.8", "daily"),
         ("reserve.html", "0.7", "monthly"), ("party.html", "0.7", "monthly"),
         ("first.html", "0.7", "monthly"), ("tour.html", "0.6", "monthly"), ("article_list.html?type=news", "0.6", "weekly"),
         ("article_list.html?type=blog", "0.6", "weekly")]
d = json.load(open("data.json", encoding="utf-8"))
urls = [(B + p, None, pr, fq) for p, pr, fq in pages]
for a in (d.get("news") or []) + (d.get("blog") or []):
    if not a.get("id"):
        continue
    m = re.match(r"(\d{4})[./-](\d{1,2})[./-](\d{1,2})", str(a.get("date", "")))
    lm = "%s-%02d-%02d" % (m.group(1), int(m.group(2)), int(m.group(3))) if m else None
    urls.append((B + "news.html?id=" + a["id"], lm, "0.5", "monthly"))
out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u, lm, pr, fq in urls:
    out.append("  <url><loc>%s</loc>%s<changefreq>%s</changefreq><priority>%s</priority></url>"
               % (escape(u), "<lastmod>%s</lastmod>" % lm if lm else "", fq, pr))
out.append("</urlset>")
open("sitemap.xml", "w", encoding="utf-8").write("\n".join(out) + "\n")
