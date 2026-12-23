// 表から作る問題と計算問題（出題のたびに数値・組み合わせが変わる）
// どの関数も {q:問題文, c:選択肢（先頭が正解）, a:0, e:解説} を返す。選択肢は画面で並べ替える。pr を付けると「1行ずつ動かす」が使える
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const sum=a=>a.reduce((s,v)=>s+v,0);
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const uniq=a=>[...new Set(a)];
// 正解と、正解と重ならないまちがいを合わせて4択にする
function mk(q,ans,wrongs,e){const c=[ans];for(const w of shuffle(uniq(wrongs)))if(!c.includes(w)&&c.length<4)c.push(w);return {q,c,a:0,e};}
// 数値の選択肢：よくある誤りの値を先に使い、足りなければ近い値で埋める
function mkN(q,ans,cands,e,fmt){
  fmt=fmt||(v=>String(v));const c=[fmt(ans)];
  for(const w of uniq(cands))if(Number.isFinite(w)&&w>0&&!c.includes(fmt(w))&&c.length<4)c.push(fmt(w));
  let k=1;while(c.length<4&&k<60){const step=Math.max(1,Math.round(Math.abs(ans)*0.1));const w=ans+(k%2?1:-1)*Math.ceil(k/2)*step;k++;if(w>0&&!c.includes(fmt(w)))c.push(fmt(w));}
  return {q,c,a:0,e};
}
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
const tbl=(head,rows)=>`<table class="qt"><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
const pad=(s,n)=>s.padStart(n,"0");
const bin=(v,n)=>pad(v.toString(2),n||1);
const hex=v=>v.toString(16).toUpperCase();
const pct=v=>r1(v*100)+"%";

const GENS=[];
const add=(t,k,fn)=>GENS.push({t,k,fn});

// ================= 科目A：計算・暗記 =================
add("a_num","b2d",()=>{const v=ri(37,250),b=bin(v,8);
  const near=[v+16,v-16,v+2,v-2,v+32,parseInt(b.split("").reverse().join(""),2)];
  return mkN(`2進数 ${b} を10進数で表したものはどれか。`,v,near,`各桁の重み（128・64・32・16・8・4・2・1）のうち1の桁を足す：${b.split("").map((x,i)=>x==="1"?2**(7-i):null).filter(x=>x!==null).join("＋")}＝${v}。`);});
add("a_num","d2b",()=>{const v=ri(20,250),ans=bin(v,8);
  const w=[v+1,v-1,v+4,v^16,v^64,v+8].filter(x=>x>0&&x<256).map(x=>bin(x,8));
  return mk(`10進数 ${v} を8桁の2進数で表したものはどれか。`,ans,w,`${v} を2で割り続けて余りを下から並べる、または ${v}＝${ans.split("").map((x,i)=>x==="1"?2**(7-i):null).filter(x=>x!==null).join("＋")} から、${ans}。`);});
add("a_num","h2b",()=>{const v=ri(17,254),h=hex(v).padStart(2,"0"),ans=bin(v,8);
  const w=[v^1,v^128,v^8,((v&15)<<4)|(v>>4),v^2].filter(x=>x!==v).map(x=>bin(x,8));
  return mk(`16進数 ${h} を2進数で表したものはどれか。`,ans,w,`16進数1桁を2進数4桁に直す：${h[0]}＝${bin(parseInt(h[0],16),4)}、${h[1]}＝${bin(parseInt(h[1],16),4)} → ${ans}。`);});
add("a_num","badd",()=>{const a=ri(9,40),b=ri(9,40),s=a+b;
  const w=[s+1,s-1,s+16,s-16,s+10,a^b].filter(x=>x>0&&x!==s).map(x=>hex(x));
  return mk(`2進数の ${a.toString(2)} と ${b.toString(2)} の和を16進数で表したものはどれか。`,hex(s),w,`10進数にすると ${a}＋${b}＝${s}。${s}＝16×${Math.floor(s/16)}＋${s%16} なので16進数で ${hex(s)}。`);});
add("a_num","comp2",()=>{const v=ri(3,100),ans=bin(256-v,8);
  const w=[bin(v,8),bin(255-v,8),bin(128+v,8),bin((256-v)^1,8)];
  return mk(`−${v} を8ビットの2の補数で表したものはどれか。`,ans,w,`${v}＝${bin(v,8)}。ビットを反転すると ${bin(255-v,8)}、1を足して ${ans}（＝256−${v}＝${256-v}）。`);});
add("a_logic","logic",()=>{const a=ri(17,250);let b=ri(16,255);while(b===a||(a&b)===a||(a&b)===b)b=ri(16,255);const op=pick(["AND","OR","XOR"]),f={AND:(x,y)=>x&y,OR:(x,y)=>x|y,XOR:(x,y)=>x^y},ans=f[op](a,b);
  const w=["AND","OR","XOR"].filter(o=>o!==op).map(o=>bin(f[o](a,b),8)).concat([bin(~ans&255,8),bin(a,8),bin(b,8),bin(ans^1,8),bin(ans^128,8),bin(ans^16,8)]);
  return mk(`8ビットの ${bin(a,8)} と ${bin(b,8)} のビットごとの ${op} をとった結果はどれか。`,bin(ans,8),w,`${op}：${op==="AND"?"両方1のときだけ1":op==="OR"?"どちらかが1なら1":"違うときだけ1"}。<br>${bin(a,8)}<br>${bin(b,8)}<br>→ ${bin(ans,8)}`);});
add("a_ui","snd",()=>{const fs=pick([8,16,44.1,48]),bit=pick([8,16,24]),ch=pick([1,2]),sec=pick([10,30,60,120]);
  const B=fs*1000*bit/8*ch*sec,ans=r1(B/1e6);
  const wrong=[r1(B*8/1e6),r1(B/ch/1e6),r1(B*2/1e6),r1(fs*1000*bit*ch*sec/1e3/1e6),r1(B/1048576)];
  return mkN(`標本化周波数 ${fs} kHz、量子化ビット数 ${bit} ビット、${ch===1?"モノラル":"ステレオ（2チャンネル）"}で ${sec} 秒録音した音声のデータ量はおよそどれか。圧縮せず、1 MB＝10^6 バイトとする。`,ans,wrong,`${fs*1000}回/秒×${bit}ビット×${ch}ch×${sec}秒÷8＝${B.toLocaleString()} バイト ≒ ${ans} MB。`,v=>v+" MB");});
add("a_cpu","cpu",()=>{const ghz=pick([1,2,2.5,3,4]),cpi=pick([1,2,4,5]),mi=pick([100,200,500,1000,2000]);
  const ms=mi*1e6*cpi/(ghz*1e9)*1000,ans=r1(ms);
  return mkN(`クロック周波数 ${ghz} GHz、1命令あたりの平均クロック数（CPI）が ${cpi} のCPUで ${mi} 百万命令を実行すると、およそ何ミリ秒かかるか。`,ans,[r1(ms/cpi),r1(ms*cpi),r1(ms*10),r1(ms/10),r1(ms*2)],`実行時間＝命令数×CPI÷クロック周波数＝${mi}×10^6×${cpi}÷(${ghz}×10^9)＝${r3(ms/1000)} 秒＝${ans} ミリ秒。`,v=>v+" ミリ秒");});
add("a_cpu","mips",()=>{const ghz=pick([1,2,3,4,6]),cpi=pick([2,4,5,8]),ans=ghz*1000/cpi;
  return mkN(`クロック周波数 ${ghz} GHz、CPI が ${cpi} のCPUの性能はおよそ何 MIPS か。`,ans,[ghz*1000*cpi,ghz*1000,ans/10,ans*10,ghz*cpi],`1秒あたりの命令数＝${ghz}×10^9÷${cpi}＝${ans}×10^6 → ${ans} MIPS。`,v=>v+" MIPS");});
add("a_mem","cache",()=>{const h=pick([0.8,0.85,0.9,0.95,0.98]),c=pick([5,10,20]),m=pick([50,60,80,100,200]),e=h*c+(1-h)*m,ans=r1(e);
  return mkN(`キャッシュのアクセス時間 ${c} ナノ秒、主記憶のアクセス時間 ${m} ナノ秒、ヒット率 ${Math.round(h*100)}% のときの実効アクセス時間はどれか。`,ans,[r1((1-h)*c+h*m),r1((c+m)/2),r1(h*c),r1(c+(1-h)*m+5)],`実効アクセス時間＝${h}×${c}＋(1−${h})×${m}＝${ans} ナノ秒。`,v=>v+" ナノ秒");});
add("a_conf","raid",()=>{const lv=pick([0,1,5,6]),n=lv===1?2:ri(lv===6?4:3,8),cap=pick([2,4,8,10]);
  const use={0:n*cap,1:cap,5:(n-1)*cap,6:(n-2)*cap}[lv];
  return mkN(`容量 ${cap} TB のディスク ${n} 台で RAID${lv} を組んだとき、データを保存できる容量はどれか。`,use,[n*cap,(n-1)*cap,(n-2)*cap,cap,n*cap/2].filter(x=>x>0),`RAID0＝n台分（冗長なし）、RAID1＝1台分（ミラー）、RAID5＝(n−1)台分、RAID6＝(n−2)台分。RAID${lv} で ${use} TB。`,v=>v+" TB");});

add("a_ds","stack",()=>{const L=shuffle(["A","B","C","D","E"]).slice(0,4);let st=[],out=[],ops=[];
  // push と pop の並びを作る
  let i=0;while(out.length<4){if(i<4&&(st.length===0||Math.random()<0.55)){st.push(L[i]);ops.push(`push(${L[i]})`);i++;}else{out.push(st.pop());ops.push("pop");}}
  const ans=out.join(""),perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
  const w=[L.join(""),L.slice().reverse().join("")].concat(shuffle(perm(L).map(p=>p.join(""))));
  return mk(`空のスタックに次の操作を順に行った。pop で取り出した順に並べたものはどれか。<br>${ops.join(" → ")}`,ans,w,`スタックは後入れ先出し（LIFO）。最後に入れたものから出る：${ans}。`);});
add("a_algo","bsearch",()=>{const n=pick([100,500,1000,4000,10000,60000]),ans=Math.floor(Math.log2(n))+1;
  return mkN(`整列済みの ${n.toLocaleString()} 件のデータから2分探索で1件を探すとき、比較の回数は最大でおよそ何回か。`,ans,[Math.round(n/2),ans+3,ans-3,Math.ceil(Math.sqrt(n)),Math.round(n/10)],`2分探索は1回で候補が半分になる。最大回数は ⌊log₂${n}⌋＋1 ≒ ${ans} 回。線形探索なら平均 ${Math.round(n/2)} 回、最大 ${n} 回。`,v=>v+"回");});

add("a_osi","xfer",()=>{const size=pick([10,50,100,500,1000]),unit=pick(["MB","GB"]),bps=pick([10,100,1000]),eff=pick([0.5,0.6,0.8,1]);
  const bits=size*(unit==="GB"?1e9:1e6)*8,s=bits/(bps*1e6*eff),ans=r1(s);
  const fm=v=>v+" 秒";
  return mkN(`${size} ${unit} のデータを、回線速度 ${bps} Mbps・伝送効率 ${Math.round(eff*100)}% の回線で送るのにかかる時間はおよそどれか。1 ${unit}＝10^${unit==="GB"?9:6} バイトとする。`,ans,[r1(s/8),r1(s*eff),r1(s*eff*eff),r1(s*2),r1(s/10)],`${size}×10^${unit==="GB"?9:6}×8ビット÷(${bps}×10^6×${eff})＝${ans} 秒。バイトをビットに直す（×8）のを忘れない。`,fm);});
add("a_ip","hosts",()=>{const p=ri(20,29),h=32-p,ans=2**h-2;
  return mkN(`サブネットマスクが /${p}（${maskStr(p)}）のネットワークに接続できるホストの最大数はどれか。`,ans,[2**h,2**h-1,2**(h-1),2**(h+1)-2,2**(h-1)-2],`ホスト部は 32−${p}＝${h} ビット。2^${h}−2＝${ans}（すべて0のネットワークアドレスと、すべて1のブロードキャストアドレスを除く）。`,v=>v+"台");});
add("a_ip","netaddr",()=>{const p=pick([25,26,27,28,29]),a=[pick([10,172,192]),ri(0,255),ri(0,255),ri(1,254)];if(a[0]===192)a[1]=168;if(a[0]===172)a[1]=ri(16,31);
  const sz=2**(32-p),net=Math.floor(a[3]/sz)*sz,bc=net+sz-1,base=a.slice(0,3).join(".");
  return mk(`IPアドレスが ${a.join(".")}/${p} のホストが属するネットワークのネットワークアドレスはどれか。`,`${base}.${net}`,[`${base}.${bc}`,`${base}.${a[3]}`,`${base}.${(net+sz)%256}`,`${base}.0`,`${base}.${Math.max(0,net-sz)}`,`${base}.${net+1}`,`${a[0]}.${a[1]}.0.0`,`${base}.${net+sz/2}`].filter(x=>x!==`${base}.${net}`),`/${p} では第4オクテットの ${32-p} ビットがホスト部で、${sz} 個ずつの区切り。${a[3]} を含む区切りは ${net}〜${bc}。ネットワークアドレスは ${base}.${net}、ブロードキャストアドレスは ${base}.${bc}。`);});
add("a_ip","private",()=>{const priv=[`10.${ri(0,255)}.${ri(0,255)}.${ri(1,254)}`,`172.${ri(16,31)}.${ri(0,255)}.${ri(1,254)}`,`192.168.${ri(0,255)}.${ri(1,254)}`];
  const pub=[`172.${pick([15,32,64])}.${ri(0,255)}.${ri(1,254)}`,`192.169.${ri(0,255)}.${ri(1,254)}`,`11.${ri(0,255)}.${ri(0,255)}.${ri(1,254)}`,`133.${ri(0,255)}.${ri(0,255)}.${ri(1,254)}`,`8.8.${ri(0,8)}.${ri(1,254)}`,`202.${ri(0,255)}.${ri(0,255)}.${ri(1,254)}`];
  const ans=pick(priv);return mk(`プライベートIPアドレスはどれか。`,ans,pub,`プライベートアドレスは 10.0.0.0〜10.255.255.255、172.16.0.0〜172.31.255.255、192.168.0.0〜192.168.255.255。${ans} はこの範囲に入る。172.15.x.x や 172.32.x.x、192.169.x.x は範囲外。`);});
add("a_svc","port",()=>{const P=[["HTTP",80],["HTTPS",443],["SMTP",25],["POP3",110],["IMAP",143],["DNS",53],["SSH",22],["FTP（制御用）",21]];
  const p=pick(P);return mk(`${p[0]} が標準で使う（ウェルノウン）ポート番号はどれか。`,String(p[1]),P.filter(x=>x!==p).map(x=>String(x[1])),`HTTP 80・HTTPS 443・SMTP 25・POP3 110・IMAP 143・DNS 53・SSH 22・FTP（制御用）21。`);});
add("a_osi","osi",()=>{const L=[["物理層","リピータ・ハブ（電気信号）"],["データリンク層","L2スイッチ・ブリッジ（MACアドレス）"],["ネットワーク層","ルータ（IPアドレスで経路選択）"],["トランスポート層","TCP・UDP（ポート番号）"],["アプリケーション層","HTTP・SMTP・DNS"]];
  const x=pick(L);return mk(`OSI参照モデルで「${x[1]}」が働く層はどれか。`,x[0],L.filter(y=>y!==x).map(y=>y[0]).concat(["セション層","プレゼンテーション層"]),`物理層＝リピータ・ハブ、データリンク層＝スイッチ・ブリッジ（MACアドレス）、ネットワーク層＝ルータ（IP）、トランスポート層＝TCP/UDP、アプリケーション層＝HTTPなど。`);});

add("a_cry","keys",()=>{const n=pick([5,10,20,50,100]),ans=n*(n-1)/2;
  return mkN(`${n} 人が互いに共通鍵暗号で秘密の通信をするとき、必要な鍵の数はどれか。`,ans,[n*(n-1),n,2*n,n*n],`2人ごとに1つの鍵：n(n−1)/2＝${n}×${n-1}÷2＝${ans}個。公開鍵暗号なら1人1組で ${n} 組（${2*n}個）。`,v=>v+"個");});
add("a_cry","whichkey",()=>{const S=[["暗号化して送る（受信者だけが読めるように）","受信者の公開鍵"],["受け取った暗号文を復号する","受信者の秘密鍵"],["電子署名を作る","送信者の秘密鍵"],["電子署名を検証する","送信者の公開鍵"]];
  const s=pick(S);return mk(`公開鍵暗号方式で「${s[0]}」ときに使う鍵はどれか。`,s[1],["受信者の公開鍵","受信者の秘密鍵","送信者の秘密鍵","送信者の公開鍵","認証局の秘密鍵"],`暗号化は受信者の公開鍵→復号は受信者の秘密鍵。署名は送信者の秘密鍵→検証は送信者の公開鍵。`);});

add("a_rel","avail",()=>{const a=pick([0.9,0.95,0.98,0.99]),b=pick([0.8,0.9,0.95,0.99]),par=Math.random()<0.5;
  const ans=par?1-(1-a)*(1-b):a*b,fm=v=>r3(v).toFixed(3);
  return mk(`稼働率 ${a} の装置Aと稼働率 ${b} の装置Bを${par?"並列に（どちらか一方が動けばシステムが動く）":"直列に（両方が動かないとシステムが動かない）"}つないだシステムの稼働率はどれか。`,fm(ans),[a*b,1-(1-a)*(1-b),(a+b)/2,Math.min(a,b)*0.98,1-(1-a)*(1-b)*2].map(fm),par?`並列：1−(1−${a})(1−${b})＝1−${r3(1-a)}×${r3(1-b)}＝${fm(ans)}。`:`直列：${a}×${b}＝${fm(ans)}。`);});
add("a_rel","mtbf",()=>{const mtbf=pick([190,380,480,990,1900]),mttr=pick([5,10,20]),ans=mtbf/(mtbf+mttr),fm=v=>r3(v).toFixed(3);
  return mk(`MTBF が ${mtbf} 時間、MTTR が ${mttr} 時間の装置の稼働率はどれか。`,fm(ans),[mttr/(mtbf+mttr),(mtbf-mttr)/mtbf,mtbf/(mtbf+2*mttr),1-mttr/mtbf/2].map(fm),`稼働率＝MTBF÷(MTBF＋MTTR)＝${mtbf}÷${mtbf+mttr}≒${fm(ans)}。`);});
add("a_sm","backup",()=>{const D=["月","火","水","木","金"],fail=ri(1,3),type=pick(["差分","増分"]);
  const need=type==="差分"?`日曜のフル＋${D[fail]}曜の差分`:`日曜のフル＋${D.slice(0,fail+1).join("・")}曜の増分`;
  const w=type==="差分"?[`日曜のフル＋${D.slice(0,fail+1).join("・")}曜の差分`,`${D[fail]}曜の差分だけ`,`日曜のフルだけ`,`日曜のフル＋月曜の差分`]:[`日曜のフル＋${D[fail]}曜の増分だけ`,`${D[fail]}曜の増分だけ`,`日曜のフルだけ`,`${D.slice(0,fail+1).join("・")}曜の増分だけ`];
  return mk(`毎週日曜にフルバックアップ、月〜金曜の夜に${type}バックアップをとっている。${D[fail+1]}曜の朝に障害が起き、${D[fail]}曜夜の状態に戻すときに必要なものはどれか。`,need,w,`差分＝前回のフル以降の変更をすべて含む → フル＋最後の差分。増分＝前回のバックアップ以降の変更だけ → フル＋その後の増分すべて。`);});

function maskStr(p){const m=[];for(let i=0;i<4;i++){const b=Math.max(0,Math.min(8,p-i*8));m.push(256-2**(8-b));}return m.join(".");}

add("a_num","frac",()=>{const k=pick([3,4]),m=2**k,x=ri(1,m/2-1)*2+1,ans="0."+bin(x,k);
  const w=[x-2,x+2,x-1,x+1,x-3,x-4].filter(v=>v>0&&v<m).map(v=>"0."+bin(v,k)).concat("0."+bin(x,k).split("").reverse().join(""));
  return mk(`10進数の ${x/m} を2進数で表したものはどれか。`,ans,w.filter(v=>v!==ans),`2進数の小数は、上の桁から 0.5・0.25・0.125${k>3?"・0.0625":""}。${x/m}＝${ans.slice(2).split("").map((b,i)=>b==="1"?1/2**(i+1):null).filter(v=>v!==null).join("＋")} なので ${ans}。`);});
add("a_num","shiftmul",()=>{const [n,t]=pick([[3,[1,0]],[5,[2,0]],[6,[2,1]],[9,[3,0]],[10,[3,1]],[12,[3,2]],[17,[4,0]],[20,[4,2]]]);
  const f=p=>p.map(k=>k?`x を${k}ビット左シフトした値`:"x").join("と、")+"の和",val=p=>2**p[0]+2**p[1];
  const c=[[1,0],[2,0],[2,1],[3,0],[3,1],[3,2],[4,0],[4,2]].filter(p=>val(p)!==n);
  return mk(`正の整数 x を ${n} 倍した値を、シフトと加算で求める方法はどれか。`,f(t),c.map(f),`左へ k ビットのシフトは 2^k 倍。${n}＝${2**t[0]}＋${2**t[1]} なので、${f(t)}。`);});
add("a_logic","setop",()=>{const n=pick([100,150,200]),a=ri(30,n/2),b=ri(30,n/2),both=ri(5,Math.min(a,b)-5),none=n-a-b+both;
  return mkN(`${n}人にアンケートをとったところ、A を使う人が ${a}人、B を使う人が ${b}人、どちらも使う人が ${both}人だった。どちらも使わない人は何人か。`,none,[n-a-b,n-a-b-both,none+both,a+b-both],`どちらかを使う人＝${a}＋${b}−${both}＝${a+b-both}人。${n}−${a+b-both}＝${none}人。`,v=>v+"人");});
add("a_logic","comb",()=>{const n=ri(4,8),r=ri(2,3),P=(n,r)=>r?n*P(n-1,r-1):1,f=r===2?2:6,ans=P(n,r)/f;
  return mkN(`異なる ${n} 個のものから ${r} 個を選ぶ組合せは何通りか。`,ans,[P(n,r),n*r,n**r,P(n-1,r)/f],`${n}C${r}＝${Array.from({length:r},(_,i)=>n-i).join("×")}÷${r===2?"(2×1)":"(3×2×1)"}＝${ans}通り。順番も区別する順列なら ${P(n,r)}通り。`,v=>v+"通り");});
add("a_info","info",()=>{const k=ri(2,8);return mkN(`確率 1/${2**k} で起こる事象が起きたことを知ったときの情報量は何ビットか。`,k,[2**k,k+1,k-1,k*2],`情報量＝−log₂(1/${2**k})＝${k} ビット（2^${k}＝${2**k}）。`,v=>v+"ビット");});
add("a_info","rpn",()=>{const [a,b,c]=shuffle([2,3,4,5,6,7,8,9]).slice(0,3),o1=pick(["＋","−","×"]),o2=pick(["＋","−","×"]);
  const F={"＋":(x,y)=>x+y,"−":(x,y)=>x-y,"×":(x,y)=>x*y},left=Math.random()<0.5;
  const ans=left?F[o2](F[o1](a,b),c):F[o2](a,F[o1](b,c)),ex=left?`${a} ${b} ${o1} ${c} ${o2}`:`${a} ${b} ${c} ${o1} ${o2}`;
  const other=left?F[o2](a,F[o1](b,c)):F[o2](F[o1](a,b),c),fm=v=>String(v).replace("-","−");
  return mk(`逆ポーランド記法の式「${ex}」の値はどれか。`,fm(ans),[other,-ans,F[o1](F[o2](a,b),c),ans+c,ans-c,ans+1,ans-2].filter(v=>v!==ans).map(fm),`${left?`(${a}${o1}${b})${o2}${c}`:`${a}${o2}(${b}${o1}${c})`}＝${fm(ans)}。数はスタックに積み、演算子が来たら上の2つを取り出して計算し、結果を積む。`);});
add("a_ds","queue",()=>{const L=shuffle(["A","B","C","D","E"]),k=ri(1,3),ans=L[k];
  return mk(`空のキューに ${L.slice(0,4).join("、")} をこの順に入れ、${k}回取り出した後、${L[4]} を入れた。次に取り出される値はどれか。`,ans,L.filter(x=>x!==ans),`キューは先入れ先出し。${L.slice(0,k).join("・")} が出た後、残りは ${L.slice(k,4).concat(L[4]).join("→")} なので、次は ${ans}。`);});
add("a_ds","heapidx",()=>{const i=ri(4,30),par=Math.random()<0.5,ans=par?Math.floor(i/2):2*i;
  return mkN(`根の要素番号を 1 として、完全2分木を配列で表す。要素番号 ${i} の要素の${par?"親":"左の子"}の要素番号はどれか。`,ans,par?[i-1,Math.floor(i/2)+1,2*i,Math.floor((i-1)/2)]:[2*i+1,i+1,2*i-1,Math.floor(i/2)],`親は i÷2 の商、左の子は 2i、右の子は 2i＋1。${par?`${i}÷2 の商＝${ans}`:`2×${i}＝${ans}`}。`);});
add("a_algo","hash",()=>{const m=pick([7,11,13]),x=ri(m+1,99),ans=x%m,cand=[];for(let v=ri(100,160);cand.length<3;v++)if(v%m!==ans&&!cand.includes(v))cand.push(v);
  let y=100+((ans-100%m)+m)%m;y+=m*ri(0,3);return mk(`キーを ${m} で割った余りを格納位置とするハッシュ表で、キー ${x} と衝突するものはどれか。`,String(y),cand.map(String),`${x}÷${m} の余りは ${ans}。${y}÷${m} の余りも ${ans} なので、同じ位置になる。`);});
add("a_algo","order",()=>{const [n,f,g]=pick([["O(n²)",k=>k*k,"データの2乗"],["O(n)",k=>k,"データ"],["O(n³)",k=>k**3,"データの3乗"]]),k=pick([2,3,4]),t=pick([2,5,10]),ans=t*f(k);
  return mkN(`計算量が ${n} の処理に、データ 1,000件で ${t}秒かかった。データが ${k*1000}件のときは、およそ何秒かかるか。`,ans,[t*k,t*k*k,t*k**3,t+k,t*2**k],`時間は${g}に比例する。件数が ${k}倍なので ${f(k)}倍になり、${t}×${f(k)}＝${ans}秒。`,v=>v+"秒");});
add("a_mem","disk",()=>{const rpm=pick([5000,6000,7500,10000,12000,15000]),seek=pick([4,5,6,8,10]),rot=60000/rpm,ans=r2(seek+rot/2);
  return mkN(`回転数が毎分 ${rpm.toLocaleString()} 回転、平均シーク時間が ${seek} ミリ秒の磁気ディスクの、平均シーク時間と平均回転待ち時間の合計は何ミリ秒か。`,ans,[r2(seek+rot),r2(seek+rot*2),r2(rot/2),r2(seek/2+rot)],`1回転＝60,000÷${rpm}＝${rot}ミリ秒。待ちは平均で半回転の ${rot/2}ミリ秒。${seek}＋${rot/2}＝${ans}ミリ秒。`,v=>v+"ミリ秒");});
add("a_rel","mm1",()=>{const [r,k]=pick([[0.5,1],[0.6,1.5],[0.75,3],[0.8,4],[0.9,9]]),s=pick([2,4,10,20]),ans=k*s;
  return mkN(`窓口が1つの待ち行列（M/M/1）で、利用率が ${r}、平均サービス時間が ${s}秒のとき、平均待ち時間は何秒か。`,ans,[r1((k+1)*s),r1(r*s),r1(s/(r||1)),r1(k*s/2)],`ρ÷(1−ρ)＝${r}÷${r1(1-r)}＝${k}。${k}×${s}＝${ans}秒。サービスの時間も含めた応答時間なら ${r1((k+1)*s)}秒。`,v=>v+"秒");});
add("a_os","paging",()=>{const lru=Math.random()<0.5,fr=3,run=(R,L)=>{let m=[],f=0;for(const p of R){const i=m.indexOf(p);if(i>=0){if(L){m.splice(i,1);m.push(p);}}else{f++;if(m.length>=fr)m.shift();m.push(p);}}return f;};
  let R;do{R=Array.from({length:9},()=>ri(1,5));}while(R.some((x,i)=>i&&x===R[i-1])||run(R,true)===run(R,false));
  const ans=run(R,lru),o=run(R,!lru);
  return mkN(`主記憶のページ枠が ${fr}つで、はじめは空である。ページを ${R.join("→")} の順に参照したとき、${lru?"LRU":"FIFO"} 方式でのページフォールトの回数はどれか。`,ans,[o,ans+1,ans-1,ans+2],`${lru?"最後に使ってから最も時間が経った":"最も早く読み込んだ"}ページを追い出す。順にたどると ${ans}回（はじめの読込みも数える）。${lru?"FIFO":"LRU"} なら ${o}回。`,v=>v+"回");});
add("a_os","sched",()=>{const t=[ri(2,9),ri(2,9),ri(2,9)],N=["A","B","C"],sjf=Math.random()<0.5;let o=[0,1,2];if(sjf)o.sort((a,b)=>t[a]-t[b]||a-b);
  let c=0,e=0;o.forEach(i=>{c+=t[i];e+=c;});const ans=r2(e/3),alt=(()=>{const p=sjf?[0,1,2]:[0,1,2].sort((a,b)=>t[a]-t[b]);let c=0,e=0;p.forEach(i=>{c+=t[i];e+=c;});return r2(e/3);})();
  return mkN(`タスク ${N.map((n,i)=>`${n}（${t[i]}秒）`).join("、")} が、この順でほぼ同時に到着した。${sjf?"処理時間順（短い順）":"到着順"}で1つずつ最後まで実行するとき、平均ターンアラウンドタイムは何秒か。`,ans,[alt,r2(sum(t)/3),sum(t),r2((e-sum(t))/3)],`実行の順は ${o.map(i=>N[i]).join("→")}。終わる時刻は ${(()=>{let c=0;return o.map(i=>c+=t[i]).join("・");})()}秒で、平均は ${ans}秒。`,v=>v+"秒");});
add("a_sql","sql",()=>{const D=["営業","開発","総務"],P=Array.from({length:7},(_,i)=>[`E${i+1}`,pick(D),ri(20,59)]);let d;do d=pick(D);while(!P.some(p=>p[1]===d));const age=pick([30,35,40]);
  const n=P.filter(p=>p[1]===d&&p[2]>=age).length,a=P.filter(p=>p[1]===d).length,b=P.filter(p=>p[2]>=age).length,o=P.filter(p=>p[1]===d||p[2]>=age).length;
  return mk(`表「社員」に次の SQL を実行した結果はどれか。<br><code>SELECT COUNT(*) FROM 社員 WHERE 部署 = '${d}' AND 年齢 &gt;= ${age}</code>${tbl(["社員番号","部署","年齢"],P)}`,String(n),[a,b,o,n+1,n+2,n+3].map(String),`部署が${d}で、かつ年齢が ${age} 以上の行：${P.filter(p=>p[1]===d&&p[2]>=age).map(p=>p[0]).join("・")||"なし"} → ${n}件。OR なら ${o}件。`);});
add("a_sql","group",()=>{const D=["A店","B店","C店","D店"],P=[];D.forEach(d=>{for(let i=0;i<ri(1,3);i++)P.push([d,ri(1,9)*10]);});const lim=pick([80,100,120]);
  const S=D.map(d=>[d,sum(P.filter(p=>p[0]===d).map(p=>p[1]))]),ans=S.filter(s=>s[1]>=lim).length;
  return mkN(`表「売上」に次の SQL を実行したとき、結果は何行になるか。<br><code>SELECT 店名, SUM(金額) FROM 売上 GROUP BY 店名 HAVING SUM(金額) &gt;= ${lim}</code>${tbl(["店名","金額"],P)}`,ans,[4,P.length,P.filter(p=>p[1]>=lim).length,ans+1,ans-1].filter(v=>v>=0),`店ごとの合計は ${S.map(s=>s.join(" ")).join("、")}。${lim}以上は ${ans}店なので ${ans}行。`,v=>v+"行");});
add("a_pm","path",()=>{const [a,b,c,d,e]=Array.from({length:5},()=>ri(2,9)),p1=a+c+e,p2=b+d+e,p3=a+d+e,ans=Math.max(p1,p2,p3);
  return mkN(`次の作業からなるプロジェクトの、最短の所要日数はどれか。${tbl(["作業","先行作業","日数"],[["A","なし",a],["B","なし",b],["C","A",c],["D","A と B",d],["E","C と D",e]])}`,ans,[p1,p2,p3,a+b+c+d+e,ans-e,ans+1],`経路ごとの日数：A→C→E＝${p1}、A→D→E＝${p3}、B→D→E＝${p2}。最も長い経路（クリティカルパス）の ${ans}日。`,v=>v+"日");});
add("a_pmc","evm",()=>{const pv=ri(4,9)*100;let ev,ac;do{ev=pv+ri(-3,3)*50;ac=ev+ri(-3,3)*50;}while(ev===pv||ev===ac);
  const T=(s,c)=>`予定より${s?"進んでいて":"遅れていて"}、費用は${c?"予算内":"超過"}`,s=ev>pv,c=ev>ac;
  return mk(`EVM で、PV＝${pv}万円、EV＝${ev}万円、AC＝${ac}万円のときの状況はどれか。`,T(s,c),[T(!s,c),T(s,!c),T(!s,!c)],`SV＝EV−PV＝${ev-pv}万円（${s?"正なので進み":"負なので遅れ"}）、CV＝EV−AC＝${ev-ac}万円（${c?"正なので予算内":"負なので超過"}）。`);});
add("a_pmc","manmonth",()=>{const n=pick([4,5,6,8]),m=pick([6,8,10]),tot=n*m,done=pick([2,3,4]),rest=pick([0.75,0.8,0.7]),left=tot*rest,mon=m-done,ans=Math.ceil(left/mon-1e-9);
  return mkN(`${n}人で ${m}か月かかる（合計 ${tot}人月）と見積もった作業を ${done}か月行ったところ、全体の ${Math.round((1-rest)*100)}%しか終わっていなかった。残りの作業量を見積りどおりとし、予定の期間内に終えるには、残りの期間に最低何人が必要か。`,ans,[n,ans-1,ans+1,ans+2],`残りは ${tot}×${rest}＝${r1(left)}人月。残り ${mon}か月で割ると ${r2(left/mon)} なので、切り上げて ${ans}人。`,v=>v+"人");});
add("a_acc","bep",()=>{const r=pick([0.4,0.5,0.6,0.7,0.75,0.8]),s=pick([1000,2000,4000,5000]),f=Math.round((1-r)*s*pick([0.5,0.6,0.8])),v=Math.round(r*s),ans=Math.round(f/(1-r));
  return mkN(`売上高 ${s}万円、変動費 ${v}万円、固定費 ${f}万円のとき、損益分岐点の売上高は何万円か。`,ans,[f+v,s-v,Math.round(f/r),s-f],`変動費率＝${v}÷${s}＝${r}。損益分岐点＝${f}÷(1−${r})＝${ans}万円。`,v=>v.toLocaleString()+"万円");});
add("a_acc","dep",()=>{const n=pick([4,5,8,10]),c=n*pick([20,30,40,50]),k=ri(1,n-1),ans=c-c/n*k;
  return mkN(`取得価額 ${c}万円、耐用年数 ${n}年の機器を、残存価額 0 の定額法で償却する。使い始めて ${k}年後の帳簿価額は何万円か。`,ans,[c/n*k,c/n,c-c/n*(k-1),c-c/n*(k+1)].filter(v=>v!==ans),`1年の償却額＝${c}÷${n}＝${c/n}万円。${c}−${c/n}×${k}＝${ans}万円。`,v=>v+"万円");});
add("a_org","expect",()=>{let T;const p=pick([[0.5,0.3,0.2],[0.4,0.4,0.2],[0.3,0.5,0.2]]),N=["案1","案2","案3","案4"];let E;do{T=N.map(()=>[ri(10,20)*10,ri(4,12)*10,ri(-8,5)*10]);E=T.map(t=>r1(sum(t.map((v,i)=>v*p[i]))));}while(new Set(E).size<4);
  const m=E.indexOf(Math.max(...E));
  return mk(`需要の予想とその確率、案ごとの利益（万円）が次のとき、利益の期待値が最も大きい案はどれか。${tbl(["",...["多い","普通","少ない"].map((x,i)=>`${x}（${p[i]}）`)],T.map((t,i)=>[N[i],...t.map(v=>String(v).replace("-","−"))]))}`,N[m],N.filter((_,i)=>i!==m),`期待値＝利益×確率の合計。${N.map((n,i)=>`${n}：${E[i]}`).join("、")}。最大は ${N[m]}。`);});

// ================= 科目B：トレース（数値が毎回変わる。答えは擬似言語を実際に動かして求める） =================
const TR=(t,k,make)=>add(t,k,()=>{for(let n=0;n<60;n++){const m=make(),ans=Pseudo.exec(m.c,m.call),w=uniq(m.w.map(x=>typeof x==="function"?x():String(x))).filter(x=>x!==ans);
  if(w.length<3)continue;const q=mk(`${m.p||"次のプログラム"}を${m.call?` ${Pseudo.show(m.call)} として呼び出したときの${m.o||"戻り値"}`:"実行したときの出力"}はどれか。${Pseudo.html(m.c)}`,ans,w,m.e(ans));q.pr={c:m.c,call:m.call};return q;}});
const alt=(c,from,to,call)=>()=>{try{return Pseudo.exec(c.replace(from,to),call);}catch(e){return "0";}};
TR("b_ctl","t_loop",()=>{const n=ri(4,7),k=pick([2,3]),a=ri(0,5),c=`整数型: i, s <- ${a}
for (i を 1 から ${n} まで 1 ずつ増やす)
  if ((i mod ${k}) = 0)
    s <- s + i
  else
    s <- s - 1
  endif
