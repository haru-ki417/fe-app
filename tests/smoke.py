"""スマホ幅のブラウザーで開き、練習・擬似言語を1行ずつ動かす・範囲・模擬試験・要点・引き継ぎ・オフライン起動まで通るか確かめる。

使い方: pip install playwright && playwright install chromium
        python3 tests/smoke.py            （CHROME_PATH で使うブラウザーを指定できる）
"""
import functools, http.server, os, socketserver, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
handler = functools.partial(Quiet, directory=ROOT)
server = socketserver.TCPServer(("127.0.0.1", 0), handler)
port = server.server_address[1]
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://localhost:{port}/"
SHOTS = os.environ.get("SHOTS")  # 画面写真を保存するフォルダ（README用）

failed = []
def check(cond, msg):
    print(("  OK  " if cond else "  NG  ") + msg)
    if not cond: failed.append(msg)

def shot(page, name, full=False):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        page.screenshot(path=os.path.join(SHOTS, name + ".png"), full_page=full)

# 横にはみ出している要素を探す（文字切れ）
OVERFLOW = """(sel)=>{const r=document.querySelector(sel),bad=[];const W=document.documentElement.clientWidth;
 r.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&b.right>W+1&&!e.closest('.tblwrap'))bad.push(e.className+':'+e.textContent.trim().slice(0,20));});return bad.slice(0,5);}"""

def answer_current(page, correct=True):
    page.click(f'#quiz .choice[data-i="{0 if correct else 1}"]')

