"""Back up the public pages and images of the old Squarespace site."""
import json, os, re, html, time, hashlib, urllib.request, urllib.parse
S = "https://adoorcomics.squarespace.com/"
SITE = "59bb42882aeba5061a5f88b3"
PAGES = ["", "event", "blog", "blog/2023/11/lyon", "comics-work", "exhibit", "taskunmudaan", "about", "rsvp"]
TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif", "image/webp": ".webp"}

def get(u):
    r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (site backup)", "Accept": "image/jpeg,image/png,*/*;q=0.5"})
    for n in range(3):
        try:
            with urllib.request.urlopen(r, timeout=90) as x:
                return x.read(), x.headers.get_content_type()
        except Exception:
            if n == 2: raise
            time.sleep(3)

os.makedirs("backup/pages", exist_ok=True); os.makedirs("backup/images", exist_ok=True)
seen, failed = {}, []
for p in PAGES:
    name = p.replace("/", "_") or "home"
    try:
        j = json.loads(get(S + p + "?format=json")[0])
    except Exception as e:
        failed.append([p, str(e)]); continue
    keep = {k: j[k] for k in ("mainContent", "item", "items") if k in j}
    keep = json.loads(json.dumps(keep), object_hook=lambda d: {k: v for k, v in d.items() if k not in ("author", "authorId", "email")})
    body = keep.get("mainContent") or (keep.get("item") or {}).get("body") or ""
    open(f"backup/pages/{name}.html", "w").write(body)
    raw = html.unescape(json.dumps(keep, ensure_ascii=False).replace('\\"', '"'))
    for u in re.findall(r'https?://(?:images\.squarespace-cdn\.com|static1\.squarespace\.com)/[^\s"\'<>?\\)]+', raw):
        if SITE in u and not re.search(r'\.(css|js)$', u): seen.setdefault(u.replace("http://", "https://"), name)
out = []
for i, (u, page) in enumerate(seen.items(), 1):
    try:
        b, t = get(urllib.parse.quote(u, safe=":/%+()") + "?format=original")
        if t not in TYPES: raise ValueError(t)
        f = f"backup/images/{page}_{i:03d}{TYPES[t]}"
        open(f, "wb").write(b); out.append({"file": f, "page": page, "url": u, "bytes": len(b), "sha": hashlib.sha1(b).hexdigest()})
    except Exception as e:
        failed.append([u, str(e)])
json.dump({"images": out, "failed": failed}, open("backup/manifest.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "images", sum(x["bytes"] for x in out) // 2**20, "MB; failed:", failed)
if not out: raise SystemExit(1)