endfor
s を出力する`;
  return {c,call:"",w:[alt(c,"s - 1","s",""),alt(c,`から ${n} まで`,`から ${n-1} まで`,""),alt(c,"= 0","!= 0",""),alt(c,`s <- ${a}`,"s <- 0",""),alt(c,`から ${n} まで`,`から ${n+1} まで`,"")],
    e:v=>`i が ${k} の倍数のときは i を足し、それ以外は 1 を引く。${a} から始めて、最後は ${v}。`};});
TR("b_ctl","t_while",()=>{const n=ri(20,90),d=pick([2,3]),c=`○整数型: f(整数型: n)
  整数型: cnt <- 0
  while (n >= ${d})
    n <- n / ${d} の商
    cnt <- cnt + n
  endwhile
  return cnt`,call=`f(${n})`;
  return {p:"関数 f ",c,call,w:[alt(c,"cnt + n","cnt + 1",call),alt(c,`n >= ${d}`,"n >= 1",call),alt(c,"の商\n    cnt <- cnt + n","の商\n    cnt <- cnt + n + 1",call),alt(c,`n >= ${d}`,`n > ${d*d}`,call),alt(c,"cnt <- 0",`cnt <- ${n}`,call)],
    e:v=>`n を ${d} で割った商に置き換えながら、その値を足していく。n が ${d} 未満になったら終わり。合計は ${v}。割った「後」の値を足すことに注意。`};});
TR("b_ctl","t_nest",()=>{const n=ri(3,5),k=ri(1,2),c=`整数型: i, j, s <- 0
for (i を 1 から ${n} まで 1 ずつ増やす)
  for (j を 1 から i まで 1 ずつ増やす)
    s <- s + ${k===1?"j":"i"}
  endfor
