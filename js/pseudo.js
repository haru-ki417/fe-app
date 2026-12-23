// 擬似言語（基本情報技術者試験の記述形式）の実行と表示
// ・問題の解説で「1行ずつ動かす」に使う（変数と出力の変化を1行ごとに見せる）
// ・テスト（tests/check.mjs）では、正解の選択肢を入れたプログラムだけが正しく動くことの検算に使う
// 問題データの中では ← ＋ － × ÷ ≦ ≧ ≠ を <- + - * / <= >= != と書き、表示するときに直す
const Pseudo=(()=>{
"use strict";
class PErr extends Error{}
const die=m=>{throw new PErr(m);};
const TYPE="(?:整数型|実数型|文字型|文字列型|論理型|[A-Z][A-Za-z]*)(?:配列の配列|の配列)?";
const RE=/\s*("[^"]*"|\d+(?:\.\d+)?|[A-Za-z_]\w*|の商|の余り|の要素数|の文字数|の行数|の列数|が\s*未定義\s*でない|が\s*未定義|未定義の値|未定義|個の|<-|<=|>=|!=|<<|>>|[-+*\/=<>()\[\]{},.∧∨⊕])/y;
function lex(s){const t=[];RE.lastIndex=0;s=s.trim();while(RE.lastIndex<s.length){const m=RE.exec(s);if(!m)die("読めない式："+s);t.push(m[1].replace(/\s+/g,""));}return t;}
// ---- 式 ----
function parseExpr(src){
  const t=lex(src);let p=0;
  const is=(...x)=>x.includes(t[p]),eat=x=>{if(t[p]!==x)die(`「${x}」がない：${src}`);p++;};
  const bin=(next,...ops)=>()=>{let l=next();while(is(...ops)){const o=t[p++];l={k:"bin",o,l,r:next()};}return l;};
  const prim=()=>{
    const x=t[p++];let e;
    if(x===undefined)die("式が途中で終わっている："+src);
    if(x==="("){e=or();eat(")");}
    else if(x==="{"){const L=[];if(!is("}")){do{const v=or();if(is("個の")){p++;L.push({rep:v,v:or()});}else L.push({v});}while(is(",")&&++p);}eat("}");e={k:"arr",L};}
    else if(x[0]==='"')e={k:"lit",v:x.slice(1,-1)};
    else if(/^\d/.test(x))e={k:"lit",v:Number(x)};
    else if(x==="true"||x==="false")e={k:"lit",v:x==="true"};
    else if(x.startsWith("未定義"))e={k:"lit",v:undefined};
    else if(/^[A-Za-z_]/.test(x)){
      if(is("(")){p++;const A=[];if(!is(")"))do{A.push(or());}while(is(",")&&++p);eat(")");e={k:"call",f:x,A};}
      else e={k:"var",n:x};
    }else die("読めない式："+src);
    for(;;){
      if(is("[")){p++;const I=[or()];while(is(",")){p++;I.push(or());}eat("]");for(const i of I)e={k:"idx",a:e,i};}
      else if(is(".")){p++;e={k:"fld",a:e,n:t[p++]};}
      else if(is("の要素数","の文字数","の行数","の列数"))e={k:"len",a:e,o:t[p++]};
      else return e;
    }};
  const un=()=>{if(is("-")){p++;return {k:"neg",a:un()};}return prim();};
  const mul=()=>{let l=un();while(is("*","/","mod")){const o=t[p++],r=un();let q=o==="mod"?"%":o;if(o==="/"&&is("の商","の余り"))q=t[p++]==="の商"?"div":"%";l={k:"bin",o:q,l,r};}return l;};
  const add=bin(mul,"+","-"),sh=bin(add,"<<",">>"),bit=bin(sh,"∧","∨","⊕");
  const cmp=()=>{let l=bit();if(is("=","!=","<",">","<=",">=")){const o=t[p++];l={k:"bin",o,l,r:bit()};}else if(is("が未定義","が未定義でない"))l={k:"undef",a:l,no:t[p++]==="が未定義でない"};return l;};
  const not=()=>is("not")?(p++,{k:"not",a:not()}):cmp();
  const and=()=>{let l=not();while(is("and")){p++;l={k:"and",l,r:not()};}return l;};
  const or=()=>{let l=and();while(is("or")){p++;l={k:"or",l,r:and()};}return l;};
  const e=or();if(p<t.length)die(`「${t[p]}」の前後を読めない：${src}`);return e;
}
const splitTop=s=>{const o=[];let d=0,q=false,c="";for(const ch of s){if(ch==='"')q=!q;if(!q){if("([{".includes(ch))d++;if(")]}".includes(ch))d--;}if(ch===","&&!d&&!q){o.push(c);c="";}else c+=ch;}o.push(c);return o.map(x=>x.trim());};
// ---- 文 ----
function parse(src){
  const L=src.split("\n").map((s,i)=>({s:s.replace(/\/\*.*?\*\//g,"").replace(/\/\/.*$/,"").trim(),ln:i})).filter(x=>x.s);
  let i=0;const fns={};let m;
  const decl=(s,ln,g)=>{const rest=s.replace(new RegExp("^"+TYPE+":"),"");return splitTop(rest).map(x=>{const [n,...e]=x.split("<-");return {k:"decl",g,n:n.trim(),e:e.length?parseExpr(e.join("<-")):null,ln};});};
  const isDecl=s=>new RegExp("^"+TYPE+":").test(s);
  const block=(...end)=>{const b=[];while(i<L.length&&!end.some(e=>e.test(L[i].s))&&!/^○/.test(L[i].s))b.push(...stmt());if(end.length&&(i>=L.length||/^○/.test(L[i].s)))die("閉じる行がない");return b;};
  const cond=s=>parseExpr(s.replace(/^\w+\s*\(/,"").replace(/\)$/,""));
  function stmt(){
    const {s,ln}=L[i++];
    if(/^大域:/.test(s))return decl(s.replace(/^大域:\s*/,""),ln,true);
    if(isDecl(s))return decl(s,ln,false);
    if(/^if\s*\(/.test(s)){const br=[{c:cond(s),ln,b:block(/^elseif/,/^else$/,/^endif$/)}];let el=null;
      while(/^elseif/.test(L[i].s)){const h=L[i++];br.push({c:cond(h.s),ln:h.ln,b:block(/^elseif/,/^else$/,/^endif$/)});}
      if(L[i].s==="else"){i++;el=block(/^endif$/);}i++;return [{k:"if",br,el,ln}];}
    if(/^while\s*\(/.test(s)){const b=block(/^endwhile$/);i++;return [{k:"while",c:cond(s),b,ln}];}
    if(s==="do"){const b=block(/^while\s*\(/);const h=L[i++];return [{k:"do",b,c:cond(h.s),ln,cl:h.ln}];}
    if((m=s.match(/^for\s*\((\w+) を (.+) から (.+) まで (.+) ずつ(増やす|減らす)\)$/))){const h=m,b=block(/^endfor$/);i++;m=h;return [{k:"for",v:m[1],a:parseExpr(m[2]),z:parseExpr(m[3]),st:parseExpr(m[4]),dn:m[5]==="減らす",b,ln}];}
    if((m=s.match(/^for\s*\((\w+) に (.+) の要素の値を順に代入する\)$/))){const h=m,b=block(/^endfor$/);i++;m=h;return [{k:"each",v:m[1],a:parseExpr(m[2]),b,ln}];}
    if(/^return\b/.test(s))return [{k:"ret",e:s==="return"?null:parseExpr(s.slice(6)),ln}];
    if(s==="繰返し処理を終了する")return [{k:"brk",ln}];
    if((m=s.match(/^(.+) の全要素を空白区切りで出力する$/)))return [{k:"outa",e:parseExpr(m[1]),ln}];
    if((m=s.match(/^(.+) を出力する$/)))return [{k:"out",e:parseExpr(m[1]),ln}];
    if((m=s.match(/^(.+) の末尾に (.+) を追加する$/)))return [{k:"push",a:parseExpr(m[1]),e:parseExpr(m[2]),ln}];
    if((m=s.match(/^(.+) と (.+) の値を入れ替える$/)))return [{k:"swap",a:parseExpr(m[1]),b:parseExpr(m[2]),ln}];
    if((m=s.match(/^(.+?)<-(.+)$/)))return [{k:"set",a:parseExpr(m[1]),e:parseExpr(m[2]),ln}];
    return [{k:"expr",e:parseExpr(s),ln}];
  }
  const main=[];
  while(i<L.length){
    if((m=L[i].s.match(new RegExp("^○(?:"+TYPE+":\\s*)?(\\w+)\\((.*)\\)$")))){const ln=L[i++].ln,P=m[2].trim()?splitTop(m[2]).map(x=>x.split(":").pop().trim()):[];
      // 「整数型: a, 整数型: b」のほか「整数型: a, b」も受け付ける
      const n=m[1];fns[n]={n,P,b:block(),ln};}
    else main.push(...stmt());
  }
  return {fns,main};
}
// ---- 実行（1行ごとに yield する） ----
const num=v=>{if(typeof v!=="number"||Number.isNaN(v))die("数でない値の計算");return v;};
class Ret{constructor(v){this.v=v;}}
const BRK={};
// 問題文で説明して使う関数
const LIB={abs:Math.abs,toInt:Number,toStr:String,pos:c=>c.charCodeAt(0)-96,chr:n=>n>=1&&n<=26?String.fromCharCode(96+n):die("英小文字の範囲外")};
function* run(src,call,opt){
  opt=opt||{};const P=parse(src),C=parse((call||"").replace(/;\s*/g,"\n")),G=new Map(),st=[],out=[];let steps=0;const cls=opt.cls||{};
  const top=()=>st[st.length-1];
  const get=n=>{const f=top();if(f&&f.v.has(n))return f.v.get(n);if(G.has(n))return G.get(n);die("宣言していない変数 "+n);};
  const put=(n,v)=>{const f=top();if(f&&f.v.has(n))f.v.set(n,v);else if(G.has(n)||!f)G.set(n,v);else die("宣言していない変数 "+n);};
  const at=(a,i)=>{if(!Array.isArray(a))die("配列でないものを添字で参照");if(!Number.isInteger(i)||i<1||i>a.length)die("配列の範囲外を参照（要素番号 "+i+"）");return i-1;};
  function* ev(e){
    switch(e.k){
      case "lit":return e.v;
      case "var":return get(e.n);
      case "arr":{const o=[];for(const x of e.L){if(x.rep){const n=yield* ev(x.rep);for(let i=0;i<n;i++)o.push(yield* ev(x.v));}else o.push(yield* ev(x.v));}return o;}
      case "neg":return -num(yield* ev(e.a));
      case "not":return !(yield* ev(e.a));
      case "and":return (yield* ev(e.l))&&(yield* ev(e.r));
      case "or":return (yield* ev(e.l))||(yield* ev(e.r));
      case "undef":{const u=(yield* ev(e.a))===undefined;return e.no?!u:u;}
      case "len":{const a=yield* ev(e.a);if(e.o==="の列数")return a[0].length;if(a===undefined)die("未定義の値の長さ");return a.length;}
      case "idx":{const a=yield* ev(e.a),i=yield* ev(e.i);if(typeof a==="string"){if(!(i>=1&&i<=a.length))die("文字列の範囲外を参照");return a[i-1];}return a[at(a,i)];}
      case "fld":{const o=yield* ev(e.a);if(o===undefined||typeof o!=="object")die("未定義の値のメンバーを参照");return o[e.n];}
      case "call":{
        const A=[];for(const x of e.A)A.push(yield* ev(x));
        if(cls[e.f]){const o={};Object.defineProperty(o,"_c",{value:e.f});cls[e.f].forEach((n,i)=>o[n]=A[i]);return o;}
        if(LIB[e.f])return LIB[e.f](...A);
        const f=P.fns[e.f];if(!f)die("関数がない："+e.f);
        if(A.length!==f.P.length)die("引数の数が違う："+e.f);
        if(st.length>60)die("呼出しが深すぎる");
        st.push({n:f.n,v:new Map(f.P.map((n,i)=>[n,A[i]]))});yield {ln:f.ln};
        const r=yield* body(f.b);st.pop();return r instanceof Ret?r.v:undefined;}
      case "bin":{
        const a=yield* ev(e.l),b=yield* ev(e.r);
        switch(e.o){
          case "+":if(typeof a==="string"&&typeof b==="string")return a+b;return num(a)+num(b);
          case "-":return num(a)-num(b);case "*":return num(a)*num(b);
          case "/":if(num(b)===0)die("0 で割った");return num(a)/b;
          case "div":if(num(b)===0)die("0 で割った");return Math.trunc(num(a)/b);
          case "%":if(num(b)===0)die("0 で割った");return num(a)%b;
          case "∧":return num(a)&num(b);case "∨":return num(a)|num(b);case "⊕":return num(a)^num(b);
          case "<<":return (num(a)<<num(b))&(opt.mask||0xffffffff);case ">>":return num(a)>>num(b);
          case "=":return a===b;case "!=":return a!==b;
        }
        if(a===undefined||b===undefined)die("未定義の値の比較");
        return e.o==="<"?a<b:e.o===">"?a>b:e.o==="<="?a<=b:a>=b;}
    }
  }
  function* assign(t,v){
    if(t.k==="var")return put(t.n,v);
    const o=yield* ev(t.a);
    if(t.k==="idx"){const i=yield* ev(t.i);o[at(o,i)]=v;return;}
    if(t.k==="fld"){if(o===undefined)die("未定義の値のメンバーに代入");o[t.n]=v;return;}
    die("代入できない");
  }
  const tick=()=>{if(++steps>(opt.max||20000))die("処理が終わらない（無限ループ）");};
  function* body(b){for(const s of b){const r=yield* ex(s);if(r)return r;}}
  const setVar=(n,v)=>{const f=top();if(f&&(f.v.has(n)||!G.has(n)))f.v.set(n,v);else G.set(n,v);};
  function* ex(s){
    tick();if(s.k!=="if"&&s.k!=="do")yield {ln:s.ln};
    switch(s.k){
      case "decl":{const v=s.e?yield* ev(s.e):undefined;if(s.g||!top())G.set(s.n,v);else top().v.set(s.n,v);return;}
      case "set":yield* assign(s.a,yield* ev(s.e));return;
      case "if":for(const b of s.br){yield {ln:b.ln};if(yield* ev(b.c))return yield* body(b.b);}if(s.el)return yield* body(s.el);return;
      case "while":for(;;){if(!(yield* ev(s.c)))return;const r=yield* body(s.b);if(r===BRK)return;if(r)return r;tick();yield {ln:s.ln};}
      case "do":for(;;){const r=yield* body(s.b);if(r===BRK)return;if(r)return r;tick();yield {ln:s.cl};if(!(yield* ev(s.c)))return;}
      case "for":{const a=yield* ev(s.a),z=yield* ev(s.z),d=(yield* ev(s.st))*(s.dn?-1:1);if(!d)die("増分が0");
        for(let i=a;d>0?i<=z:i>=z;i=get(s.v)+d){setVar(s.v,i);yield {ln:s.ln,note:`${s.v}＝${i}`};const r=yield* body(s.b);if(r===BRK)return;if(r)return r;tick();}return;}
      case "each":{const a=yield* ev(s.a);for(const x of a){setVar(s.v,x);yield {ln:s.ln};const r=yield* body(s.b);if(r===BRK)return;if(r)return r;tick();}return;}
      case "ret":return new Ret(s.e?yield* ev(s.e):undefined);
      case "brk":return BRK;
      case "out":out.push(fmt(yield* ev(s.e),true));return;
      case "outa":out.push((yield* ev(s.e)).map(x=>fmt(x,true)).join(" "));return;
      case "push":(yield* ev(s.a)).push(yield* ev(s.e));return;
      case "swap":{const a=yield* ev(s.a),b=yield* ev(s.b);yield* assign(s.a,b);yield* assign(s.b,a);return;}
      case "expr":yield* ev(s.e);return;
    }
  }
  const S={G,st,out};yield {S};
  yield* body(P.main);
  let val;
  for(const s of C.main){if(s.k==="expr")val=yield* ev(s.e);else for(const x of ex(s))yield {skip:true};}// 呼出しの前の準備は記録に出さない
  return {val,out};
}
function fmt(v,raw,d){
  d=d||0;
  if(v===undefined)return "未定義";
  if(typeof v==="number")return String(Number.isInteger(v)?v:Math.round(v*1e4)/1e4);
  if(typeof v==="string")return raw?v:`"${v}"`;
  if(typeof v==="boolean")return String(v);
  if(Array.isArray(v))return "{"+v.map(x=>fmt(x,false,d)).join(", ")+"}";
  if(d>4)return "…";
  return "("+Object.keys(v).map(k=>k+":"+fmt(v[k],false,d+1)).join(", ")+")";
}
// 最後まで動かした結果（戻り値。なければ出力）を文字列で返す
function exec(src,call,opt){
  const g=run(src,call,opt);let r=g.next();while(!r.done)r=g.next();
  const {val,out}=r.value;return val===undefined&&out.length?out.join(" "):fmt(val,true);
}
// 1行ごとの記録：[{ln, vars:[[名前,値]], fn, out}]
function trace(src,call,opt){
  const g=run(src,call,opt),R=[];let r=g.next();const S=r.value.S;const max=(opt&&opt.steps)||400;
  const snap=()=>{const f=S.st[S.st.length-1];return {vars:[...(f?[...f.v]:[]),...S.G].map(([n,v])=>[n,fmt(v)]),fn:f?f.n+(S.st.length>1?`（${S.st.length}段目）`:""):"",out:S.out.join(" ")};};
  let val;
  try{for(;;){r=g.next();if(R.length)Object.assign(R[R.length-1],{aft:snap()});if(r.done){val=r.value.val;break;}if(r.value.skip||r.value.ln===undefined)continue;R.push({ln:r.value.ln,...snap()});if(R.length>=max){R.cut=true;break;}}}
  catch(e){if(!(e instanceof PErr))throw e;R.err=e.message;}
  R.val=val===undefined?null:fmt(val);return R;
}
// ---- 表示 ----
const SYM=[[/<-/g,"←"],[/<=/g,"≦"],[/>=/g,"≧"],[/!=/g,"≠"],[/ \+ /g," ＋ "],[/ - /g," － "],[/ \* /g," × "],[/ \/ /g," ÷ "]];
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function show(s){for(const [a,b] of SYM)s=s.replace(a,b);return esc(s);}
const KW=/(\/\*.*?\*\/)|("[^"]*")|(○)|\b(if|elseif|else|endif|while|endwhile|do|for|endfor|return|and|or|not|mod|true|false)\b|(整数型配列の配列|(?:整数|実数|文字|文字列|論理)型(?:の配列)?|大域)/g;
const paint=s=>s.replace(KW,(m,c,q,o,k,t)=>`<i class="${c?"cm":q?"st":o||k?"kw":"ty"}">${m}</i>`);
// 日本語の語の途中で折り返さないようにする
const words=s=>s.replace(/[ぁ-んァ-ヶー一-龠]+/g,'<span class="w">$&</span>');
// 行番号つきのプログラム。空欄は [[a]] と書き、変数名と紛れないように大文字で表示する
function html(src,o){
  o=o||{};return `<div class="code"${o.id?` id="${o.id}"`:""}>`+src.split("\n").map((l,i)=>{const n=l.match(/^ */)[0].length;
    return `<div class="cl" data-l="${i}"><span class="ln">${i+1}</span><span class="lc" style="--in:${n}">${words(paint(show(l.trim()))).replace(/\[\[(\w)\]\]/g,(_,k)=>`<b class="blk">${k.toUpperCase()}</b>`)||"&nbsp;"}</span></div>`;}).join("")+`</div>`;
}
const fill=(src,f)=>src.replace(/\[\[(\w)\]\]/g,(_,k)=>f[k.charCodeAt(0)-97]);
return {parse,run,exec,trace,fmt,html,show,words,fill,PErr};
})();
