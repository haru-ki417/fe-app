// 問題データとドリルのテスト
// 使い方: node tests/check.mjs [生成回数]   （既定は 1 パターンあたり 2000 回）
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = p => readFileSync(join(root, p), "utf8");
const RUNS = Number(process.argv[2] || 2000);

let failed = 0;
const ok = (cond, msg) => { if (!cond) { failed++; console.error("  NG: " + msg); } };
const section = name => console.log("■ " + name);

// 乱数を固定して、失敗したときに同じ問題を再現できるようにする
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const math = Object.create(Math);
math.random = mulberry32(20261223);
const ctx = vm.createContext({ Math: math, console });
// index.html の読み込み順どおりに読む
const html = read("index.html");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
ok(scripts.at(-1) === "js/app.js", "app.js が最後に読み込まれていない");
const screen = ["js/app.js", "js/sync.js", "js/keys.js"];
vm.runInContext(scripts.filter(s => !screen.includes(s)).map(read).join("\n") +
  "\n;globalThis.__ = {EXAM, SUBJECTS, FIELDS, TOPICS, TOPIC, Q, GENS, BP, Pseudo};", ctx);
const { EXAM, SUBJECTS, FIELDS, TOPICS, TOPIC, Q, GENS, BP, Pseudo } = ctx.__;
new vm.Script(read("js/app.js")); // 画面のコードは文法だけ確かめる

section("試験の設定・科目・分野");
ok(EXAM.pass === 0.6, "合格の条件は 1000点中 600点");
ok(SUBJECTS.map(s => `${s.id}${s.n}/${s.min}`).join() === "a60/90,b20/100", "問題数・時間が本番（A 60問90分・B 20問100分）と違う");
const ids = FIELDS.map(f => f.id), inF = f => Q.filter(q => TOPIC[q.t] && TOPIC[q.t].f === f).length;
ok(new Set(ids).size === ids.length, "分野の id が重複している");
for (const s of SUBJECTS) {
  const m = FIELDS.filter(f => f.s === s.id).reduce((a, f) => a + f.m, 0);
  ok(m === s.n, `${s.name}: 分野の配分の合計 ${m} が問題数 ${s.n} と合わない`);
}
for (const f of FIELDS) ok(inF(f.id) >= f.m * 3.5, `${f.name}: 問題が ${inF(f.id)} 問しかない（模試1回分 ${f.m}問の3.5倍はほしい）`);

section(`出題範囲の項目 ${TOPICS.length} 個`);
const tids = TOPICS.map(t => t.id);
ok(new Set(tids).size === tids.length, "項目の id が重複している");
for (const t of TOPICS) {
  ok(ids.includes(t.f), `${t.id}: 分野 ${t.f} がない`);
  ok(Array.isArray(t.n) && t.n.length >= 5, `${t.id}: 要点が少ない`);
  const n = Q.filter(q => q.t === t.id).length;
  ok(n >= 5, `${t.id}（${t.name}）: 問題が ${n} 問しかない`);
}