endfor
s を出力する`;
  return {c,call:"",w:[alt(c,"から i まで",`から ${n} まで`,""),alt(c,/s \+ \w/,"s + 1",""),alt(c,/s \+ \w/,k===1?"s + i":"s + j",""),alt(c,`から ${n} まで`,`から ${n-1} まで`,"")],
    e:v=>`内側は i 回繰り返す。i＝1〜${n} について ${k===1?"1＋…＋i":"i を i 回"} を足すので、${Array.from({length:n},(_,i)=>k===1?(i+1)*(i+2)/2:(i+1)**2).join("＋")}＝${v}。`};});
TR("b_arr","t_arr",()=>{const a=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,5),c=`○整数型: f(整数型の配列: a)
  整数型: i, x <- a[1]
  for (i を 2 から a の要素数 まで 1 ずつ増やす)
    if (a[i] > a[i - 1])
      x <- x + a[i]
    endif
  endfor
  return x`,call=`f({${a.join(", ")}})`;
  return {p:"関数 f ",c,call,w:[alt(c,"> a[i - 1]","< a[i - 1]",call),sum(a),Math.max(...a),alt(c,"x <- a[1]","x <- 0",call),alt(c,"> a[i - 1]","> x",call)],
    e:v=>`先頭の ${a[0]} に、1つ前より大きい要素だけを足す：${[a[0],...a.filter((x,i)=>i&&x>a[i-1])].join("＋")}＝${v}。`};});
TR("b_arr","t_swap",()=>{const a=shuffle([1,2,3,4,5,6]).slice(0,4),c=`整数型の配列: a <- {${a.join(", ")}}
整数型: i
for (i を 1 から 3 まで 1 ずつ増やす)
  if (a[i] > a[i + 1])
    a[i] と a[i + 1] の値を入れ替える
  endif
