"""2台の端末（スマホ幅・タブレット幅）で同期が通るか、GitHub の代わりの置き場所を使って確かめる。

使い方: python3 tests/sync_browser.py   （CHROME_PATH で使うブラウザーを指定できる）
"""
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://localhost:{server.server_address[1]}/"
KEY = "github_pat_" + "x" * 30
gists, calls, mode = {}, [], {"drop": False, "code": 0}
CORS = {"access-control-allow-origin": "*", "access-control-allow-headers": "authorization,content-type", "access-control-allow-methods": "GET,POST,PATCH"}

def api(route):
    r = route.request
    if r.method == "OPTIONS": return route.fulfill(status=204, headers=CORS)
    calls.append(r.method)
    def out(code, o): route.fulfill(status=code, headers=CORS, content_type="application/json", body=json.dumps(o))
    if mode["code"]: return out(mode["code"], {})
    if r.headers.get("authorization") != "Bearer " + KEY: return out(401, {})
    gid = r.url.split("/gists")[1].split("?")[0].strip("/")
    if r.method == "GET" and not gid: return out(200, [{"id": k, "created_at": g["created_at"], "files": {f: {} for f in g["files"]}} for k, g in gists.items()])
    if r.method == "POST":
        b = r.post_data_json; assert b["public"] is False
        gid = f"g{len(gists)}"; gists[gid] = {"id": gid, "created_at": gid, "files": b["files"]}; return out(201, gists[gid])
    if gid not in gists: return out(404, {})
    if r.method == "PATCH":
        gists[gid]["files"].update(r.post_data_json["files"])
        if mode["drop"]: mode["drop"] = False; return route.abort()  # 書き込めたのに返事が届かない
    out(200, gists[gid])

failed = []
def check(c, m):
    print(("  OK  " if c else "  NG  ") + m)
    if not c: failed.append(m)
N = "Object.values(S.st).reduce((a,v)=>a+v[1],0)"

with sync_playwright() as p:
    opts = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    br = p.chromium.launch(**opts); errors = []
    def device(w, h):
        c = br.new_context(viewport={"width": w, "height": h}, service_workers="block"); c.route("https://api.github.com/**", api)
        g = c.new_page(); g.on("pageerror", lambda e: errors.append(str(e))); g.goto(url); return g
    def solve(g, n):
        g.click(".tab[data-v=home]"); g.evaluate("start({mode:'k',sid:'a',n:10})")
        for i in range(n):
            g.click('#quiz .choice[data-i="0"]')
            if i < n - 1: g.click("#nx")
        g.click(".tab[data-v=home]")
    def sync(g):
        g.evaluate("Sync.run()"); g.wait_for_function("Sync.text().startsWith('最後の同期')||/ません|ください/.test(Sync.text())")
    def connect(g, k=KEY):
        g.click(".tab[data-v=home]"); g.click("text=設定・端末の同期・記録の引き継ぎ"); g.fill("#syk", k); g.click("#syf button")

    a, b = device(390, 844), device(820, 1180)
    solve(a, 6); a.wait_for_timeout(300)
    check(not calls, "設定しなければ外部と通信しない")
    connect(a, "abc"); check("キーの形が違います" in a.inner_text("#sym") and not calls, "形の違うキーは受け付けない")
    if os.environ.get("SHOT"): a.screenshot(path=os.environ["SHOT"] + "/setup.png", full_page=True)
    connect(a); a.wait_for_function("Sync.text().startsWith('最後の同期')")
    check(len(gists) == 1 and KEY not in json.dumps(gists), "スマホの記録が置き場所に入る（キーは入らない）")
    solve(b, 2); connect(b); b.wait_for_function("Sync.text().startsWith('最後の同期')")
    check(len(gists) == 1, "2台目は同じ置き場所を見つける")
    ids = a.evaluate("Object.keys(S.st)")
    check(all(b.evaluate(f"!!S.st[{i}]") for i in ids), "タブレットにスマホの記録が入る")
    if os.environ.get("SHOT"): b.screenshot(path=os.environ["SHOT"] + "/on.png", full_page=True); b.click(".tab[data-v=home]"); b.screenshot(path=os.environ["SHOT"] + "/home.png", full_page=True)
    n0 = b.evaluate(N); sync(a)
    solve(a, 3); solve(b, 4); sync(a); sync(b); sync(a)
    check(a.evaluate(N) == b.evaluate(N) == n0 + 7, "両方で解いた分が足し合わさる")
    before = calls.count("PATCH"); sync(a); check(calls.count("PATCH") == before, "変わりがなければ書き込まない")
    n1 = a.evaluate(N); solve(a, 2); mode["drop"] = True; sync(a)
    check("通信できませんでした" in a.evaluate("Sync.text()"), "通信が切れたら知らせる")
    a.reload(); a.wait_for_function("Sync.text().startsWith('最後の同期')"); sync(b)
    check(a.evaluate(N) == b.evaluate(N) == n1 + 2, "送信中に切れても二重に数えない")
    solve(a, 1); b.reload(); a.wait_for_timeout(16000); b.reload(); b.wait_for_function("Sync.text().startsWith('最後の同期')")
    check(b.evaluate(N) == n1 + 3, "ボタンを押さなくても、解いたあと自動で送られ、開くと届く")
    a.click(".tab[data-v=mockhome]"); a.evaluate("mockStart('a')")
    for _ in range(3): a.click("#mock .choice >> nth=0"); a.click("text=次 →")
    sync(a); sync(b); b.click(".tab[data-v=mockhome]"); b.click("text=続きから")
    check(b.inner_text(".mhead").startswith("問 4/60"), "スマホの模試の続きをタブレットでできる")
    b.click("text=問題の一覧・提出"); b.click("#msub"); b.click("#msub"); sync(b); sync(a)
    check(a.evaluate("S.cur===null&&S.mock.length===1") and a.is_visible("#mockhome"), "提出した結果がスマホにも出る")
    mode["code"] = 401; n2 = a.evaluate(N); sync(a); check("期限" in a.evaluate("Sync.text()") and a.evaluate(N) == n2, "キーの期限切れを知らせ、記録は残る"); mode["code"] = 0
    g = next(iter(gists.values())); keep = json.dumps(g["files"]); g["files"]["fe-app-sync.json"]["content"] = "{こわれた"
    w = calls.count("PATCH"); solve(a, 1); sync(a); check(calls.count("PATCH") == w, "置き場所の記録が読めないときは上書きしない"); g["files"] = json.loads(keep)
    a.click("text=設定・端末の同期・記録の引き継ぎ"); a.click("#sync summary"); a.click("#syoff"); a.click("#syoff")
    check(a.evaluate("!Sync.on()&&!localStorage.getItem('github_sync_token')") and a.evaluate(N) == n2 + 1, "同期をやめるとキーが消え、記録は残る")
    connect(a); a.wait_for_function("Sync.text().startsWith('最後の同期')"); check(a.evaluate(N) >= n2 + 1, "つなぎ直しても記録が残る")
    check(not errors, f"スクリプトのエラーがない {errors or ''}")
    br.close()
print(f"\n失敗 {len(failed)} 件" if failed else "\nすべて OK"); sys.exit(1 if failed else 0)