section(`問題 ${Q.length} 問`);
const seen = new Set(), B = new Set(FIELDS.filter(f => f.s === "b").map(f => f.id));
const plain = s => s.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const tags = s => (s.match(/<(code|p|span|b|i|div|table|tr|td|th)\b/g) || []).length === (s.match(/<\/(code|p|span|b|i|div|table|tr|td|th)>/g) || []).length;
Q.forEach((q, i) => {
  const at = `問題 ${i + 1}（${plain(q.q).slice(0, 30)}…）`;
  ok(TOPIC[q.t] !== undefined, `${at}: 項目 ${q.t} がない`); if (!TOPIC[q.t]) return;
  const b = B.has(TOPIC[q.t].f);
  ok(b ? q.c.length >= 4 && q.c.length <= 8 : q.c.length === 4, `${at}: 選択肢が ${q.c.length} 個`);
  ok(new Set(q.c.map(plain)).size === q.c.length, `${at}: 選択肢が重複している`);
  ok(q.c.every(c => plain(c).trim()), `${at}: 空の選択肢がある`);
  ok(q.a === 0, `${at}: 正解は先頭に書く`);
  ok(q.e.trim().length >= 20, `${at}: 解説が短すぎる`);
  ok(!seen.has(q.q), `${at}: 同じ問題文がある`); seen.add(q.q);
  ok(!/undefined|NaN|\[object|\[\[/.test(q.q + q.c.join("") + q.e), `${at}: 表示が壊れている`);
  ok([q.q, q.e, ...q.c].every(tags), `${at}: タグの閉じ忘れ`);
});
// 正解だけが極端に長い問題（長さで答えが分かってしまう）
const longest = Q.filter(q => plain(q.c[0]).length > 20 && plain(q.c[0]).length > 1.6 * Math.max(...q.c.slice(1).map(c => plain(c).length)));
ok(longest.length <= Q.length * 0.02, `正解だけが他の1.6倍より長い問題が ${longest.length} 問：` + longest.map(q => plain(q.q).slice(0, 20)).join(" / "));

const prog = BP.filter(b => !b.sec);
section(`科目Bのプログラム ${prog.length} 問を実際に動かす`);
const exec = (src, call, cls) => { try { return Pseudo.exec(src, call, { cls }); } catch (e) {
  if (e instanceof Pseudo.PErr) return "ERR " + e.message; throw e; } };
let runs = 0;
for (const b of prog) {
  const at = `「${b.p.slice(0, 26)}…」`;
  if (b.out !== undefined) { runs++; const r = exec(b.c, b.out, b.cls); ok(r === b.a[0], `${at}: 実行結果 ${r} が正解 ${b.a[0]} と違う`); }
  else b.a.forEach((f, i) => {
    const R = b.run.map(([call, want]) => { runs++; return [exec(Pseudo.fill(b.c, [].concat(f)), call, b.cls), want]; });
    ok(!R.some(([r]) => /読めない|閉じる行|関数がない|前後を|式が途中/.test(r)), `${at}: 選択肢 ${i + 1} を読めない：${R[0][0]}`);
    const all = R.every(([r, w]) => r === w);
    if (i === 0) ok(all, `${at}: 正解を入れても動かない：${JSON.stringify(R)}`);
    else ok(!all, `${at}: 誤答 ${i + 1}（${f}）でも正しく動いてしまう`);
  });
  const pr = Q.find(q => q.pr && q.e === b.e).pr, T = Pseudo.trace(pr.c, pr.call, { cls: pr.cls });
  ok(T.length > 0 && !T.err && !T.cut, `${at}: 1行ずつ動かせない ${T.err || ""}`);
}
console.log(`  ${runs} 回実行`);

section("擬似言語の動作");
const P = (c, call) => exec(c, call);
ok(P("整数型: x <- 7\nx / 2 の商 を出力する") === "3" && P("整数型: x <- 7\nx mod 4 を出力する") === "3", "商と余り");
ok(P("整数型: x <- 2 + 3 * 4\nx を出力する") === "14", "演算の優先順位");
ok(/範囲外/.test(P("整数型の配列: a <- {1}\na[2] を出力する")), "配列の範囲外を見つける");
ok(/終わらない/.test(P("整数型: x <- 1\nwhile (x > 0)\n  x <- x + 1\nendwhile")), "無限ループを止める");
ok(P("整数型: i <- 5\nwhile (i < 5)\n  i <- 9\nendwhile\ni を出力する") === "5" && P("整数型: i <- 5\ndo\n  i <- i + 1\nwhile (i < 5)\ni を出力する") === "6", "前判定と後判定の違い");

section(`ドリル ${GENS.length} 種を ${RUNS} 回ずつ生成`);
const keys = GENS.map(g => g.k);
ok(new Set(keys).size === keys.length, "ドリルの k が重複している");
for (const g of GENS) {
  ok(TOPIC[g.t] !== undefined, `${g.k}: 項目 ${g.t} がない`);
  let bad = 0, ex = null; const N = g.k.startsWith("t_") ? Math.ceil(RUNS / 5) : RUNS;
  for (let r = 0; r < N; r++) {
    const q = g.fn();
    const good = q && typeof q.q === "string" && Array.isArray(q.c) && q.a === 0 && q.c.length === 4 && new Set(q.c).size === 4 &&
      !/undefined|NaN|Infinity|null/.test(q.q + q.c.join("|") + q.e) && q.c.every(c => String(c).trim()) && q.e.length >= 12 && (!q.pr || !/^ERR/.test(q.c[0]));
    if (!good) { bad++; ex = ex || q; }
  }
  ok(bad === 0, `${g.k}: 壊れた問題が ${bad} 回（例: ${JSON.stringify(ex)?.slice(0, 300)}）`);
}

section("ドリルの答えの検算（別の計算方法で確かめる）");
const G = k => GENS.find(g => g.k === k).fn, n1 = (s, re) => s.match(re).slice(1).map(Number);
for (let r = 0; r < RUNS; r++) {
  let q = G("b2d")(); const b = q.q.match(/2進数 ([01]+)/)[1]; ok(q.c[0] === String(parseInt(b, 2)), `b2d: ${b} → ${q.c[0]}`);
  q = G("comp2")(); const v = +q.q.match(/−(\d+)/)[1]; ok(parseInt(q.c[0], 2) === 256 - v, `comp2: −${v} → ${q.c[0]}`);
  q = G("frac")(); { const x = +q.q.match(/10進数の ([\d.]+)/)[1], y = parseInt(q.c[0].slice(2), 2) / 2 ** (q.c[0].length - 2); ok(x === y, `frac: ${x} → ${q.c[0]}`); }
  q = G("shiftmul")(); { const x = 7, n = +q.q.match(/x を (\d+) 倍/)[1]; const val = s => s.split("と、").reduce((a, t) => { const m = t.match(/(\d)ビット/); return a + (m ? x << +m[1] : x); }, 0);
    ok(val(q.c[0]) === x * n && q.c.slice(1).every(c => val(c) !== x * n), `shiftmul: ${n} → ${q.c[0]}`); }
  q = G("hosts")(); const p = +q.q.match(/\/(\d+)/)[1]; ok(q.c[0] === (2 ** (32 - p) - 2) + "台", `hosts: /${p} → ${q.c[0]}`);
  q = G("netaddr")(); { const [, addr, pre] = q.q.match(/(\d+\.\d+\.\d+\.\d+)\/(\d+)/); const last = +addr.split(".")[3], sz = 2 ** (32 - +pre);
    ok(+q.c[0].split(".")[3] === Math.floor(last / sz) * sz, `netaddr: ${addr}/${pre} → ${q.c[0]}`); }
  q = G("avail")(); { const [a1, a2] = [...q.q.matchAll(/稼働率 ([\d.]+)/g)].map(m => +m[1]); const e = /並列/.test(q.q) ? 1 - (1 - a1) * (1 - a2) : a1 * a2; ok(Math.abs(+q.c[0] - e) < 0.0006, `avail: ${a1},${a2} → ${q.c[0]}`); }
  q = G("rpn")(); { const st = []; q.q.match(/「(.+?)」/)[1].split(" ").forEach(t => { if (/\d/.test(t)) st.push(+t); else { const y = st.pop(), x = st.pop(); st.push(t === "＋" ? x + y : t === "−" ? x - y : x * y); } });
    ok(String(st[0]).replace("-", "−") === q.c[0], `rpn: ${q.q} → ${q.c[0]}`); }
  q = G("hash")(); { const m = +q.q.match(/キーを (\d+) で/)[1], x = +q.q.match(/キー (\d+) と/)[1]; ok(+q.c[0] % m === x % m && q.c.slice(1).every(c => +c % m !== x % m), `hash: ${x} mod ${m} → ${q.c.join()}`); }
  q = G("paging")(); { const R = q.q.match(/ページを ([\d→]+)/)[1].split("→").map(Number), lru = /LRU 方式/.test(q.q); let F = 0; const at = new Map();
    R.forEach((x, t) => { if (at.has(x)) { if (lru) at.set(x, t); return; } F++; if (at.size === 3) at.delete([...at].sort((a, b) => a[1] - b[1])[0][0]); at.set(x, t); });
    ok(q.c[0] === F + "回", `paging: ${q.q} → ${q.c[0]}（${F}）`); }
  q = G("path")(); { const [a, bb, c, d, e] = [...q.q.matchAll(/<td>(\d+)<\/td><\/tr>/g)].map(m => +m[1]); ok(q.c[0] === Math.max(a + c, Math.max(a, bb) + d) + e + "日", `path → ${q.c[0]}`); }
  q = G("bep")(); { const [s, vv, f] = n1(q.q, /売上高 (\d+)万円、変動費 (\d+)万円、固定費 (\d+)/); ok(Math.abs(+q.c[0].replace(/[,万円]/g, "") - f / (1 - vv / s)) < 1, `bep: ${q.q} → ${q.c[0]}`); }
}

section("オフライン用のファイル");
const sw = read("sw.js");
const files = [...sw.matchAll(/"\.\/([^"]*)"/g)].map(m => m[1]).filter(Boolean);
for (const f of files) ok(existsSync(join(root, f)), `sw.js の ${f} がない`);
for (const s of [...scripts, ...[...html.matchAll(/href="((?:css|icons|fonts)\/[^"]+)"/g)].map(m => m[1])]) ok(files.includes(s), `sw.js に ${s} が入っていない`);

console.log(failed ? `\n失敗 ${failed} 件` : "\nすべて OK");
process.exit(failed ? 1 : 0);