endfor
a の全要素を空白区切りで出力する`;
  return {c,call:"",w:[a.slice().sort().join(" "),a.join(" "),alt(c,"> a","< a",""),a.slice().reverse().join(" "),a.slice(1).concat(a[0]).join(" ")],
    e:v=>`前から順に隣と比べ、大きい方を後ろへ送る（バブルソートの1回分）。最大の ${Math.max(...a)} が末尾に来て、${v}。1回では、全体は整列されるとは限らない。`};});
TR("b_func","t_rec",()=>{const n=ri(4,6),k=pick([2,3]),b=ri(1,3),c=`○整数型: f(整数型: n)
  if (n <= 1)
    return ${b}
  endif
  return f(n - 1) + ${k===2?"n":"f(n - 2)"}`,call=`f(${n})`;
  return {p:"関数 f ",c,call,w:[alt(c,`return ${b}`,"return 0",call),alt(c,"n <= 1","n <= 2",call),`${Pseudo.exec(c,`f(${n-1})`)}`,`${Pseudo.exec(c,`f(${n+1})`)}`,alt(c,`return ${b}`,`return ${b+1}`,call)],
    e:v=>`小さい方から求める：${Array.from({length:n},(_,i)=>`f(${i+1})＝${Pseudo.exec(c,`f(${i+1})`)}`).join("、")}。よって ${v}。`};});
TR("b_func","t_gcd",()=>{const g=ri(2,9),[p,q]=pick([[5,3],[7,4],[8,5],[9,7],[7,2],[11,4]]),c=`○整数型: f(整数型: a, 整数型: b)
  整数型: t, cnt <- 0
  while (b != 0)
    t <- a mod b
    a <- b
    b <- t
    cnt <- cnt + 1
  endwhile
  return a * 10 + cnt`,call=`f(${p*g}, ${q*g})`;
  return {p:"関数 f ",c,call,w:[alt(c,"cnt <- 0","cnt <- 1",call),alt(c,"a * 10","t * 10",call),alt(c,"b != 0","b > 1",call),alt(c,"a * 10 + cnt","a + cnt",call),alt(c,"a * 10 + cnt","a * 10",call),alt(c,"cnt <- 0","cnt <- 2",call)],
    e:v=>`ユークリッドの互除法。終わったときの a は最大公約数の ${g}、繰返しの回数は ${v-g*10} 回なので、${g}×10＋${v-g*10}＝${v}。`};});
TR("b_sort","t_sel",()=>{const a=shuffle([1,2,3,4,5,6,7,8]).slice(0,5),k=pick([1,2]),mkc=k=>`整数型の配列: a <- {${a.join(", ")}}
整数型: i, j, m
for (i を 1 から ${k} まで 1 ずつ増やす)
  m <- i
  for (j を i + 1 から 5 まで 1 ずつ増やす)
    if (a[j] < a[m])
      m <- j
    endif
  endfor
  a[i] と a[m] の値を入れ替える