with sync_playwright() as p:
    opts = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    browser = p.chromium.launch(**opts)
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(url)
    check(page.locator(".fbox").count() == page.evaluate("FIELDS.length"), "学習ホームに全分野が並ぶ")
    check(page.locator(".dec").count() == 2, "流れ図に科目A・科目Bの判断が並ぶ")
    check("試験日は未設定" in page.inner_text(".hero"), "試験日を決めるまでは未設定と出る")
    for w in (320, 390):
        page.set_viewport_size({"width": w, "height": 844})
        check(page.evaluate(OVERFLOW, "#home") == [], f"ホームに横のはみ出しがない（幅{w}）")
    page.evaluate("navigator.serviceWorker.ready")
    time.sleep(1)

    # 今日の学習を最後まで解く（正解と不正解をまぜる）
    page.click("text=今日の学習を始める")
    n = page.evaluate("set.length")
    check(n >= 10, f"今日の学習が {n} 問出る")
    for i in range(n):
        answer_current(page, correct=(i % 4 != 0))
        page.click("#nx")
    check("結果" in page.inner_text("#quiz"), "今日の学習の結果が出る")

    # 科目Bの全問：はみ出しがなく、1行ずつ最後まで動かせる
    page.set_viewport_size({"width": 360, "height": 780})
    bad = page.evaluate("""(ov)=>{const f=eval('('+ov+')'),bad=[];Q.filter(q=>q.s==='b').forEach(q=>{set=[q];idx=0;correct=0;missed=[];hits=[];last={mode:'k'};go('quiz');render();
      if(f('#quiz').length)bad.push('はみ出し '+q.q.slice(0,30));document.querySelector('#quiz .choice[data-i="0"]').click();
      if(!q.pr)return;document.querySelector('.trb').click();const r=document.querySelector('.tr input');r.value=r.max;r.oninput();
      if(!document.querySelector('.cl.now')||f('#quiz').length)bad.push('動かす '+q.q.slice(0,30));});return bad;}""", OVERFLOW)
    check(bad == [], f"科目Bの全問が横にはみ出さず、1行ずつ最後まで動く {bad[:3]}")
    page.set_viewport_size({"width": 390, "height": 844})
    page.evaluate("S={};initS();save();set=[Q.find(q=>q.q.includes('関数 gcd は'))];idx=0;correct=0;missed=[];hits=[];last={mode:'k'};go('quiz');render()")
    check(page.locator(".blk").count() == 2, "空欄が A・B の枠で出る")
    shot(page, "problem", True)
    answer_current(page)
    page.click("#quiz .trb")
    v0 = page.inner_text(".vars")
    for _ in range(5): page.click(".tr-c .pri")
    check(page.inner_text(".vars") != v0 and page.locator(".cl.now").count() == 1, "▶ で進むと、動いている行と変数の値が変わる")
    page.locator(".exp").scroll_into_view_if_needed(); page.wait_for_timeout(400)
    page.evaluate("document.querySelector('.exp').scrollIntoView()"); shot(page, "trace")

    # ドリル
    for lab in ("トレースのドリル10問", "科目Aの計算ドリル10問", "擬似言語10問"):
        page.evaluate("go('home')")
        page.click(f"text={lab}")
        for i in range(10):
            answer_current(page)
            page.click("#nx")
        check("10 / 10" in page.inner_text("#quiz"), f"「{lab}」を全問正解すると 10/10")

    # 科目ごとの10問と、推定得点
    for sid in ["a", "b"]:
        page.evaluate(f"start({{mode:'mix',sid:'{sid}',n:10}})")
        check(page.evaluate(f"set.length===10&&set.every(q=>q.s==='{sid}')"), f"科目{sid.upper()} の10問はその科目だけから出る")
        for i in range(10):
            answer_current(page, correct=(i != 3))
            page.click("#nx")
    page.evaluate("S.log=[];FIELDS.forEach(f=>{for(let i=0;i<5;i++)S.log.push([f.id,f.s==='a'?(i%5?1:0):i%2]);});S.exam='2027-03-20';save();go('home')")
    check(page.locator(".dec.pass").count() == 1 and page.locator(".dec.low").count() == 1 and not page.locator(".term.end.on").count(), "片方だけ600点以上なら、合格ラインには届かない")
    check("800" in page.inner_text(".hero") and "400" in page.inner_text(".hero"), "推定得点は 正答率×1000点")
    shot(page, "home")
    page.evaluate("S.log=[];FIELDS.forEach(f=>{for(let i=0;i<5;i++)S.log.push([f.id,i%5?1:0]);});save();go('home')")
    check(page.locator(".term.end.on").count() == 1, "両方600点以上で合格ラインに届く")
    page.emulate_media(color_scheme="dark"); page.evaluate("go('home')"); shot(page, "home-dark"); page.emulate_media(color_scheme="light")

    # 間違いだけ・チェック
    w = page.evaluate("cntWr(lists({}))")
    check(w > 0, f"間違えた問題が {w} 問たまる")
    page.evaluate("start({mode:'wrong'})")
    page.click("#quiz .mark")
    check(page.evaluate("markedList({}).length") == 1, "☆でチェックできる")
    answer_current(page); page.click("#nx")
    check(page.evaluate("cntWr(lists({}))") < w, "間違いは正解すると外れる")

    # 範囲と要点
    page.click('.tab[data-v="topics"]')
    check(page.locator(".trow").count() == page.evaluate("TOPICS.length"), "範囲に全項目が並ぶ")
    shot(page, "topics")
    page.locator(".trow").first.click()
    check("要点" in page.inner_text("#topic"), "項目を開くと要点が出る")
    page.click('.tab[data-v="notes"]')
    for sid in ["b", "a"]:
        page.evaluate(f"nsub='{sid}';notes()")
        check(page.locator("details.note").count() == page.evaluate(f"TOPICS.filter(t=>FIELD[t.f].s==='{sid}').length"), f"要点（科目{sid.upper()}）に全項目が並ぶ")
    page.evaluate("document.querySelectorAll('details.note').forEach(d=>d.open=true)")
    check(page.evaluate(OVERFLOW, "#notes") == [], "要点に横のはみ出しがない")

    # 模擬試験
    page.click('.tab[data-v="mockhome"]')
    page.click("#mockhome .mbtn >> nth=0")
    M = page.evaluate("({n:S.cur.qs.length,s:[...new Set(S.cur.qs.map(x=>mq(x).s))].join(),ms:S.cur.ms,ids:S.cur.qs.filter(x=>x.kid!==undefined).map(x=>x.kid)})")
    check(M["n"] == 60 and M["s"] == "a" and M["ms"] == 90 * 60000, "科目Aの模試は60問・90分")
    check(len(M["ids"]) == len(set(M["ids"])), "模試の中で同じ問題が重ならない")
    for i in range(60):
        if i == 20:
            page.reload(); page.click('.tab[data-v="mockhome"]'); page.click("text=続きから")
            check(page.evaluate("S.cur.idx") == 20, "閉じても続きから再開できる")
        page.evaluate("mockPick(0)")
        if i < 59: page.evaluate("mockGo(S.cur.idx+1)")
    page.click("text=問題の一覧・提出"); page.click("#msub"); page.click("#msub")
    t = page.inner_text("#mock")
    check("1000" in t and "合格の条件に到達" in t, "全問正解で1000点")
    page.evaluate("mockStart('b')")
    M = page.evaluate("({n:S.cur.qs.length,ms:S.cur.ms,sec:S.cur.qs.filter(x=>mq(x).f==='g_sec').length})")
    check(M["n"] == 20 and M["ms"] == 100 * 60000 and M["sec"] == 4, "科目Bの模試は20問・100分（情報セキュリティ4問）")
    page.evaluate("mockGo(5)"); shot(page, "mock")
    for k in range(20): page.evaluate(f"mockGo({k});mockPick({0 if k < 11 else 1})")
    page.evaluate("mockFinish()")
    t = page.inner_text("#mock")
    check("550" in t and "届いていません" in t, "11/20 は550点で不合格")
    check(page.locator("#mock .trb").count() >= 14, "見直しからも1行ずつ動かせる")
    shot(page, "mock-result")
    page.evaluate("mockStart('all')")
    o = page.evaluate("S.cur.qs.map(x=>mq(x).s).join('')")
    check(o == "a" * 60 + "b" * 20 and page.evaluate("S.cur.ms") == 190 * 60000, "通しは80問・190分で本番の順")
    page.evaluate("S.cur=null;save();mockStart('mini')")
    check(page.evaluate("S.cur.qs.length") == 20, "ミニ模試は20問")
    page.evaluate("S.cur=null;save();go('mockhome')")

    # パソコンの幅：左に問題、右に解答欄
    page.set_viewport_size({"width": 1280, "height": 860})
    page.evaluate("set=[Q.find(q=>q.q.includes('関数 merge は'))];idx=0;last={mode:'k'};go('quiz');render()")
    check(page.evaluate("document.querySelector('#quiz .aside').getBoundingClientRect().left>document.querySelector('#quiz .qtext').getBoundingClientRect().right"), "パソコンでは問題と解答欄が左右に並ぶ")
    page.keyboard.press("1"); check(page.locator("#fb .exp").count() == 1, "キーボードで答えられる")
    page.wait_for_timeout(300); shot(page, "desktop")
    page.set_viewport_size({"width": 390, "height": 844})

    # 試験日の変更と記録の引き継ぎ
    page.evaluate("go('settings')")
    page.click("#exr"); check(page.evaluate("S.exam===undefined"), "試験日を未設定に戻せる")
    page.click("#bk")
    code = page.input_value("#bkt")
    solved = page.evaluate("Object.keys(S.st).length")
    page.evaluate("S={};initS();save()")
    page.fill("#bkt", code); page.click("#rd"); page.click("#rd")
    check(page.evaluate("Object.keys(S.st).length") == solved and solved > 0, f"コードで記録（{solved}問）を戻せる")

    # 通信を切っても起動して解ける
    ctx.set_offline(True)
    page.reload()
    page.click("text=擬似言語10問")
    check(page.locator("#quiz .choice").count() >= 4, "オフラインでも起動して解ける")
    ctx.set_offline(False)

    check(not errors, "画面のエラーがない" + ("：" + " / ".join(errors[:3]) if errors else ""))
    browser.close()

server.shutdown()
print("\n" + (f"失敗 {len(failed)} 件" if failed else "すべて OK"))
raise SystemExit(1 if failed else 0)
