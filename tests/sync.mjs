// 端末の同期で「記録が消えない・二重に数えない」ことを確かめる
// 使い方: node tests/sync.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
const ctx = vm.createContext({ console });
vm.runInContext(readFileSync(new URL("../js/sync.js", import.meta.url), "utf8"), ctx);
const { merge3, mergeFirst, same } = ctx.Sync;
const IV = [0, 1, 3, 7, 14, 30];
const c = { counters: ["st", "gp", "tp"], sums: ["day"], total: "tp", logMax: 2000, mockMax: 60, srsDay: v => v[1] - IV[v[0]] };
let failed = 0;
const ok = (x, m) => { console.log((x ? "  OK  " : "  NG  ") + m); if (!x) failed++; };
const clone = o => JSON.parse(JSON.stringify(o));
const empty = () => ({ st: {}, gp: {}, tp: {}, srs: {}, gl: {}, mk: {}, day: {}, log: [], mock: [] });
let seed = 7; const rand = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff, (seed >> 8) % n);
function answer(s, id, right, day) {
  for (const [k, i] of [["st", id], ["tp", "t" + id % 5]]) { const v = s[k][i] || [0, 0]; v[1]++; if (right) v[0]++; s[k][i] = v; }
  const q = s.srs[id] || [0, 0]; q[0] = right ? Math.min(q[0] + 1, 5) : 0; q[1] = day + IV[q[0]]; s.srs[id] = q;
  s.log.push(["f" + id % 3, right ? 1 : 0]); s.day[100] = (s.day[100] || 0) + 1;
}
const n = s => Object.values(s.st).reduce((a, v) => a + v[1], 0);

// 2台でばらばらに解いて、ばらばらの順に同期しても、解いた数がぴったり合う
let bad = 0;
for (let t = 0; t < 300; t++) {
  let R = null; const D = [{ s: empty() }, { s: empty() }], all = {}; let count = 0;
  const sync = d => { if (!R) { R = clone(d.s); d.b = clone(R); return; } const m = d.b ? merge3(c, d.b, d.s, R) : mergeFirst(c, d.s, R); d.s = clone(m); R = clone(m); d.b = clone(m); };
  sync(D[0]); sync(D[1]);
  for (let i = 0; i < 60; i++) {
    const d = D[rand(2)];
    if (rand(4) === 0) sync(d); else { const id = rand(20), r = rand(2); answer(d.s, id, r, 100 + i); all[id] = (all[id] || 0) + 1; count++; }
  }
  sync(D[0]); sync(D[1]); sync(D[0]);
  if (!same(D[0].s, D[1].s) || n(R) !== count || R.log.length !== count || (R.day[100] || 0) !== count || Object.keys(all).some(i => R.st[i][1] !== all[i])) bad++;
}
ok(bad === 0, `2台で交互に解いて同期（300 通り）：解答数がすべて合い、両方の記録が同じになる（ずれ ${bad}）`);

{ const a = empty(); for (let i = 0; i < 30; i++) answer(a, i, 1, 100); const b = clone(a); answer(b, 40, 0, 101);
  const m = mergeFirst(c, b, a); ok(n(m) === 31 && m.log.length === 31, "コードで移したあとにつないでも二重に数えない"); }
{ const a = empty(), b = empty(); answer(a, 1, 1, 100); answer(b, 2, 1, 100);
  const m = mergeFirst(c, b, a); ok(m.st[1] && m.st[2], "初めてつなぐとき、両方の端末の記録が残る"); }
{ const B = empty(); answer(B, 1, 1, 100); const L = Object.assign(empty(), { rs: 5 }), m = merge3(c, B, L, B);
  ok(n(m) === 0 && m.rs === 5, "リセットがほかの端末にも伝わる");
  const L2 = clone(B); answer(L2, 3, 1, 101); const m2 = merge3(c, B, L2, m); ok(n(m2) === 1 && m2.st[3], "リセットのあと、別の端末で新しく解いた分は残る"); }
{ const B = Object.assign(empty(), { mk: { k1: 1, k2: 1 } }), L = clone(B), R = clone(B); delete L.mk.k1; R.mk.k3 = 1;
  const m = merge3(c, B, L, R); ok(same(m.mk, { k2: 1, k3: 1 }), "★チェックは付けたのも外したのも反映される"); }
{ const B = empty(); answer(B, 1, 1, 100); const old = empty(); const m = merge3(c, B, old, B); ok(n(m) === 1, "古い画面が残っていても、置き場所の記録は減らない"); }
{ const cur = { start: 9, ans: [1, null], idx: 0 }, B = Object.assign(empty(), { cur }), L = Object.assign(clone(B), { cur: null }), R = clone(B); R.cur.ans[1] = 2;
  ok(merge3(c, B, L, R).cur === null, "提出した模試は途中に戻らない");
  ok(same(merge3(c, B, B, R).cur, R.cur), "途中の模試は、別の端末で進めたところから続けられる"); }
console.log(failed ? `\n失敗 ${failed} 件` : "\nすべて OK"); process.exit(failed ? 1 : 0);