endfor
a の全要素を空白区切りで出力する`,c=mkc(k);
  return {c,call:"",w:[()=>Pseudo.exec(mkc(k+1),""),()=>Pseudo.exec(mkc(k-1||3),""),alt(c,"< a[m]","> a[m]",""),a.slice().sort().join(" "),a.join(" ")],
    e:v=>`選択ソートを ${k}回だけ行う。残りの中の最小値を、先頭から順に入れ替えていくので、${v}。`};});
TR("b_srch","t_bin",()=>{const n=pick([7,9,10,15]),a=Array.from({length:n},(_,i)=>(i+1)*2),x=pick(a),c=`○整数型: f(整数型の配列: a, 整数型: x)
  整数型: lo <- 1, hi <- a の要素数, mid, s <- 0
  while (lo <= hi)
    mid <- (lo + hi) / 2 の商
    s <- s + 1
    if (a[mid] = x)
      return s
    elseif (a[mid] < x)
      lo <- mid + 1
    else
      hi <- mid - 1
    endif
  endwhile
  return 0`,call=`f({${a.join(", ")}}, ${x})`;
  return {p:"関数 f ",c,call,w:[1,2,3,4,5].map(String),e:v=>{const S=[];let lo=1,hi=n;while(lo<=hi){const m=(lo+hi)>>1;S.push(`${m}番(${a[m-1]})`);if(a[m-1]===x)break;a[m-1]<x?lo=m+1:hi=m-1;}return `2分探索で調べた回数。調べる順は ${S.join("→")} で、${v}回目に見つかる。`;}};});
TR("b_list","t_stack",()=>{const [a,b,c0,d]=shuffle([1,2,3,4,5,6,7,8,9]),o=pick(["+","*"]),c=`大域: 整数型の配列: s <- {9 個の 0}
大域: 整数型: sp <- 0
○push(整数型: x)
  sp <- sp + 1
  s[sp] <- x
