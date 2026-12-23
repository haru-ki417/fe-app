// 画面・出題・採点・成績の保存（成績は端末の localStorage に置く。同期を設定したときだけ js/sync.js が本人の GitHub にも置く）

// ---------- 保存 ----------
const KEY="fe_v1";
let S={};
try{const r=localStorage.getItem(KEY);if(r)S=JSON.parse(r)||{};}catch(e){}
// st: 問題ごと [正解数, 解答数]／gp: ドリルのパターンごと／tp: 項目ごと／srs: 復習 [段階, 次に出す日]／gl: ドリルの直近の正誤
// mk: チェックした問題／log: 直近の解答 [分野, 正誤]／mock: 模試の記録／cur: 途中の模試／day: 日ごとの解答数／exam: 試験日（未設定なら空）／rs: リセット・読み込みをした時刻（同期用）
function initS(){["st","gp","tp","srs","gl","mk","day"].forEach(k=>S[k]=S[k]||{});["log","mock"].forEach(k=>S[k]=S[k]||[]);}
initS();
// 記録をブラウザーに消されにくくする（対応しているブラウザーだけ。断られても今までどおり動く）
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}
function store(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function save(){store();Sync.changed();}
const dayNo=d=>Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5);
const today=()=>dayNo(new Date());

Q.forEach((q,i)=>{q.id=i;q.f=TOPIC[q.t].f;q.s=FIELD[q.f].s;});
GENS.forEach(g=>{g.f=TOPIC[g.t].f;g.s=FIELD[g.f].s;});
const $=id=>document.getElementById(id);
const pc=(a,b)=>b?Math.round(a/b*100)+"%":"—";
const judge=(q,ans)=>ans===q.a;
const ansText=(q,ans)=>ans===null||ans===undefined?"未解答":q.c[ans];
const KANA="アイウエオカキク";// 選択肢の記号（本番と同じ）

// ---------- 試験日 ----------
// CBTで好きな日に受ける試験なので、決めるまでは未設定。その間は 90日後に受けるつもりのペースで今日の目標を出す
function daysLeft(){if(!S.exam)return EXAM.pace;const [y,m,d]=S.exam.split("-").map(Number);return dayNo(new Date(y,m-1,d))-today();}

// ---------- 記録 ----------
const IV=[0,1,3,7,14,30];// 復習の間隔（日）。正解で段階が上がり、間違えると今日に戻る
function record(q,ok){
  const inc=(o,k)=>{const v=o[k]||[0,0];v[1]++;if(ok)v[0]++;o[k]=v;};
  inc(S.tp,q.t);
  if(q.gen){inc(S.gp,q.k);S.gl[q.k]=ok?1:0;}
  else{
    const first=!S.st[q.id];inc(S.st,q.id);
    const s=S.srs[q.id]||[0,0];s[0]=ok?Math.min(first?2:s[0]+1,5):0;s[1]=today()+IV[s[0]];S.srs[q.id]=s;
  }
  S.log.push([q.f,ok?1:0]);if(S.log.length>2000)S.log.splice(0,S.log.length-2000);
  const d=today();S.day[d]=(S.day[d]||0)+1;
  const old=Object.keys(S.day).filter(k=>+k<d-60);old.forEach(k=>delete S.day[k]);
}
const dueList=()=>Q.filter(q=>S.srs[q.id]&&S.srs[q.id][1]<=today());
// 範囲で絞る：tid 項目／fid 分野／sid 科目
const inScope=o=>x=>o.tid?x.t===o.tid:o.fid?x.f===o.fid:o.sid?x.s===o.sid:true;
function lists(o){
  o=o||{};const K=Q.filter(inScope(o)),G=GENS.filter(inScope(o));
  const gWrong=g=>S.gl[g.k]!==undefined?S.gl[g.k]===0:false;
  return {unK:K.filter(q=>!S.st[q.id]),unG:G.filter(g=>!S.gp[g.k]),wrK:K.filter(q=>S.srs[q.id]&&S.srs[q.id][0]===0),wrG:G.filter(gWrong)};
}
const cntUn=L=>L.unK.length+L.unG.length,cntWr=L=>L.wrK.length+L.wrG.length;

