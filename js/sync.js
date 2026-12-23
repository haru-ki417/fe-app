// 端末どうしの成績の同期（使うと決めた人だけ。設定しなければ外部とは一切通信しない）
// 置き場所は本人の GitHub の「シークレット Gist」。読む → 合わせる → 書く、の順に行う。
// 前回合わせたときの成績（base）を端末に残しておき、「そのあとこの端末で増えた分」だけを足す。両方の端末で解いても消えず、二重にも数えない。
(function(root){
"use strict";
const clone=o=>JSON.parse(JSON.stringify(o));
const stable=o=>Array.isArray(o)?"["+o.map(stable).join()+"]":o&&typeof o==="object"?"{"+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+stable(o[k])).join()+"}":JSON.stringify(o===undefined?null:o);
const same=(a,b)=>stable(a)===stable(b);
const keysOf=(...a)=>[...new Set(a.flatMap(o=>Object.keys(o||{})))];

// c: {counters:[回数を足す項目], sums:[数字を足す項目], total:解答数の項目, logMax, mockMax, srsDay:v=>解いた日}
function pickCur(l,r){// 途中の模試が両方で変わっていたとき
  if(!l||!r)return l||r||null;
  if(l.start!==r.start)return l.start>r.start?l:r;
  const n=m=>m.ans.filter(a=>a!==null).length;return n(r)>n(l)?r:l;
}
const pickSrs=(c,l,r)=>{const a=c.srsDay(l),b=c.srsDay(r);return a!==b?(a>b?l:r):(l[0]<=r[0]?l:r);};
function mergeMock(c,...L){const m=new Map();L.forEach(a=>(a||[]).forEach(x=>m.set(x.d,x)));return [...m.values()].sort((a,b)=>a.d-b.d).slice(-c.mockMax);}
const total=(c,s)=>Object.values(s[c.total]||{}).reduce((n,v)=>n+v[1],0);

// 初めてつなぐとき：どこまで同じ記録か分からないので、問題ごとに解答数の多い方を採る（コードで移した記録を二重に数えない）
function mergeFirst(c,L,R){
  const o=Object.assign(clone(R),{});
  for(const k of keysOf(L,R)){
    const l=L[k],r=R[k];
    if(k==="log"){const a=l||[],b=r||[];let p=0;while(p<a.length&&p<b.length&&same(a[p],b[p]))p++;o.log=b.concat(a.slice(p)).slice(-c.logMax);}
    else if(k==="mock")o.mock=mergeMock(c,r,l);
    else if(k==="cur")o.cur=pickCur(l,r);
    else if(k==="rs")o.rs=Math.max(l||0,r||0);
    else if(l===undefined||l===null)continue;
    else if(r===undefined||r===null)o[k]=l;
    else if(typeof l==="object"&&!Array.isArray(l)){
      o[k]=Object.assign({},r);
      for(const i in l){
        if(!(i in r))o[k][i]=l[i];
        else if(c.counters.includes(k))o[k][i]=l[i][1]>r[i][1]?l[i]:r[i];
        else if(k==="srs")o[k][i]=pickSrs(c,l[i],r[i]);
        else if((c.sums||[]).includes(k))o[k][i]=Math.max(l[i],r[i]);
      }
    }
  }
  return clone(o);
}
// 2回目から：B＝前回合わせた成績、L＝この端末、R＝置き場所
function merge3(c,B,L,R){
  if((L.rs||0)>(B.rs||0)){// この端末でリセット・コードの読み込みをした → それをほかの端末にも及ぼす
    if((L.rs||0)>=(R.rs||0))return clone(L);
    B={};
  }
  const o={};
  for(const k of keysOf(L,R)){
    const b=B[k],l=L[k],r=R[k];
    if(k==="log"){const n=Math.min((l||[]).length,Math.max(0,total(c,L)-total(c,B)));o.log=(r||[]).concat(n?l.slice(-n):[]).slice(-c.logMax);}
    else if(k==="mock"){const had=new Set((b||[]).map(x=>x.d));o.mock=mergeMock(c,r,(l||[]).filter(x=>!had.has(x.d)));}
    else if(k==="rs")o.rs=Math.max(l||0,r||0);
    else if(k==="cur"){
      if(same(l,b))o.cur=r;else if(same(r,b))o.cur=l;
      else if(!l&&b&&r&&r.start===b.start||!r&&b&&l&&l.start===b.start)o.cur=null;  // 片方で提出・破棄した
      else o.cur=pickCur(l,r);
      if(o.cur===undefined)o.cur=null;
    }
    else if(c.counters.includes(k)){
      o[k]=clone(r||{});
      for(const i in l||{}){const lb=(b&&b[i])||[0,0],v=o[k][i]||[0,0];const d=l[i].map((x,j)=>Math.max(0,x-lb[j]));if(d.some(x=>x>0))o[k][i]=v.map((x,j)=>x+d[j]);}
    }
    else if((c.sums||[]).includes(k)){// 日ごとの解答数など、数字だけの項目
      o[k]=clone(r||{});
      for(const i in l||{}){const d=l[i]-((b&&b[i])||0);if(d>0)o[k][i]=(o[k][i]||0)+d;}
    }
    else if((l&&typeof l==="object"&&!Array.isArray(l))||(r&&typeof r==="object"&&!Array.isArray(r))){
      o[k]={};
      for(const i of keysOf(l,r)){
        const bv=(b||{})[i],lv=(l||{})[i],rv=(r||{})[i];
        const v=k==="srs"&&lv&&rv?pickSrs(c,lv,rv):same(lv,bv)?rv:lv;
        if(v!==undefined)o[k][i]=v;
      }
    }
    else o[k]=same(l,b)?r:l;
  }
  return clone(o);
}

// ---------- 通信 ----------
const API="https://api.github.com",TOKEN="github_sync_token";
const WAIT=4000,GAP=15000;  // 解いてから送るまで・送る間隔（続けて解いても送りすぎない）
let A=null,wired=false,C={},busy=false,again=false,timer=null,lastRun=0,state="off",note="",epoch=0;
const ls={get:k=>{try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{localStorage.setItem(k,v);},del:k=>{try{localStorage.removeItem(k);}catch(e){}}};
const rnd=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const saveC=()=>ls.set(A.key+"_sync",JSON.stringify(C));
const token=()=>ls.get(TOKEN)||"";
function show(s,n){state=s;note=n||"";if(A&&A.onStatus)A.onStatus();}
class Fail extends Error{constructor(code){super("sync "+code);this.code=code;}}
async function call(method,path,body){
  const res=await fetch(API+path,{method,cache:"no-store",headers:Object.assign({Accept:"application/vnd.github+json",Authorization:"Bearer "+token()},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
  if(!res.ok)throw new Fail(res.status);
  return res.json();
}
async function find(){// いちばん古いものを使う（2台で同時に作ってしまっても同じものに寄る）
  let hit=null;
  for(let p=1;p<=10;p++){const L=await call("GET",`/gists?per_page=100&page=${p}`);L.forEach(g=>{if(g.files&&g.files[A.file]&&(!hit||g.created_at<hit.created_at))hit=g;});if(L.length<100)break;}
  return hit?hit.id:null;
}
async function read(id){
  const g=await call("GET","/gists/"+id),f=g.files&&g.files[A.file];if(!f)throw new Fail(404);
  let t=f.content;if(f.truncated){const r=await fetch(f.raw_url,{cache:"no-store"});if(!r.ok)throw new Fail(r.status);t=await r.text();}
  let d;try{d=JSON.parse(t);}catch(e){throw new Fail("data");}
  if(!d||!d.s||typeof d.s!=="object"||!d.s.st||typeof d.s.st!=="object")throw new Fail("data");  // 読めないものを上書きしない
  d.seen=d.seen||{};return d;
}
async function write(id,seen,ep){
  const n=rnd(),s=clone(A.get());C.pend={n,s};saveC();
  const body={files:{[A.file]:{content:JSON.stringify({app:A.key,at:Date.now(),seen:Object.assign({},seen,{[C.dev]:n}),s})}}};
  const g=id?await call("PATCH","/gists/"+id,body):await call("POST","/gists",Object.assign({description:A.name+" の成績（端末の同期用）",public:false},body));
  if(ep!==epoch)return;
  C.gist=g.id;C.base=s;C.pend=null;saveC();
}
async function once(ep){
  if(!C.gist){C.gist=await find();if(ep!==epoch)return;if(!C.gist)return write(null,{},ep);saveC();}
  let d;
  try{d=await read(C.gist);}catch(e){if(e.code!==404||ep!==epoch)throw e;C.gist=null;C.base=null;C.pend=null;saveC();const id=await find();if(ep!==epoch)return;if(!id)return write(null,{},ep);C.gist=id;d=await read(id);}
  if(ep!==epoch)return;
  const L=A.get();
  // 送ったあと返事を受け取る前に閉じた場合は、送った内容がもう置き場所に入っている
  const B=C.pend&&d.seen[C.dev]===C.pend.n?C.pend.s:C.base;
  const M=B?merge3(A.rule,B,L,d.s):mergeFirst(A.rule,L,d.s),changed=!same(M,L);
  C.base=d.s;C.pend=null;
  if(changed)A.set(M);
  saveC();
  if(!same(M,d.s))await write(C.gist,d.seen,ep);
}
async function run(){
  clearTimeout(timer);timer=null;
  if(!A||!token())return;
  if(busy){again=true;return;}
  if(navigator.onLine===false){show("wait","オフラインです。つながったら同期します。");return;}
  busy=true;again=false;lastRun=Date.now();show("run","同期しています…");const ep=epoch;
  try{await once(ep);if(ep===epoch){C.at=Date.now();saveC();show("ok");}}
  catch(e){
    if(ep===epoch)show("ng",e.code===401?"キーが正しくないか、期限が切れています。新しいキーを入れてください。"
      :e.code===403||e.code===429?"GitHub に断られました。キーの「Gists」の権限を確かめるか、しばらく待ってください。"
      :e.code===404?"置き場所に書き込めませんでした。キーの「Gists」の権限を確かめてください。"
      :e.code==="data"?"GitHub 側の記録を読めませんでした。この端末の記録はそのまま残っています。"
      :"通信できませんでした。次に開いたときにもう一度同期します。");
  }
  busy=false;if(again&&token())changed();
}
function changed(){if(!A||!token())return;if(busy){again=true;return;}if(!timer)timer=setTimeout(run,Math.max(WAIT,lastRun+GAP-Date.now()));}
function init(o){
  A=o;try{C=JSON.parse(ls.get(A.key+"_sync"))||{};}catch(e){C={};}
  if(!C.dev)C.dev=rnd();
  if(!token())return;
  state="ok";listen();run();
}
function listen(){// 開き直したとき・閉じる直前（送り残しがあれば）・電波が戻ったとき
  if(wired)return;wired=true;
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"||timer)run();});
  window.addEventListener("online",run);
}
function connect(t){// キーを入れる・入れ直す
  t=String(t).replace(/\s+/g,"");
  if(!/^(github_pat_|ghp_)\w{20,}$/.test(t)){show(on()?state:"off","キーの形が違います。github_pat_ で始まる文字列を全部貼り付けてください。");return false;}
  const first=!token();ls.set(TOKEN,t);if(first){epoch++;C={dev:C.dev};saveC();listen();}
  run();return true;
}
function disconnect(){epoch++;clearTimeout(timer);timer=null;again=false;ls.del(TOKEN);C={dev:C.dev||rnd()};saveC();show("off","この端末の同期をやめました。記録は端末に残っています。");}
const on=()=>!!token();
function text(){
  if(!on())return note;
  if(state==="ok"&&C.at){const d=new Date(C.at);return `最後の同期 ${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`;}
  return note;
}
root.Sync={init,connect,disconnect,changed,run,on,text,merge3,mergeFirst,same};
})(typeof window!=="undefined"?window:globalThis);