○整数型: pop()
  sp <- sp - 1
  return s[sp + 1]
○整数型: f()
  整数型: x, y
  push(${a})
  push(${b})
  push(${c0})
  x <- pop()
  push(${d})
  y <- pop() ${o} pop()
  return y - x`,call="f()",F=(x,y)=>o==="+"?x+y:x*y;
  return {p:"関数 f ",c,call,w:[F(d,c0)-b,F(b,a)-c0,F(d,a)-c0,F(d,b)+c0,F(d,b)].map(String),e:v=>`x には最後に入れた ${c0}。その後 ${d} を積むので、続けて取り出すと ${d}、${b}。${d}${o==="+"?"＋":"×"}${b}−${c0}＝${v}。`};});
TR("b_str","t_bit",()=>{const x=ri(20,120),k=ri(1,3),m=pick([1,3,7,15]),c=`○整数型: f(整数型: x)
  return (x >> ${k}) ∧ ${m}`,call=`f(${x})`;
  return {p:"関数 f は、8ビットの値を扱う。∧ はビット単位の論理積、&gt;&gt; は右への論理シフトを表す。f ",c,call,w:[x>>k,x&m,(x>>(k-1))&m,(x>>k)|m,(x>>(k+1))&m,((x>>k)&m)+1].map(String),
    e:v=>`${x} は2進数で ${bin(x,8)}。右へ ${k}ビットずらすと ${bin(x>>k,8)}、${m}（${bin(m,4)}）との論理積をとると、下位 ${Math.log2(m+1)}ビットだけが残って ${bin(+v,4)}＝${v}。`};});
TR("b_math","t_prime",()=>{const n=ri(12,60),c=`○整数型: f(整数型: n)
  整数型: i <- 2, s <- 0
  while (n > 1)
    if ((n mod i) = 0)
      s <- s + i
      n <- n / i の商
    else
      i <- i + 1
    endif
  endwhile
  return s`,call=`f(${n})`,L=[];let v=n;for(let i=2;v>1;)v%i?i++:(L.push(i),v/=i);
  return {p:"関数 f ",c,call,w:[sum(uniq(L)),L.length,Math.max(...L),n,sum(L)+1,sum(L)+2].map(String),e:v=>`n を小さい素数から順に割り、割った数を足す（素因数分解）。${n}＝${L.join("×")} なので ${L.join("＋")}＝${v}。同じ素数も、割った回数だけ足す。`};});
TR("b_ai","t_conf",()=>{const y=Array.from({length:6},()=>ri(0,1)),p=Array.from({length:6},()=>ri(0,1)),c=`○整数型: f(整数型の配列: y, 整数型の配列: p)
  整数型: i, a <- 0, b <- 0
  for (i を 1 から y の要素数 まで 1 ずつ増やす)
    if ((p[i] = 1) and (y[i] = 1))
      a <- a + 1
    elseif (p[i] = 1)
      b <- b + 1
    endif
  endfor
  return a * 10 + b`,call=`f({${y.join(", ")}}, {${p.join(", ")}})`,n=(i,j)=>y.filter((v,k)=>v===i&&p[k]===j).length;
  return {p:"関数 f は、正解 y と予測 p を比べる。f ",c,call,w:[n(1,1)*10+n(1,0),n(0,1)*10+n(1,1),n(0,0)*10+n(0,1),n(1,1)*10+n(0,0),n(1,1)*10+n(0,1)+1].map(String),
    e:v=>`a は「予測も正解も 1」（真陽性）の ${n(1,1)}個、b は「予測は 1 だが正解は 0」（偽陽性）の ${n(0,1)}個。${n(1,1)}×10＋${n(0,1)}＝${v}。適合率は a÷(a＋b) で求められる。`};});