// ---------- チェック（あとで見直したい問題） ----------
const markKey=q=>q.gen?q.uid:"k"+q.id;
const isMarked=q=>!!(markKey(q)&&S.mk[markKey(q)]);
function toggleMark(q){
  if(isMarked(q))delete S.mk[markKey(q)];
  else if(q.gen){q.uid=q.uid||"g"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);S.mk[q.uid]={q:q.q,c:q.c,a:q.a,e:q.e,pr:q.pr,f:q.f,s:q.s,t:q.t,k:q.k,gen:true,uid:q.uid,d:Date.now()};}
  else S.mk["k"+q.id]=Date.now();
  save();return isMarked(q);
}
function markedList(o){
  o=o||{};const ok=inScope(o);
  return Object.entries(S.mk).map(([k,v])=>k[0]==="k"?Q[+k.slice(1)]:Object.assign({},v)).filter(q=>q&&TOPIC[q.t]&&(q.s=q.s||FIELD[TOPIC[q.t].f].s)&&ok(q));
}
const markBtn=(on,js)=>`<button class="mark ${on?"on":""}" onclick="${js}">${on?"★ チェック済み":"☆ チェック"}</button>`;
function markCur(b){const on=toggleMark(set[idx]);b.outerHTML=markBtn(on,"markCur(this)");}
function filterBtns(o,cls){
  const L=lists(o),a=JSON.stringify(o).replace(/"/g,"'"),u=cntUn(L),w=cntWr(L),m=markedList(o).length;
  return `<button class="${cls}" onclick="start(Object.assign(${a},{mode:'un'}))" ${u?"":"disabled"}>未回答<b>${u}</b></button>
  <button class="${cls}" onclick="start(Object.assign(${a},{mode:'wrong'}))" ${w?"":"disabled"}>間違い<b>${w}</b></button>
  <button class="${cls}" onclick="start(Object.assign(${a},{mode:'mark'}))" ${m?"":"disabled"}>★チェック<b>${m}</b></button>`;
}

// ---------- 推定得点（科目ごと） ----------
// 分野ごとの直近40問の正答率を、本番の配分（分野の問題数）で重み付けし、1000点満点に直す。本番はIRTで採点するので、あくまで目安
const NEED_F=5;
const LINE=EXAM.pass*FULL,toPt=(c,n)=>n?Math.round(c/n*FULL/5)*5:0;// 5点きざみ
function estimateSubj(sid){
  let miss=0,sc=0;
  for(const f of FIELDS.filter(f=>f.s===sid)){const L=S.log.filter(x=>x[0]===f.id).slice(-40);if(L.length<NEED_F){miss+=NEED_F-L.length;continue;}sc+=f.m*sum(L.map(x=>x[1]))/L.length;}
  return miss?{need:miss}:{score:toPt(sc,SUBJ[sid].n)};
}
function coverage(o){o=o||{};const K=Q.filter(inScope(o)),G=GENS.filter(inScope(o));const a=K.filter(q=>S.st[q.id]).length+G.filter(g=>S.gp[g.k]).length;return {a,n:K.length+G.length};}
function topicInfo(t){
  const kq=Q.filter(q=>q.t===t.id),kg=GENS.filter(g=>g.t===t.id),seen=kq.filter(q=>S.st[q.id]).length+kg.filter(g=>S.gp[g.k]).length,all=kq.length+kg.length,st=S.tp[t.id]||[0,0];
  const acc=st[1]?st[0]/st[1]:0;
  const status=!st[1]?["未着手","s0"]:acc<0.7?["要復習","s1"]:seen<all?["途中","s2"]:["仕上がり","s3"];
  return {kq:kq.length,kg:kg.length,seen,all,st,acc,status};
}
// 今日の目標：試験の1か月前までに全問を1周し、最後の1か月は復習と模試にあてる（新しい問題は1日10〜40問）
function dailyPlan(){
  const L=lists({}),un=cntUn(L),left=daysLeft(),span=Math.max(1,left-30),due=dueList().length;
  const fresh=un?Math.min(un,40,Math.max(10,Math.ceil(un/span))):0;
  const dueT=Math.min(due,30);return {un,left,fresh,due:dueT,dueAll:due,target:fresh+dueT,done:S.day[today()]||0};
}

// ---------- 学習（ホーム） ----------
// 合格までの道すじを流れ図にする。開始 → 科目A 600点以上？ → 科目B 600点以上？ → 合格ライン
function decision(s){
  const e=estimateSubj(s.id),has=e.score!==undefined,ok=has&&e.score>=LINE;
  return `<div class="sm-row dec ${has?(ok?"pass":"low"):"none"}" aria-label="${s.name} 推定 ${has?e.score+"点":"未算出"}、合格の条件 ${LINE}点以上">
   <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M100 2 198 50 100 98 2 50Z"/></svg>
   <div class="dec-in"><span class="dec-n">${s.name}</span><span class="num dec-v">${has?e.score:"—"}</span><span class="dec-q">${LINE}点以上？</span></div>
   ${ok?"":`<span class="dec-no"><b>No</b>${has?`あと<span class="num">${LINE-e.score}</span>点`:`あと<span class="num">${e.need}</span>問で<br>推定が出る`}</span>`}</div>
   <div class="arrow ${ok?"on":""}"><span>Yes</span></div>`;
}
const MENU=[["review","今日の復習","間違えた・復習日が来た問題"],["mock","模擬試験","科目A 60問・科目B 20問の本番形式"],["weak","苦手な問題10問","正答率の低い問題から"],["code","擬似言語10問","科目Bのプログラムだけ"],["trace","トレースのドリル10問","数値が毎回変わる。答えのあとに1行ずつ動かせる"],["calc","科目Aの計算ドリル10問","基数変換・稼働率・待ち時間・損益分岐点など"]];
function home(){
  const cv=coverage(),p=dailyPlan(),lm=S.mock[S.mock.length-1];
  const ests=SUBJECTS.map(s=>estimateSubj(s.id)),passN=ests.filter(e=>e.score!==undefined&&e.score>=LINE).length,allHas=ests.every(e=>e.score!==undefined);
  const leftTxt=!S.exam?"試験日は未設定":p.left>0?`試験まで あと<b class="num">${p.left}</b>日`:p.left===0?"今日が試験日":"試験日を過ぎています";
  const act={review:`start({mode:'review'})`,mock:`go('mockhome')`,weak:`start({mode:'weak',n:10})`,code:`start({mode:'code',n:10})`,trace:`start({mode:'g',sid:'b',n:10})`,calc:`start({mode:'g',sid:'a',n:10})`};
  let h=`<section class="hero">
   <div class="flow"><div class="term"><span>開始</span>${leftTxt}<button class="link inline" onclick="go('settings')">${S.exam?"変更":"決める"}</button></div><div class="arrow on"></div>
   ${SUBJECTS.map(decision).join("")}<div class="term end ${passN===2?"on":""}"><span>合格ライン</span></div></div>
   <p class="status ${passN===2?"ok":""}">${allHas?(passN===2?"科目A・科目Bとも、合格の条件に届いています":passN?"両方そろって合格です。もう一方を伸ばしましょう":"どちらも、まず600点を目指しましょう"):"分野ごとに5問ずつ解くと、推定得点が出ます"}</p>
   <dl class="stats"><div><dt>網羅率</dt><dd class="num">${Math.round(cv.a/cv.n*100)}<small>%</small></dd><dd class="sm">${cv.a} / ${cv.n}</dd></div>
    <div><dt>今日の解答</dt><dd class="num">${p.done}</dd><dd class="sm">目標 ${p.target||"—"}問</dd></div>
    <div><dt>直近の模試</dt><dd class="num">${lm?Math.round(lm.s/lm.max*100):"—"}<small>${lm?"%":""}</small></dd><dd class="sm">${lm?(lm.pass?"条件に到達":"条件は 60%"):"まだなし"}</dd></div></dl>
  </section>
  <section class="today">
   <div class="sec-h"><h2>今日の学習</h2><span class="num">${p.done}<small> / ${p.target||"—"}</small></span></div>
   <div class="track"><i style="width:${p.target?Math.min(100,p.done/p.target*100):100}%"></i></div>
   <p class="hint">新しい問題 ${p.fresh}問と、復習 ${p.due}問。${S.exam?"試験の1か月前までに全問を1周するペースです。":"試験日を決めると、その日に合わせた量になります。"}</p>
   <button class="big" onclick="start({mode:'daily'})" ${p.target?"":"disabled"}>今日の学習を始める</button>
  </section>
  <section class="menu"><div class="sec-h"><h2>練習する</h2></div><div class="list">
   ${MENU.map(([k,lab,sub])=>`<button class="li" onclick="${act[k]}" ${k==="review"&&!p.dueAll?"disabled":""}><span class="li-t">${lab}<small>${sub}</small></span>${k==="review"?`<span class="li-n num">${p.dueAll}</span>`:""}</button>`).join("")}
   </div><div class="seg3">${filterBtns({},"big sec cnt")}</div></section>`;
  SUBJECTS.forEach(s=>{
    const scv=coverage({sid:s.id});
    h+=`<section class="fields" id="sec-${s.id}"><div class="sec-h"><h2>${s.name}<small>${s.sub}</small></h2><span class="hint">${scv.a}/${scv.n}</span></div>
    <div class="row"><button class="big sec" onclick="start({mode:'mix',sid:'${s.id}',n:10})">${s.short}を10問</button></div>`;
    FIELDS.filter(f=>f.s===s.id).forEach(f=>{
      let a=0,b=0;const K=Q.filter(q=>q.f===f.id);K.forEach(q=>{const st=S.st[q.id];if(st){a+=st[0];b+=st[1];}});
      const seen=K.filter(q=>S.st[q.id]).length,nk=K.length,ng=GENS.filter(g=>g.f===f.id);let ga=0,gb=0;ng.forEach(g=>{const st=S.gp[g.k];if(st){ga+=st[0];gb+=st[1];}});
      const acc=b?Math.round(a/b*100):null;
      h+=`<div class="fbox"><div class="frow"><div class="fname">${f.name}<small>${f.sub}</small></div><div class="facc ${acc===null?"":acc>=70?"good":"low"}"><span class="num">${acc===null?"—":acc}</span>${acc===null?"":"<small>%</small>"}</div></div>
      <div class="fmeter" title="解いた問題の割合"><i style="width:${nk?seen/nk*100:0}%"></i></div>
      <div class="row fbtns"><button class="fbtn" onclick="start({mode:'k',fid:'${f.id}',n:10})">問題 ${nk}問<b>${pc(a,b)}</b></button>
      ${ng.length?`<button class="fbtn" onclick="start({mode:'g',fid:'${f.id}',n:10})">ドリル ${ng.length}種<b>${pc(ga,gb)}</b></button>`:""}</div>
      <div class="row chips">${filterBtns({fid:f.id},"chip")}</div></div>`;
    });
    h+=`</section>`;
  });
  h+=`<section class="howto"><div class="sec-h"><h2>使い方</h2></div><ol>
   <li>毎日「今日の学習を始める」を押す。新しい問題と復習が自動で出ます。</li>
   <li>科目Bは、解いたあとに「1行ずつ動かす」で変数の変化を確かめる。自分のメモと同じになるまでが1問です。</li>
   <li>「範囲」で「要復習」「未着手」の項目をなくす。要点を読んでから10問。</li>
   <li>週に1回は模擬試験。科目Aは1問90秒、科目Bは1問5分が目安です。</li>
   <li>仕上げに、IPAが公開している<a href="https://www.ipa.go.jp/shiken/mondai-kaiotu/sg_fe/koukai/index.html" target="_blank" rel="noopener">公開問題</a>で本番の文章に慣れる。</li></ol>
   <button class="link" onclick="go('settings')">設定・端末の同期・記録の引き継ぎ</button> <span id="sys" class="small"></span></section>`;
  $("home").innerHTML=h;syncStatus();
}

// ---------- 範囲チェック ----------
function topics(){
  const cv=coverage();
  let h=`<div class="card"><p style="margin:0 0 6px"><b>出題範囲チェック</b></p>
  <p class="small" style="margin:0 0 8px">試験の出題範囲を ${TOPICS.length} の項目に分け、問題がどれだけあり、どこまで解けているかを表示します。項目をタップすると要点と練習。</p>
  <div class="meta"><span>網羅率 ${cv.a} / ${cv.n}</span><span>${Math.round(cv.a/cv.n*100)}%</span></div><div class="bar"><i style="width:${cv.a/cv.n*100}%"></i></div>
  <p class="small" style="margin:0"><span class="badge s0">未着手</span> <span class="badge s1">要復習</span>（正答率70%未満） <span class="badge s2">途中</span> <span class="badge s3">仕上がり</span></p></div>`;
  SUBJECTS.forEach(s=>{
    h+=`<h2 class="subj-h">${s.name}</h2>`;
    FIELDS.filter(f=>f.s===s.id).forEach(f=>{
      h+=`<p class="small" style="margin:12px 2px 6px"><b>${f.name}</b></p>`;
      TOPICS.filter(t=>t.f===f.id).forEach(t=>{const i=topicInfo(t);
        h+=`<button class="trow" onclick="openTopic('${t.id}')"><span class="tname">${t.name}<small>問題${i.kq}${i.kg?`・ドリル${i.kg}`:""}　${i.seen}/${i.all}　正答率 ${pc(i.st[0],i.st[1])}</small></span><span class="badge ${i.status[1]}">${i.status[0]}</span></button>`;});
    });
  });
  $("topics").innerHTML=h;
}
function openTopic(id){
  const t=TOPIC[id],i=topicInfo(t),f=FIELD[t.f];
  $("topic").innerHTML=`<button class="link" onclick="go('topics')">← 範囲チェックへ</button>
  <div class="card"><p class="small" style="margin:0">${SUBJ[f.s].name}・${f.name}</p><h2 style="margin:2px 0 4px;font-size:18px">${t.name}</h2>
  <p class="small" style="margin:0 0 8px">${t.terms}</p>
  <div class="meta"><span>解いた ${i.seen} / ${i.all}　正答率 ${pc(i.st[0],i.st[1])}</span><span class="badge ${i.status[1]}">${i.status[0]}</span></div>
  <button class="big" onclick="start({mode:'mix',tid:'${id}',n:10})">この項目を10問</button>
  <div class="row">${i.kq?`<button class="big sec" onclick="start({mode:'k',tid:'${id}'})">問題 ${i.kq}問</button>`:""}${i.kg?`<button class="big sec" onclick="start({mode:'g',tid:'${id}',n:10})">ドリル ${i.kg}種</button>`:""}</div>
  <div class="row chips">${filterBtns({tid:id},"chip")}</div></div>
  <div class="card f"><h3>要点</h3>${t.n.map(x=>`<p>・${x}</p>`).join("")}</div>`;
  go("topic");
}

// ---------- 練習の出題 ----------
let set=[],idx=0,correct=0,missed=[],hits=[],last=null,backTo="home";
function genOne(o){o=o||{};let L=o.pool||GENS.filter(inScope(o));if(!L.length)L=GENS;
  const g=pick(L),q=g.fn();q.t=g.t;q.f=g.f;q.s=g.s;q.k=g.k;q.gen=true;return q;}
function pickK(L,n){// まだ解いていない問題・正答率の低い問題を先に出す
  const w=q=>{const s=S.st[q.id];return (s?s[0]/s[1]:-1)+Math.random()*0.35;};
  L=L.map(q=>[w(q),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return n?L.slice(0,n):shuffle(L);
}
function weakSet(n){// 正答率の低い問題とパターンから
  const kq=Q.filter(q=>S.st[q.id]).map(q=>[S.st[q.id][0]/S.st[q.id][1]+Math.random()*0.2,q]);
  const gq=GENS.filter(g=>S.gp[g.k]).map(g=>[S.gp[g.k][0]/S.gp[g.k][1]+Math.random()*0.2,g]);
  const L=kq.concat(gq).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);
  return L.length?L.map(x=>x.fn?genOne({pool:[x]}):x):pickK(Q,n);
}
function start(o){
  last=o;backTo=o.tid?"topic":"home";const n=o.n;
  if(o.mode==="review")set=shuffle(dueList()).slice(0,30);
  else if(o.mode==="daily"){
    const p=dailyPlan(),due=shuffle(dueList()).slice(0,20),L=lists({});
    const fresh=shuffle(L.unK.map(q=>({q})).concat(L.unG.map(g=>({g})))).slice(0,Math.max(0,Math.min(p.fresh,30-due.length))).map(x=>x.q||genOne({pool:[x.g]}));
    set=shuffle(due.concat(fresh));if(!set.length)set=pickK(Q,10);
  }
  else if(o.mode==="mark")set=shuffle(markedList(o)).slice(0,30);
  else if(o.mode==="un"||o.mode==="wrong"){
    const L=lists(o),K=o.mode==="un"?L.unK:L.wrK,G=o.mode==="un"?L.unG:L.wrG;
    set=shuffle(K.map(q=>({q})).concat(G.map(g=>({g})))).slice(0,20).map(x=>x.q||genOne({pool:[x.g]}));}
  else if(o.mode==="code")set=pickK(Q.filter(q=>q.pr),n);
  else if(o.mode==="k")set=pickK(Q.filter(inScope(o)),n);
  else if(o.mode==="g")set=Array.from({length:n||10},()=>genOne(o));
  else if(o.mode==="weak")set=weakSet(n||10);
  else{const hasG=GENS.some(inScope(o)),N=n||10;
    const k=pickK(Q.filter(inScope(o)),hasG?Math.ceil(N*0.7):N);
    const g=hasG?Array.from({length:N-k.length},()=>genOne(o)):[];set=shuffle(k.concat(g));}
  if(!set.length){go(backTo);return;}
  idx=0;correct=0;missed=[];hits=[];go("quiz");render();
}
function render(){
  const q=set[idx],t=TOPIC[q.t];
  const order=shuffle(q.c.map((_,i)=>i));
  let h=`<div class="meta"><span><span class="stag s-${q.s}">${SUBJ[q.s].short}</span>${t.name}${q.gen?`<span class="tag g">ドリル</span>`:""}</span><span>${idx+1} / ${set.length}</span></div><div class="bar"><i style="width:${idx/set.length*100}%"></i></div>
  <div class="card qz ${q.s==="b"?"split":""}"><div class="qside"><div class="mrow">${markBtn(isMarked(q),"markCur(this)")}</div><div class="qtext">${q.q}</div></div><div class="aside">`;
  order.forEach((i,j)=>h+=`<button class="choice" data-i="${i}"><span class="no">${KANA[j]}</span><span class="ct">${q.c[i]}</span></button>`);
  h+=`<div id="fb"></div></div></div><button class="link" onclick="go(backTo)">← やめる</button>`;
  $("quiz").innerHTML=h;
  document.querySelectorAll("#quiz .choice").forEach(b=>b.onclick=()=>answer(+b.dataset.i));
  window.scrollTo(0,0);
}
function answer(ans){
  const q=set[idx],ok=judge(q,ans);
  document.querySelectorAll("#quiz .choice").forEach(b=>{b.disabled=true;const k=+b.dataset.i;if(k===q.a)b.classList.add("ok");else if(k===ans)b.classList.add("ng");});
  record(q,ok);if(ok){correct++;hits.push(q);}else missed.push(q);save();
  const due=!q.gen&&S.srs[q.id]?S.srs[q.id][1]-today():null;
  $("fb").innerHTML=`<div class="exp ${ok?"ok":"ng"}"><b class="v">${ok?"正解":"不正解"}</b>${ok?"":`<div class="small" style="margin-bottom:4px">正解：${ansText(q,q.a)}</div>`}${q.e}
  ${due!==null?`<div class="small" style="margin-top:6px">${due<=0?"今日の復習にもう一度出ます":`次の復習：${due}日後`}</div>`:""}</div>${trBtn(q)}
  <button class="big" id="nx">${idx+1<set.length?"次の問題":"結果を見る"}</button>`;
  $("nx").onclick=()=>{idx++;idx<set.length?render():result();};
  $("fb").scrollIntoView({behavior:"smooth",block:"nearest"});
}
function result(){
  let h=`<div class="card"><p class="small" style="text-align:center;margin:0">結果</p><div class="score">${correct} / ${set.length}</div>
  <p style="text-align:center;margin:0 0 12px" class="small">正答率 ${Math.round(correct/set.length*100)}%</p>`;
  if(last&&last.mode==="mark"){const r=markedList(last).length;if(r)h+=`<button class="big" id="more">もう一度チェックした問題を解く（${r}問）</button>`;}
  else if(last&&(last.mode==="un"||last.mode==="wrong")){const L=lists(last),r=last.mode==="un"?cntUn(L):cntWr(L);
    h+=r?`<button class="big" id="more">続けて解く（${last.mode==="un"?"未回答":"間違い"} 残り ${r}問）</button>`:`<p class="small" style="text-align:center;margin:0 0 10px">${last.mode==="un"?"未回答の問題はもうありません":"間違えた問題はもうありません"}</p>`;}
  else if(last&&last.mode==="daily"){const p=dailyPlan();h+=p.done<p.target?`<button class="big" id="more">今日の学習を続ける（${p.done}/${p.target}）</button>`:`<p class="small" style="text-align:center;margin:0 0 10px">今日の目標を達成しました</p>`;}
  else if(last&&last.mode!=="review")h+=`<button class="big" id="more">続けて10問</button>`;
  const hm=hits.filter(isMarked);
  if(last&&last.mode==="mark"&&hm.length)h+=`<button class="big sec" id="um">正解した ${hm.length} 問のチェックを外す</button>`;
  if(missed.length)h+=`<button class="big sec" id="rm">間違えた ${missed.length} 問をもう一度</button>`;
  h+=`<button class="big sec" onclick="go(backTo)">戻る</button></div>`;
  $("quiz").innerHTML=h;
  if($("more"))$("more").onclick=()=>start(Object.assign({},last,["un","wrong","mark","daily"].includes(last.mode)?{}:{n:10}));
  if(missed.length)$("rm").onclick=()=>{set=shuffle(missed);idx=0;correct=0;missed=[];hits=[];render();};
  if($("um"))$("um").onclick=function(){hm.forEach(q=>{if(isMarked(q))toggleMark(q);});this.outerHTML=`<p class="small" style="text-align:center;margin:0 0 10px">チェックを外しました（残り ${markedList(last).length}問）</p>`;};
  window.scrollTo(0,0);
}

// ---------- 1行ずつ動かす ----------
let TRS=[];
const trBtn=q=>q.pr?`<div class="trbox"><button class="big sec trb" onclick="openTrace(this,${TRS.push(q.pr)-1})">▶ 1行ずつ動かす</button></div>`:"";
function openTrace(b,n){
  const pr=TRS[n],box=b.parentNode,T=Pseudo.trace(pr.c,pr.call,{cls:pr.cls});let i=0;
  box.innerHTML=`<div class="tr"><p class="tr-h">${pr.call?`<code>${Pseudo.show(pr.call)}</code> を実行`:"プログラムを実行"}</p>${Pseudo.html(pr.c)}
   <div class="tr-v"></div><div class="tr-c"><button data-m="0" aria-label="最初へ">|◀</button><button data-m="-1" aria-label="1つ戻る">◀</button><input type="range" min="0" max="${T.length-1}" value="0" aria-label="手順"><button data-m="1" class="pri" aria-label="1つ進む">▶</button></div></div>`;
  const code=box.querySelector(".code"),V=box.querySelector(".tr-v"),R=box.querySelector("input");
  const show=()=>{
    const t=T[i],old=new Map(t.vars),a=t.aft||t,last=i===T.length-1;
    code.querySelectorAll(".cl").forEach(l=>l.classList.toggle("now",+l.dataset.l===t.ln));
    const L=code.querySelector(".now");if(L)code.scrollTop=Math.max(0,L.offsetTop-code.clientHeight/2);
    V.innerHTML=`<p class="tr-s">手順 <b class="num">${i+1}</b> / ${T.length}　${t.ln+1}行目${a.fn?`　${a.fn} の中`:""}</p>
     <div class="vars">${a.vars.map(([k,v])=>`<span class="${old.get(k)===v?"":"chg"}"><b>${k}</b>${Pseudo.show(v)}</span>`).join("")||"<i>変数はまだありません</i>"}</div>
     ${a.out?`<p class="tr-o">出力 <code>${Pseudo.show(a.out)}</code></p>`:""}${last&&T.val!==null&&T.val!=="未定義"?`<p class="tr-o">結果 <code>${Pseudo.show(T.val)}</code></p>`:""}`;
    R.value=i;
  };
  const mv=k=>{i=Math.max(0,Math.min(T.length-1,k));show();};
  box.querySelectorAll("[data-m]").forEach(x=>x.onclick=()=>mv(x.dataset.m==="0"?0:i+ +x.dataset.m));
  R.oninput=()=>mv(+R.value);show();
}

// ---------- 模擬試験 ----------
// 科目別（本番と同じ問題数・時間）、通し（科目A→科目B、合計の時間で計る）、ミニ（科目A 15問・科目B 5問）
const MOCKS={
 a:{name:"科目A",subs:["a"],min:90},
 b:{name:"科目B",subs:["b"],min:100},
 all:{name:"科目A＋科目B 通し",subs:["a","b"],min:190},
 mini:{name:"ミニ模試",subs:["a","b"],min:45,mini:true}
};
const mockN=(type,sid)=>MOCKS[type].mini?SUBJ[sid].mini:SUBJ[sid].n;
const mockMin=type=>MOCKS[type].min;
let timer=null,mockSubmitArm=false;
function alloc(items,total){// 最大剰余法で total を配分
  const s=sum(items.map(x=>x.w)),base=items.map(x=>Math.floor(x.w/s*total)),rem=items.map((x,i)=>[x.w/s*total-base[i],i]).sort((a,b)=>b[0]-a[0]);
  let r=total-sum(base);for(let k=0;k<r;k++)base[rem[k][1]]++;return base;
}
function mockHome(){
  const c=S.cur,H=S.mock.slice().reverse();
  let h=`<div class="card"><p style="margin:0 0 6px"><b>模擬試験</b></p>
  <p class="small" style="margin:0 0 10px">問題数・時間・分野の配分を本番に合わせます。解答中は正誤を表示しません。${EXAM.note}</p>
  ${c?`<button class="big" onclick="mockResume()">続きから（${MOCKS[c.type].name}・残り ${fmtTime(c.start+c.ms-Date.now())}）</button><button class="big sec" id="mnew">破棄して新しく始める</button>`:
  `${SUBJECTS.map(s=>`<button class="big ${s.id==="a"?"":"sec"} mbtn" onclick="mockStart('${s.id}')"><span>${s.name}</span><small>${s.n}問・${s.min}分</small></button>`).join("")}
   <button class="big sec mbtn" onclick="mockStart('all')"><span>科目A＋科目B 通し</span><small>80問・3時間10分</small></button>
   <button class="big sec mbtn" onclick="mockStart('mini')"><span>ミニ模試</span><small>A 15問・B 5問・45分</small></button>`}</div>`;
  if(H.length){
    h+=`<div class="card"><p class="small" style="margin:0 0 6px">これまでの成績（得点率）</p><div class="trend">${S.mock.slice(-12).map(m=>`<i class="${m.pass?"ok":"ng"}" style="height:${Math.max(4,Math.round(m.s/m.max*100))}%"></i>`).join("")}<span class="line60" style="bottom:${Math.round(EXAM.pass*100)}%" title="合格の目安"></span></div>
    ${tblHtml(["日付","形式","得点",""],H.slice(0,15).map(m=>[new Date(m.d).toLocaleDateString("ja-JP",{month:"numeric",day:"numeric"}),MOCKS[m.type]?MOCKS[m.type].name:"",`<b>${m.s}</b>/${m.max}`,m.pass?`<span class="badge s3">到達</span>`:`<span class="badge s1">不足</span>`]))}</div>`;
  }
  $("mockhome").innerHTML=h;
  if($("mnew"))$("mnew").onclick=function(){if(this.dataset.arm){S.cur=null;save();mockHome();}else{this.dataset.arm=1;this.textContent="もう一度押すと破棄します";}};
}
function tblHtml(head,rows){return `<table class="qt"><tr>${head.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;}
function fmtTime(ms){ms=Math.max(0,ms);const s=Math.round(ms/1000),hh=Math.floor(s/3600),mm=Math.floor(s%3600/60);return (hh?hh+":"+String(mm).padStart(2,"0"):mm)+":"+String(s%60).padStart(2,"0");}
function mockStart(type){
  const M=MOCKS[type],out=[];
  M.subs.forEach(sid=>{
    const fs=FIELDS.filter(f=>f.s===sid),ns=alloc(fs.map(f=>({w:f.m})),mockN(type,sid));
    fs.forEach((f,i)=>{
      // 分野の中で、まだ解いていない問題を先に。科目Aでドリルがある分野は2割ほどドリルを混ぜる
      const K=pickK(Q.filter(q=>q.f===f.id),0),G=GENS.filter(g=>g.f===f.id);
      const ng=sid==="a"&&G.length?Math.round(ns[i]*0.2):0,nk=Math.min(K.length,ns[i]-ng);
      const part=K.slice(0,nk).map(q=>({kid:q.id}));
      for(let j=part.length;j<ns[i];j++)part.push(G.length?genOne({pool:G}):{kid:pick(K).id});
      out.push(...shuffle(part));
    });
  });
  out.forEach(x=>x.order=shuffle(mq(x).c.map((_,i)=>i)));
  S.cur={type,qs:out,ans:out.map(()=>null),flag:out.map(()=>false),start:Date.now(),ms:mockMin(type)*60000,idx:0};save();
  mockResume();
}
const mq=x=>x.kid!==undefined?Q[x.kid]:x;
function mockResume(){if(!S.cur)return go("mockhome");if(Date.now()-S.cur.start>=S.cur.ms)return mockFinish();go("mock");mockRender();
  clearInterval(timer);timer=setInterval(()=>{if(!S.cur){clearInterval(timer);return;}const r=S.cur.start+S.cur.ms-Date.now();const el=$("mtime");if(el){el.textContent=fmtTime(r);el.classList.toggle("warn",r<10*60*1000);}if(r<=0)mockFinish();},1000);}
const answered=a=>a!==null;
function mockRender(pal){
  const M=S.cur,x=M.qs[M.idx],q=mq(x),f=FIELD[q.f],done=M.ans.filter(answered).length;mockSubmitArm=false;const paper=q.s==="b"&&!pal;
  let h=`<div class="mhead"><span>問 ${M.idx+1}/${M.qs.length}　<span class="small">解答 ${done}</span></span><span id="mtime" class="mtime">${fmtTime(M.start+M.ms-Date.now())}</span></div>
  <div class="bar"><i style="width:${done/M.qs.length*100}%"></i></div>`;
  if(pal){h+=`<div class="card"><p class="small" style="margin:0 0 8px">問題の一覧（★は見直し・色付きは解答済み）</p><div class="pal">${M.qs.map((_,i)=>`<button class="${answered(M.ans[i])?"done":""} ${i===M.idx?"cur":""}" onclick="mockGo(${i})">${i+1}${M.flag[i]?"★":""}</button>`).join("")}</div>
    <button class="big" id="msub">提出する（未解答 ${M.qs.length-done}問）</button><button class="big sec" onclick="mockRender()">問題に戻る</button></div>`;
    $("mock").innerHTML=h;$("msub").onclick=function(){if(mockSubmitArm)mockFinish();else{mockSubmitArm=true;this.textContent="もう一度押すと提出します";}};return;}
  const a=M.ans[M.idx];
  h+=`<div class="card qz ${paper?"split":""}"><div class="qside"><p class="small" style="margin:0 0 4px"><span class="stag s-${q.s}">${SUBJ[q.s].short}</span>${f.name}</p><div class="qtext">${q.q}</div></div><div class="aside">`;
  x.order.forEach((i,j)=>h+=`<button class="choice ${a===i?"sel":""}" onclick="mockPick(${i})"><span class="no">${KANA[j]}</span><span class="ct">${q.c[i]}</span></button>`);
  h+=`</div></div><div class="row"><button class="big sec" onclick="mockGo(${M.idx-1})" ${M.idx?"":"disabled"}>← 前</button>
  <button class="big sec" onclick="mockFlag()">${M.flag[M.idx]?"★ 見直し中":"☆ 見直し"}</button>
  <button class="big sec" onclick="mockGo(${M.idx+1})" ${M.idx+1<M.qs.length?"":"disabled"}>次 →</button></div>
  <button class="big" onclick="mockRender(true)">問題の一覧・提出</button>
  <button class="link" onclick="clearInterval(timer);go('mockhome')">← 中断（時間は進みます）</button>`;
  $("mock").innerHTML=h;window.scrollTo(0,0);
}
function mockPick(i){const M=S.cur,y=window.scrollY;M.ans[M.idx]=M.ans[M.idx]===i?null:i;save();mockRender();window.scrollTo(0,y);}
function mockGo(i){const M=S.cur;if(i<0||i>=M.qs.length)return;M.idx=i;save();mockRender();}
function mockFlag(){const M=S.cur;M.flag[M.idx]=!M.flag[M.idx];save();mockRender();}
function mockFinish(){
  clearInterval(timer);const M=S.cur;if(!M)return;
  const sec=Math.min(M.ms,Date.now()-M.start)/1000,byF={},byS={};
  M.qs.forEach((x,i)=>{const q=mq(x),ok=judge(q,M.ans[i]);record(q,ok);
    [[byF,q.f],[byS,q.s]].forEach(([o,k])=>{const v=o[k]||[0,0];v[1]++;if(ok)v[0]++;o[k]=v;});});
  const subs=MOCKS[M.type].subs,res=subs.map(sid=>{const v=byS[sid]||[0,0],s=toPt(v[0],v[1]);return {sid,s,max:FULL,line:LINE,pass:v[0]>=EXAM.pass*v[1],c:v[0],n:v[1]};});
  const s=sum(res.map(r=>r.s)),max=sum(res.map(r=>r.max)),pass=res.every(r=>r.pass);
  S.mock.push({d:Date.now(),type:M.type,s,max,pass,sec:Math.round(sec),subs:res.map(r=>[r.sid,r.s,r.max])});if(S.mock.length>60)S.mock.shift();
  const R=M;S.cur=null;save();
  let h=`<div class="card"><p class="small" style="text-align:center;margin:0">模擬試験の結果（${MOCKS[R.type].name}）</p><div class="score ${pass?"okc":"ngc"}">${s}<small>/ ${max}点</small></div>
  <p style="text-align:center;margin:0 0 10px">${pass?`<span class="badge s3">${res.length>1?"科目A・科目Bとも":""}合格の条件に到達</span>`:`<span class="badge s1">${res.length>1?"両方そろって合格です。":""}600点に届いていません</span>`}</p>
  ${tblHtml(["科目","正解","点数（目安）",""],res.map(r=>[SUBJ[r.sid].name,`${r.c} / ${r.n}`,`<b>${r.s}</b>/${r.max}`,r.pass?`<span class="badge s3">到達</span>`:`<span class="badge s1">あと${r.line-r.s}点</span>`]))}
  <p class="small" style="text-align:center;margin:8px 0 10px">時間 ${fmtTime(sec*1000)}</p>
  ${tblHtml(["分野","正解",""],FIELDS.filter(f=>byF[f.id]).map(f=>{const v=byF[f.id];return [f.name,`${v[0]} / ${v[1]}`,`<span class="minibar"><i style="width:${v[0]/v[1]*100}%"></i></span>`];}))}
  <button class="big" style="margin-top:10px" onclick="go('mockhome')">模試のページへ</button></div>
  <p class="small" style="margin:12px 2px 6px">見直し（タップで解説）</p>`;
  REV=R.qs.map(mq);
  R.qs.forEach((x,i)=>{const q=mq(x),a=R.ans[i],ok=judge(q,a);
    h+=`<details class="rev ${ok?"ok":"ng"}"><summary>${ok?"○":"×"} ${i+1}. ${SUBJ[q.s].short}・${TOPIC[q.t].name}</summary><div class="mrow">${markBtn(isMarked(q),`markRev(${i},this)`)}</div><div class="qtext">${q.q}</div>
    <p class="small">あなたの答え：${ansText(q,a)}<br>正解：<b>${ansText(q,q.a)}</b></p><div class="exp ${ok?"ok":"ng"}">${q.e}</div>${trBtn(q)}</details>`;});
  $("mock").innerHTML=h;go("mock");window.scrollTo(0,0);
}
let REV=[];
function markRev(i,b){const on=toggleMark(REV[i]);b.outerHTML=markBtn(on,`markRev(${i},this)`);}

// ---------- 要点（科目ごとにまとめて読む） ----------
let nsub="a";
function notes(){
  let h=`<div class="subtabs">${SUBJECTS.map(s=>`<button class="${s.id===nsub?"on":""}" onclick="nsub='${s.id}';notes()">${s.short}</button>`).join("")}</div>
  <p class="small" style="margin:0 0 10px">${SUBJ[nsub].name}の要点です。読んだら項目ごとに10問解いて確かめましょう。</p>`;
  FIELDS.filter(f=>f.s===nsub).forEach(f=>{
    h+=`<h2 class="subj-h">${f.name}</h2>`;
    TOPICS.filter(t=>t.f===f.id).forEach(t=>{
      h+=`<details class="card f note"><summary><span>${t.name}</span><small>${t.terms}</small></summary>${t.n.map(x=>`<p>・${x}</p>`).join("")}
      <button class="big sec" onclick="start({mode:'mix',tid:'${t.id}',n:10})">この項目を10問</button></details>`;
    });
  });
  $("notes").innerHTML=h;
}

// ---------- 設定・引き継ぎ ----------
function settings(){
  const st=Object.keys(S.st).length;
  $("settings").innerHTML=`<button class="link" onclick="go('home')">← 学習へ</button>
  <div class="card"><p style="margin:0 0 6px"><b>試験日</b></p>
   <p class="small" style="margin:0 0 8px">残り日数と「今日の目標」の計算に使います。CBT方式で、会場の空いている日を選んで受けられる試験なので、予約した日を入れてください（2026年12月28日から休止し、2027年1月下旬に再開の予定です。最新の情報は<a href="https://www.ipa.go.jp/shiken/mousikomi/cbt_sg_fe.html" target="_blank" rel="noopener">IPAのページ</a>で確かめてください）。</p>
   <input type="date" id="exd" value="${S.exam||""}"><div class="row" style="margin-top:8px"><button class="big sec" id="exs">保存</button><button class="big sec" id="exr">未設定に戻す</button></div></div>
  <div class="card" id="sync"></div>
  <div class="card"><p style="margin:0 0 6px"><b>記録の引き継ぎ（機種変更・別のブラウザーへ）</b></p>
   <p class="small" style="margin:0 0 8px">同期を使わずに移すときや、控えを残すときに使います。「コードを作る」で出た文字列をコピーし、新しい端末のこの画面で貼り付けて「読み込む」を押すと、記録を移せます。「ファイルに保存」で控えをファイルとして残しておくこともできます（ファイルを開いて中身を貼り付ければ読み込めます）。</p>
   <button class="big sec" id="bk">コードを作る</button>
   <textarea id="bkt" rows="4" placeholder="ここにコードが出ます／新しい端末ではここに貼り付け" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
   <div class="row"><button class="big sec" id="cp">コピー</button><button class="big sec" id="fl">ファイルに保存</button></div>
   <button class="big sec" id="rd">読み込む</button><p class="small" id="bkm" style="margin:4px 0 0"></p></div>
  <div class="card"><p style="margin:0 0 6px"><b>成績のリセット</b></p><p class="small" style="margin:0 0 8px">解いた問題 ${st}問、模試 ${S.mock.length}回分の記録をすべて消します。</p>
   <button class="big sec" id="rs">すべての記録を消す</button></div>
  <p class="small">このアプリの問題はすべて学習用に作ったオリジナルです。IPA（情報処理推進機構）とは関係ありません。合格を保証するものではないので、IPAの公開問題や参考書と組み合わせて使ってください。制度や法令は2026年12月時点の内容です。</p>`;
  syncCard();
  $("exs").onclick=()=>{const v=$("exd").value;if(/^\d{4}-\d{2}-\d{2}$/.test(v)){S.exam=v;save();go("home");}};
  $("exr").onclick=()=>{delete S.exam;save();settings();};
  const msg=t=>$("bkm").textContent=t,rd=$("rd"),disarm=()=>{delete rd.dataset.arm;rd.textContent="読み込む";};
  const solved=o=>Object.keys(o.st||{}).length,mocks=o=>(o.mock||[]).length;
  const code=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  $("bkt").oninput=disarm;
  $("bk").onclick=()=>{$("bkt").value=code();disarm();msg(`コードを作りました（解いた問題 ${solved(S)}問・模試 ${mocks(S)}回）。全部コピーして新しい端末へ。`);};
  $("cp").onclick=()=>{const t=$("bkt");if(!t.value){msg("先に「コードを作る」を押してください。");return;}t.select();const done=()=>msg("コピーしました。");try{navigator.clipboard.writeText(t.value).then(done,()=>{document.execCommand("copy");done();});}catch(e){document.execCommand("copy");done();}};
  $("fl").onclick=()=>{
    if(!$("bkt").value)$("bkt").value=code();
    const d=new Date(),name=`fe-record-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}.txt`;
    try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("bkt").value],{type:"text/plain"}));a.download=name;document.body.appendChild(a);a.click();a.remove();msg(`${name} を保存しました（保存できない環境では「コピー」を使ってください）。`);}
    catch(e){msg("この環境ではファイルに保存できません。「コピー」を使ってください。");}
  };
  rd.onclick=()=>{
    let o;try{o=JSON.parse(decodeURIComponent(escape(atob($("bkt").value.replace(/\s+/g,"")))));if(!o||typeof o!=="object"||!o.st||typeof o.st!=="object")throw 0;}
    catch(e){disarm();msg("コードを読み込めませんでした。全部コピーできているか確かめてください。");return;}
    if(!rd.dataset.arm){rd.dataset.arm=1;rd.textContent="もう一度押すと読み込みます";
      msg(`このコードの記録（解いた問題 ${solved(o)}問・模試 ${mocks(o)}回）で、この端末の今の記録（${solved(S)}問・${mocks(S)}回）を置き換えます。${Sync.on()?"同期しているほかの端末の記録も置き換わります。":""}`);return;}
    S=o;initS();S.rs=Date.now();save();disarm();msg("読み込みました。");
  };
  $("rs").onclick=function(){if(this.dataset.arm){S={rs:Date.now()};initS();save();go("home");}else{this.dataset.arm=1;this.textContent="もう一度押すとすべて消します"+(Sync.on()?"（同期しているほかの端末の記録も）":"");}};
}

// ---------- 端末の同期 ----------
const KEYURL="https://github.com/settings/personal-access-tokens/new?name=shikaku-app-sync&description="+encodeURIComponent("資格アプリの成績の同期（Gists だけ）")+"&expires_in=366&gists=write";
function syncStatus(){if($("sys"))$("sys").textContent=Sync.on()?Sync.text():"";if($("sym"))$("sym").textContent=Sync.text();}
function syncCard(){
  const on=Sync.on();
  $("sync").innerHTML=`<p style="margin:0 0 6px"><b>端末の同期</b>${on?` <span class="badge s3">オン</span>`:""}</p>`+(on?
   `<p class="small" style="margin:0 0 8px">開いたときと、解いて少したったときに自動で合わせます。もう1台でも同じキーを入れてください。</p>
   <button class="big sec" id="syn">今すぐ同期</button>
   <details class="small"><summary>キーを入れ直す・同期をやめる</summary>${syncForm("キーを入れ直す")}<button class="link" id="syoff">この端末の同期をやめる</button></details>`:
   `<p class="small" style="margin:0 0 8px">スマホとタブレットなどで、成績・復習・★チェック・途中の模試を自動で合わせます。両方で解いた分は足し合わせます。</p>
   <ol class="small steps"><li><a href="${KEYURL}" target="_blank" rel="noopener">GitHub でキーを作る</a>（ログインして、いちばん下の「Generate token」を押す）</li><li>出てきた github_pat_ で始まるキーをコピーして、下に貼り付ける</li><li>もう1台でも、この画面に同じキーを貼り付ける</li></ol>
   ${syncForm("同期を始める")}
   <p class="small" style="margin:6px 0 0">記録は自分の GitHub の「シークレット Gist」に置きます（検索には出ませんが、URL を知っている人は見られます）。キーはこの端末の中だけに保存します。人に見せたり、共用の端末に入れたりしないでください。</p>`)+
   `<p class="small" id="sym" style="margin:6px 0 0"></p>`;
  $("syf").onsubmit=e=>{e.preventDefault();if(Sync.connect($("syk").value))syncCard();};
  if(on){$("syn").onclick=()=>Sync.run();$("syoff").onclick=function(){if(!this.dataset.arm){this.dataset.arm=1;this.textContent="もう一度押すと、この端末の同期をやめます";return;}Sync.disconnect();syncCard();};}
  syncStatus();
}
const syncForm=b=>`<form id="syf"><input id="syu" type="text" name="username" value="資格アプリ同期" autocomplete="username" readonly hidden><input id="syk" type="password" name="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" aria-label="同期のキー"><button class="big sec">${b}</button></form>`;
// ほかの端末の分を取り込んだあと、見ている画面だけ新しくする（問題を解いている途中の画面はそのまま）
function applySync(o){
  const cur=JSON.stringify(S.cur||null);S=o;initS();store();
  const v=VIEWS.find(x=>!$(x).classList.contains("hide"));
  if(v==="home")home();else if(v==="topics")topics();else if(v==="mockhome")mockHome();
  else if(v==="mock"&&cur!=="null"&&cur!==JSON.stringify(S.cur||null)){if(S.cur)mockRender();else go("mockhome");}
}

// ---------- 画面切り替え ----------
const VIEWS=["home","topics","topic","mockhome","mock","notes","quiz","settings"];
const TABOF={home:"home",topics:"topics",topic:"topics",mockhome:"mockhome",mock:"mockhome",notes:"notes",quiz:null,settings:"home"};
function go(v){
  if(v!=="mock")clearInterval(timer);
  if(v==="home")home();if(v==="topics")topics();if(v==="mockhome")mockHome();if(v==="notes")notes();if(v==="settings")settings();
  VIEWS.forEach(x=>$(x).classList.toggle("hide",x!==v));
  document.body.classList.toggle("exam",v==="mock"&&!!S.cur);
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.dataset.v===TABOF[v]));
  window.scrollTo(0,0);
}
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>go(t.dataset.v));
store();
go("home");
Sync.init({key:KEY,file:"fe-app-sync.json",name:"基本情報アプリ",get:()=>S,set:applySync,onStatus:syncStatus,
  rule:{counters:["st","gp","tp"],sums:["day"],total:"tp",logMax:2000,mockMax:60,srsDay:v=>v[1]-IV[v[0]]}});
// オフライン対応（ホーム画面アプリ用）
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
  window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});
}
