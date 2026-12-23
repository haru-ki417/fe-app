// 科目B：データ構造及びアルゴリズム（整列・探索・スタックとリスト・木とグラフ・文字列とビット）

// ---------- 整列 ----------
B("b_sort",{p:"手続 bubble は、配列 a を昇順に整列する（バブルソート）。後ろから隣どうしを比べ、小さい方を前へ動かす。",
c:`○bubble(整数型の配列: a)
  整数型: i, j
  for (i を 1 から a の要素数 - 1 まで 1 ずつ増やす)
    for ([[a]])
      if ([[b]])
        a[j] と a[j - 1] の値を入れ替える
      endif
    endfor
  endfor`,
a:[["j を a の要素数 から i + 1 まで 1 ずつ減らす","a[j] < a[j - 1]"],["j を a の要素数 から i + 1 まで 1 ずつ減らす","a[j] > a[j - 1]"],["j を a の要素数 から 1 まで 1 ずつ減らす","a[j] < a[j - 1]"],["j を i から a の要素数 まで 1 ずつ増やす","a[j] < a[j - 1]"]],
run:[["d <- {5, 1, 4, 2, 3}; bubble(d); d","{1, 2, 3, 4, 5}"],["d <- {2, 1}; bubble(d); d","{1, 2}"]],tr:"bubble({4, 1, 3, 2})",
e:"i 回目が終わると a[i] まで確定するので、内側は末尾から i＋1 まで。j−1 が 0 になると範囲外なので、1 まで減らすのは誤り。昇順なので後ろの方が小さいときに入れ替える。"});
B("b_sort",{p:"手続 selection は、配列 a を昇順に整列する（選択ソート）。",
c:`○selection(整数型の配列: a)
  整数型: i, j, min
  for (i を 1 から a の要素数 - 1 まで 1 ずつ増やす)
    min <- [[a]]
    for (j を i + 1 から a の要素数 まで 1 ずつ増やす)
      if (a[j] < a[min])
        min <- [[b]]
      endif
    endfor
    a[i] と a[min] の値を入れ替える
  endfor`,
a:[["i","j"],["1","j"],["i","a[j]"],["a[i]","j"],["i + 1","j"]],
run:[["d <- {5, 1, 4, 2, 3}; selection(d); d","{1, 2, 3, 4, 5}"],["d <- {1, 2, 3}; selection(d); d","{1, 2, 3}"],["d <- {9, 8}; selection(d); d","{8, 9}"]],tr:"selection({4, 1, 3, 2})",
e:"min は「最小値のある要素番号」。未整列の先頭 i を仮の最小とし、もっと小さい a[j] があれば番号 j に更新する。i＋1 から始めると、a[i] がすでに最小のときに余計な入替えが起きる。"});
B("b_sort",{p:"手続 insertion は、配列 a を昇順に整列する（挿入ソート）。整列済みの部分の正しい位置に、次の要素を差し込む。",
c:`○insertion(整数型の配列: a)
  整数型: i, j, tmp
  for (i を 2 から a の要素数 まで 1 ずつ増やす)
    tmp <- a[i]
    j <- i - 1
    while ([[a]])
      a[j + 1] <- a[j]
      j <- j - 1
    endwhile
    [[b]] <- tmp
  endfor`,
a:[["(j >= 1) and (a[j] > tmp)","a[j + 1]"],["(j >= 1) and (a[j] > tmp)","a[j]"],["(j >= 1) and (a[j] < tmp)","a[j + 1]"],["(a[j] > tmp) and (j >= 1)","a[j + 1]"],["(j >= 1) or (a[j] > tmp)","a[j + 1]"]],
run:[["d <- {5, 1, 4, 2, 3}; insertion(d); d","{1, 2, 3, 4, 5}"],["d <- {1, 2}; insertion(d); d","{1, 2}"]],tr:"insertion({4, 1, 3, 2})",
q:"プログラム中の A，B に入れる正しい答えの組合せはどれか。ここで、and の左側の式が偽のとき、右側の式は評価しない。また、配列の範囲外を参照してはならない。",
e:"tmp より大きい要素を1つずつ後ろへずらし、空いた場所 a[j＋1] に入れる。先に j≧1 を調べないと、j＝0 のときに a[0] を参照してしまう（and の左右を逆にした選択肢が誤りなのはこのため）。"});
B("b_sort",{p:"手続 sort は、配列 data の first 番目から last 番目までを昇順に整列する。sort(1, 5) として呼び出したとき、/*** α ***/ の行を最初に実行した直後の出力はどれか。",
c:`大域: 整数型の配列: data <- {3, 5, 1, 4, 2}
大域: 整数型: cnt <- 0
○sort(整数型: first, 整数型: last)
  整数型: pivot <- data[first]
  整数型: i, m <- first
  for (i を first + 1 から last まで 1 ずつ増やす)
    if (data[i] < pivot)
      m <- m + 1
      data[m] と data[i] の値を入れ替える
    endif
  endfor
  data[first] と data[m] の値を入れ替える
  data の全要素を空白区切りで出力する /*** α ***/`,
a:["2 1 3 4 5","1 2 3 4 5","3 1 2 4 5","1 2 3 5 4","2 1 3 5 4"],out:"sort(1, 5)",
e:"基準値（ピボット）は 3。3より小さい 1 と 2 が前に集まり {3, 1, 2, 4, 5}、最後に先頭の 3 を境目 m＝3 の要素 2 と入れ替えて {2, 1, 3, 4, 5}。3 の左は小さい値、右は大きい値に分かれる。クイックソートの分割の1回分。"});
B("b_sort",{p:"手続 mergeSort は、配列 a の l 番目から r 番目までを昇順に整列する（マージソート）。手続 merge(a, l, m, r) は、整列済みの a[l]〜a[m] と a[m＋1]〜a[r] を併合する。",
c:`○mergeSort(整数型の配列: a, 整数型: l, 整数型: r)
  整数型: m
  if ([[a]])
    m <- (l + r) / 2 の商
    mergeSort(a, l, m)
    mergeSort(a, [[b]], r)
    merge(a, l, m, r)
  endif

○merge(整数型の配列: a, 整数型: l, 整数型: m, 整数型: r)
  整数型の配列: w <- {}
  整数型: i <- l, j <- m + 1, k
  while ((i <= m) or (j <= r))
    if ((j > r) or ((i <= m) and (a[i] <= a[j])))
      w の末尾に a[i] を追加する
      i <- i + 1
    else
      w の末尾に a[j] を追加する
      j <- j + 1
    endif
  endwhile
  for (k を 1 から w の要素数 まで 1 ずつ増やす)
    a[l + k - 1] <- w[k]
  endfor`,
a:[["l < r","m + 1"],["l < r","m"],["l <= r","m + 1"],["l > r","m + 1"],["l < r","r"]],
run:[["d <- {5, 1, 4, 2, 3}; mergeSort(d, 1, 5); d","{1, 2, 3, 4, 5}"],["d <- {2, 1}; mergeSort(d, 1, 2); d","{1, 2}"],["d <- {4, 3, 2, 1}; mergeSort(d, 1, 4); d","{1, 2, 3, 4}"]],tr:"mergeSort({3, 1, 2}, 1, 3)",
e:"要素が2つ以上（l＜r）のときだけ分ける。l≦r だと要素1つでも分け続けて終わらない。左半分は l〜m、右半分は m＋1〜r で、m が両方に入らないようにする。"});
B("b_sort",{p:"次の手続 gapSort を配列 {6, 3, 5, 2, 4, 1} に対して gap＝3 で1回呼び出した後の配列はどれか。",
c:`○gapSort(整数型の配列: a, 整数型: gap)
  整数型: i, j, tmp
  for (i を gap + 1 から a の要素数 まで 1 ずつ増やす)
    tmp <- a[i]
    j <- i - gap
    while ((j >= 1) and (a[j] > tmp))
      a[j + gap] <- a[j]
      j <- j - gap
    endwhile
    a[j + gap] <- tmp
  endfor`,
a:["{2, 3, 1, 6, 4, 5}","{1, 2, 3, 4, 5, 6}","{2, 4, 1, 6, 3, 5}","{5, 2, 4, 1, 3, 6}","{2, 3, 5, 6, 4, 1}"],out:"d <- {6, 3, 5, 2, 4, 1}; gapSort(d, 3); d",
e:"3つおきの組 (1番,4番)・(2番,5番)・(3番,6番) をそれぞれ挿入ソートする。(6,2)→(2,6)、(3,4)→そのまま、(5,1)→(1,5)。よって {2, 3, 1, 6, 4, 5}。間隔を縮めながら繰り返すとシェルソートになる。"});

// ---------- 探索 ----------
B("b_srch",{p:"関数 bsearch は、昇順に整列済みで重複のない配列 a から値 x を2分探索し、見つかれば要素番号、なければ −1 を返す。",
c:`○整数型: bsearch(整数型の配列: a, 整数型: x)
  整数型: lo <- 1, hi <- a の要素数, mid
  while ([[a]])
    mid <- (lo + hi) / 2 の商
    if (a[mid] = x)
      return mid
    elseif (a[mid] < x)
      [[b]]
    else
      hi <- mid - 1
    endif
  endwhile
  return -1`,
a:[["lo <= hi","lo <- mid + 1"],["lo < hi","lo <- mid + 1"],["lo <= hi","lo <- mid"],["lo <= hi","hi <- mid + 1"],["lo < hi","lo <- mid"]],
run:[["bsearch({1, 3, 5, 7, 9}, 9)","5"],["bsearch({1, 3, 5, 7, 9}, 1)","1"],["bsearch({1, 3, 5, 7, 9}, 4)","-1"],["bsearch({2}, 2)","1"]],tr:"bsearch({1, 3, 5, 7, 9}, 9)",
e:"候補が1つ（lo＝hi）でも調べる必要があるので lo≦hi。調べた mid は候補から外すので lo←mid＋1。lo←mid だと候補が減らず、終わらなくなることがある。"});
B("b_srch",{p:"関数 search は番兵法で配列 a から x を線形探索する。見つかれば要素番号、なければ 0 を返す。",
c:`○整数型: search(整数型の配列: a, 整数型: x)
  整数型: i <- 1, n <- a の要素数
  a の末尾に x を追加する
  while ([[a]])
    i <- i + 1
  endwhile
  if ([[b]])
    return i
  endif
  return 0`,
a:[["a[i] != x","i <= n"],["a[i] != x","i <= n + 1"],["a[i] = x","i <= n"],["i <= n","a[i] = x"],["a[i] != x","i < n"]],
run:[["search({4, 8, 6}, 6)","3"],["search({4, 8, 6}, 5)","0"],["search({4, 8, 6}, 4)","1"]],tr:"search({4, 8, 6}, 5)",
e:"末尾に探す値（番兵）を置くと必ず見つかるので、繰返しの条件から「範囲内か」の判定をなくせる。止まった位置が元の範囲 n 以内なら本物、n＋1 なら番兵なので見つからなかったことになる。"});
B("b_srch",{p:"次の関数 cmpCount は、2分探索で x を見つけるまでに a[mid] と比べた要素の数を返す。要素数 7 の配列 {2, 4, 6, 8, 10, 12, 14} で x＝10 のときの戻り値はどれか。",
c:`○整数型: cmpCount(整数型の配列: a, 整数型: x)
  整数型: lo <- 1, hi <- a の要素数, mid, cnt <- 0
  while (lo <= hi)
    mid <- (lo + hi) / 2 の商
    cnt <- cnt + 1
    if (a[mid] = x)
      return cnt
    elseif (a[mid] < x)
      lo <- mid + 1
    else
      hi <- mid - 1
    endif
  endwhile
  return cnt`,a:["3","1","2","4","5"],out:"cmpCount({2, 4, 6, 8, 10, 12, 14}, 10)",
e:"1回目 mid＝4（8）→右、2回目 lo＝5, hi＝7 で mid＝6（12）→左、3回目 lo＝hi＝5（10）で発見。7要素なら最大でも3回。"});
B("b_srch",{p:"関数 lower は、昇順に整列済みの配列 a の中で、x 以上の最初の要素の番号を返す。すべての要素が x より小さいときは、要素数＋1 を返す。",
c:`○整数型: lower(整数型の配列: a, 整数型: x)
  整数型: lo <- 1, hi <- a の要素数 + 1, mid
  while (lo < hi)
    mid <- (lo + hi) / 2 の商
    if ([[a]])
      lo <- mid + 1
    else
      [[b]]
    endif
  endwhile
  return lo`,
a:[["a[mid] < x","hi <- mid"],["a[mid] <= x","hi <- mid"],["a[mid] < x","hi <- mid - 1"],["a[mid] > x","hi <- mid"],["a[mid] >= x","hi <- mid"]],
run:[["lower({1, 3, 3, 5}, 3)","2"],["lower({1, 3, 3, 5}, 4)","4"],["lower({1, 3, 3, 5}, 6)","5"],["lower({1, 3, 3, 5}, 0)","1"],["lower({1, 3, 5}, 3)","2"]],tr:"lower({1, 3, 3, 5}, 3)",
e:"a[mid]＜x なら答えは mid より右。そうでなければ mid 自身が答えかもしれないので hi←mid（mid−1 にすると答えを捨てる）。同じ値が並んでいても最初の位置が求まる。"});
B("b_srch",{p:"大きさ 7 のハッシュ表に、ハッシュ関数 (x mod 7)＋1 でデータを格納する。格納先がすでに使われていたら次の位置へ進み、末尾の次は先頭に戻る（オープンアドレス法）。{10, 17, 5, 3} をこの順に格納したとき、3 が入る要素番号はどれか。",
c:`大域: 整数型の配列: tbl <- {7 個の 未定義の値}
○整数型: put(整数型: x)
  整数型: h <- (x mod 7) + 1
  while (tbl[h] が 未定義でない)
    h <- (h mod 7) + 1
  endwhile
  tbl[h] <- x
  return h`,a:["7","4","5","6","1"],out:"put(10); put(17); put(5); put(3)",
e:"10→3＋1＝4番、17→4番は使用中なので5番、5→6番、3→4番・5番・6番が使用中なので7番。同じ位置に集まる（衝突する）と、探すときも時間がかかる。"});
B("b_srch",{p:"手続 addHash は、チェイン法のハッシュ表に値 v を登録する。配列 tbl の各要素は、同じハッシュ値をもつ要素の連結リストの先頭を参照する。クラス Node の構成子 Node(v, n) は、メンバー変数 val を v、next を n で初期化する。新しい要素はリストの先頭に入れる。",
c:`大域: Nodeの配列: tbl <- {5 個の 未定義の値}
○addHash(整数型: v)
  整数型: h <- (v mod 5) + 1
  Node: p <- Node(v, [[a]])
  [[b]] <- p`,
a:[["tbl[h]","tbl[h]"],["未定義の値","tbl[h]"],["tbl[h]","tbl[h].next"],["p","tbl[h]"],["tbl[v]","tbl[h]"]],cls:{Node:["val","next"]},
run:[["addHash(3); addHash(8); addHash(13); tbl[4]","(val:13, next:(val:8, next:(val:3, next:未定義)))"]],tr:"addHash(3); addHash(8)",
e:"先頭への挿入は「新しい要素の next に今の先頭を入れる」→「先頭を新しい要素にする」の順。next を未定義にすると、それまでの要素（3 や 8）をたどれなくなる。"});

// ---------- スタック・キュー・リスト ----------
B("b_list",{p:"手続 enq と関数 deq は、要素数 4 の配列 q を輪のように使うキュー（リングバッファ）を操作する。cnt は入っている要素の数、head は先頭の要素番号を表す。",
c:`大域: 整数型の配列: q <- {4 個の 0}
大域: 整数型: head <- 1, cnt <- 0
○論理型: enq(整数型: x)
  if (cnt = 4)
    return false
  endif
  q[[[a]]] <- x
  cnt <- cnt + 1
  return true

○整数型: deq()
  整数型: x <- q[head]
  head <- [[b]]
  cnt <- cnt - 1
  return x`,
a:[["(head + cnt - 1) mod 4 + 1","head mod 4 + 1"],["head + cnt","head mod 4 + 1"],["(head + cnt) mod 4 + 1","head mod 4 + 1"],["(head + cnt - 1) mod 4 + 1","(head + 1) mod 4"],["(head + cnt - 1) mod 4 + 1","head + 1"]],
run:[["enq(1); enq(2); enq(3); deq(); deq(); enq(4); enq(5); enq(6); deq(); deq(); deq(); deq()","6"],["enq(7); enq(8); q","{7, 8, 0, 0}"],["enq(1); enq(2); enq(3); enq(4); enq(5)","false"]],tr:"enq(7); enq(8); deq()",
e:"要素番号が 1〜4 なので、「1つ進めて端なら1に戻る」は head mod 4＋1（4→1、3→4）。次に入れる位置は head から cnt 個先なので (head＋cnt−1) mod 4＋1。"});
B("b_list",{p:"スタック s に対して、push(x) は x を積み、pop() は一番上の値を取り出して返す。次の手続を実行したときの出力はどれか。",
c:`大域: 整数型の配列: s <- {9 個の 0}
大域: 整数型: sp <- 0
○push(整数型: x)
  sp <- sp + 1
  s[sp] <- x
○整数型: pop()
  sp <- sp - 1
  return s[sp + 1]
○main()
  整数型: a, b
  push(8)
  push(5)
  push(2)
  a <- pop()
  b <- pop()
  push(b - a)
  a <- pop()
  b <- pop()
  push(b * a)
  pop() を出力する`,a:["24","-24","30","22","56"],out:"main()",
e:"a＝2、b＝5 で 5−2＝3 を積む。次に a＝3、b＝8 で 8×3＝24。逆ポーランド記法「8 5 2 − ×」の計算と同じ。先に出る方が「後の」値なので、引き算は b−a の順になる。"});
B("b_list",{p:"関数 calc は、逆ポーランド記法の式を要素ごとに配列 t で受け取り、計算結果を返す。演算子は \"+\"、\"-\"、\"*\" だけとし、数は 1〜9 の1桁とする。toInt は数字の文字列を整数に直す関数とする。",
c:`○整数型: calc(文字列型の配列: t)
  整数型の配列: s <- {9 個の 0}
  整数型: sp <- 0, i
  for (i を 1 から t の要素数 まで 1 ずつ増やす)
    if ((t[i] = "+") or (t[i] = "-") or (t[i] = "*"))
      [[a]]
      if (t[i] = "+")
        s[sp] <- s[sp] + s[sp + 1]
      elseif (t[i] = "-")
        s[sp] <- [[b]]
      else
        s[sp] <- s[sp] * s[sp + 1]
      endif
    else
      sp <- sp + 1
      s[sp] <- toInt(t[i])
    endif
  endfor
  return s[1]`,
a:[["sp <- sp - 1","s[sp] - s[sp + 1]"],["sp <- sp - 1","s[sp + 1] - s[sp]"],["sp <- sp - 2","s[sp] - s[sp + 1]"],["sp <- sp + 1","s[sp] - s[sp + 1]"],["sp <- sp - 1","s[sp] - s[sp - 1]"]],lib:"toInt",
run:[['calc({"9", "4", "-", "2", "*"})',"10"],['calc({"3", "5", "+"})',"8"],['calc({"8", "1", "2", "+", "-"})',"5"]],tr:'calc({"9", "4", "-", "2", "*"})',
e:"2つの値を1つにするので、スタックの高さは1つ減る。先に積んだ方（s[sp]）が左の値、後に積んだ方（s[sp＋1]）が右の値なので、引き算は s[sp]−s[sp＋1]。"});
B("b_list",{p:"手続 append は、単方向リストの末尾に、値 v をもつ要素を追加する。クラス Node の構成子 Node(v) は、メンバー変数 val を v で初期化し、next は未定義とする。大域変数 head はリストの先頭の要素を参照し、リストが空のときは未定義である。",
c:`大域: Node: head <- 未定義の値
○append(整数型: v)
  Node: p, n <- Node(v)
  if ([[a]])
    head <- n
  else
    p <- head
    while ([[b]])
      p <- p.next
    endwhile
    p.next <- n
  endif`,
a:[["head が 未定義","p.next が 未定義でない"],["head が 未定義","p が 未定義でない"],["head が 未定義でない","p.next が 未定義でない"],["head が 未定義","p.next が 未定義"],["head.next が 未定義","p.next が 未定義でない"]],cls:{Node:["val","next"]},
run:[["append(1); append(2); append(3); head","(val:1, next:(val:2, next:(val:3, next:未定義)))"],["append(5); head.val","5"]],tr:"append(1); append(2); append(3)",
e:"末尾の要素は「next が未定義」の要素。そこで止まるように、next が未定義でない間だけ進む。p が未定義になるまで進むと、行き過ぎて p.next に代入できない。"});
B("b_list",{p:"手続 delNext は、単方向リストの要素 p の次の要素をリストから取り除く。p の次の要素は必ずあるものとする。クラス Node はメンバー変数 val と next をもつ。",
c:`○delNext(Node: p)
  p.next <- [[a]]`,
a:["p.next.next","p.next","p","未定義の値","p.next.val"],cls:{Node:["val","next"]},
run:[["h <- Node(1, Node(2, Node(3, 未定義の値))); delNext(h); h","(val:1, next:(val:3, next:未定義))"],["h <- Node(1, Node(2, 未定義の値)); delNext(h); h","(val:1, next:未定義)"]],tr:"delNext(Node(1, Node(2, Node(3, 未定義の値))))",
e:"p の次の「さらに次」を p の次にすると、間の要素が外れる。未定義にすると、取り除く要素より後ろも全部失われる。"});
B("b_list",{p:"関数 reverse は、単方向リストの並びを逆にして、新しい先頭の要素を返す。クラス Node はメンバー変数 val と next をもつ。",
c:`○Node: reverse(Node: head)
  Node: prev <- 未定義の値
  Node: cur <- head
  Node: nxt
  while (cur が 未定義でない)
    nxt <- cur.next
    [[a]]
    prev <- cur
    [[b]]
  endwhile
  return prev`,
a:[["cur.next <- prev","cur <- nxt"],["cur.next <- nxt","cur <- nxt"],["cur.next <- prev","cur <- cur.next"],["prev.next <- cur","cur <- nxt"],["cur <- prev","cur <- nxt"]],cls:{Node:["val","next"]},
run:[["reverse(Node(1, Node(2, Node(3, 未定義の値))))","(val:3, next:(val:2, next:(val:1, next:未定義)))"],["reverse(Node(9, 未定義の値))","(val:9, next:未定義)"]],tr:"reverse(Node(1, Node(2, Node(3, 未定義の値))))",
e:"次の要素を nxt に退避してから、今の要素の next を1つ前（prev）へ向け直す。向け直した後に cur.next で進もうとすると後戻りしてしまうので、退避した nxt へ進む。"});
B("b_list",{p:"優先度付きキューに対して、手続 add は値を降順の位置に挿入し、関数 get は最大の値（先頭）を取り出す。次の main を実行したときの出力はどれか。",
c:`大域: 整数型の配列: h <- {}
○add(整数型: x)
  整数型: i
  h の末尾に x を追加する
  i <- h の要素数
  while ((i > 1) and (h[i] > h[i - 1]))
    h[i] と h[i - 1] の値を入れ替える
    i <- i - 1
  endwhile
○整数型: get()
  整数型: x <- h[1], i
  for (i を 1 から h の要素数 - 1 まで 1 ずつ増やす)
    h[i] <- h[i + 1]
  endfor
  h[h の要素数] <- 0
  return x
○main()
  add(3)
  add(7)
  get() を出力する
  add(5)
  add(1)
  get() を出力する
  get() を出力する`,a:["7 5 3","7 5 1","3 7 5","7 3 5","7 1 5"],out:"main()",
e:"優先度付きキューは、入れた順ではなく値の大きい順に出る。3・7 を入れて 7 が出る。残りは 3。5・1 を加えると大きい順に 5・3・1 なので、次は 5、3。"});

// ---------- 木・グラフ ----------
B("b_tree",{p:"2分木を、クラス Tree のメンバー変数 val・left・right で表す。手続 order を根（値 1）に対して呼び出したときの出力はどれか。木は、1 の左が 2・右が 3、2 の左が 4・右が 5 である。",
c:`○order(Tree: t)
  if (t が 未定義でない)
    order(t.left)
    t.val を出力する
    order(t.right)
  endif`,a:["4 2 5 1 3","1 2 4 5 3","4 5 2 3 1","1 2 3 4 5","2 4 5 1 3"],cls:{Tree:["val","left","right"]},
out:"order(Tree(1, Tree(2, Tree(4, 未定義の値, 未定義の値), Tree(5, 未定義の値, 未定義の値)), Tree(3, 未定義の値, 未定義の値)))",
e:"左の部分木 → 自分 → 右の部分木 の順なので「間順（中間順）」。先に自分なら先行順 1 2 4 5 3、最後に自分なら後行順 4 5 2 3 1。"});
B("b_tree",{p:"関数 depth は、2分木の深さ（根から葉までの要素の数の最大）を返す。空の木の深さは 0 とする。クラス Tree はメンバー変数 val・left・right をもつ。",
c:`○整数型: depth(Tree: t)
  整数型: l, r
  if (t が 未定義)
    return [[a]]
  endif
  l <- depth(t.left)
  r <- depth(t.right)
  if (l > r)
    return l + 1
  else
    return [[b]]
  endif`,
a:[["0","r + 1"],["1","r + 1"],["0","r"],["0","l + r + 1"],["-1","r + 1"]],cls:{Tree:["val","left","right"]},
run:[["depth(Tree(1, Tree(2, Tree(4, 未定義の値, 未定義の値), 未定義の値), Tree(3, 未定義の値, 未定義の値)))","3"],["depth(Tree(1, 未定義の値, 未定義の値))","1"],["depth(未定義の値)","0"],["depth(Tree(1, Tree(2, 未定義の値, 未定義の値), Tree(3, 未定義の値, 未定義の値)))","2"]],tr:"depth(Tree(1, Tree(2, 未定義の値, 未定義の値), 未定義の値))",
e:"「左右の深い方＋自分の1」。l＋r＋1 にすると要素の個数を数えることになる。"});
B("b_tree",{p:"関数 find は、2分探索木に値 x があれば true、なければ false を返す。2分探索木では、どの要素についても、左の部分木の値はその要素より小さく、右の部分木の値は大きい。",
c:`○論理型: find(Tree: t, 整数型: x)
  while (t が 未定義でない)
    if (t.val = x)
      return true
    elseif ([[a]])
      t <- [[b]]
    else
      t <- t.right
    endif
  endwhile
  return false`,
a:[["x < t.val","t.left"],["x > t.val","t.left"],["x < t.val","t.left.left"],["x < t.val","t.right"],["t.left が 未定義でない","t.left"]],cls:{Tree:["val","left","right"]},
run:[["find(Tree(5, Tree(3, Tree(1, 未定義の値, 未定義の値), Tree(4, 未定義の値, 未定義の値)), Tree(8, 未定義の値, 未定義の値)), 4)","true"],["find(Tree(5, Tree(3, 未定義の値, 未定義の値), Tree(8, 未定義の値, 未定義の値)), 8)","true"],["find(Tree(5, Tree(3, 未定義の値, 未定義の値), 未定義の値), 9)","false"],["find(Tree(5, Tree(3, 未定義の値, 未定義の値), 未定義の値), 3)","true"]],tr:"find(Tree(5, Tree(3, Tree(1, 未定義の値, 未定義の値), Tree(4, 未定義の値, 未定義の値)), Tree(8, 未定義の値, 未定義の値)), 4)",
e:"探す値が今の要素より小さければ左、大きければ右へ。片側だけを調べるので、釣り合った木なら比較は木の高さ（およそ log₂n 回）で済む。"});
B("b_tree",{p:"最大の値が根に来るヒープを配列 h で表す。要素番号 i の要素の子は、2i と 2i＋1 にある。手続 up は、要素番号 i の値を正しい位置まで上へ動かす。",
c:`○up(整数型の配列: h, 整数型: i)
  整数型: p
  while (i > 1)
    p <- [[a]]
    if (h[p] >= h[i])
      繰返し処理を終了する
    endif
    h[p] と h[i] の値を入れ替える
    [[b]]
  endwhile`,
a:[["i / 2 の商","i <- p"],["i - 1","i <- p"],["i / 2 の商","i <- i - 1"],["i * 2","i <- p"],["(i - 1) / 2 の商","i <- p"]],
run:[["d <- {9, 7, 8, 3, 5, 2, 10}; up(d, 7); d","{10, 7, 9, 3, 5, 2, 8}"],["d <- {9, 7, 8, 3, 8}; up(d, 5); d","{9, 8, 8, 3, 7}"],["d <- {4, 9}; up(d, 2); d","{9, 4}"]],tr:"up({9, 7, 8, 3, 5, 2, 10}, 7)",
e:"子が 2i・2i＋1 なので、親は i÷2 の商（7→3→1）。親より大きければ入れ替え、親の位置に移って続ける。"});
B("b_tree",{p:"頂点 1〜5 の無向グラフを、辺があれば 1、なければ 0 の隣接行列 g で表す。手続 bfs は、始点 s から幅優先探索で訪れた順に頂点番号を出力する。",
c:`大域: 整数型配列の配列: g <- {{0, 1, 1, 0, 0}, {1, 0, 0, 1, 0}, {1, 0, 0, 1, 1}, {0, 1, 1, 0, 0}, {0, 0, 1, 0, 0}}
○bfs(整数型: s)
  論理型の配列: seen <- {5 個の false}
  整数型の配列: q <- {s}
  整数型: h <- 1, v, w
  seen[s] <- true
  while (h <= q の要素数)
    v <- q[h]
    h <- h + 1
    v を出力する
    for (w を 1 から 5 まで 1 ずつ増やす)
      if ([[a]])
        [[b]]
        q の末尾に w を追加する
      endif
    endfor
  endwhile`,
a:[["(g[v, w] = 1) and (not seen[w])","seen[w] <- true"],["g[v, w] = 1","seen[w] <- true"],["(g[v, w] = 1) and (not seen[w])","seen[v] <- true"],["(g[v, w] = 1) and seen[w]","seen[w] <- true"],["(g[v, w] = 1) or (not seen[w])","seen[w] <- true"]],
run:[["bfs(1)","1 2 3 4 5"],["bfs(4)","4 2 3 1 5"]],tr:"bfs(1)",
e:"辺があり、まだ訪れていない（キューに入れていない）頂点だけを入れる。印はキューに入れるときに付ける。取り出したときに付けると、2 と 3 の両方から 4 が入って重複する。"});
B("b_tree",{p:"手続 dfs は、グラフを深さ優先探索で訪れた順に頂点番号を出力する。adj[v] は、頂点 v に隣り合う頂点の番号を昇順に並べた配列である。dfs(1) の出力はどれか。",
c:`大域: 整数型配列の配列: adj <- {{2, 3}, {1, 4}, {1, 4, 5}, {2, 3}, {3}}
大域: 論理型の配列: seen <- {5 個の false}
○dfs(整数型: v)
  整数型: w
  seen[v] <- true
  v を出力する
  for (w に adj[v] の要素の値を順に代入する)
    if (not seen[w])
      dfs(w)
    endif
  endfor`,a:["1 2 4 3 5","1 2 3 4 5","1 3 5 4 2","1 2 4 5 3","1 3 4 2 5"],out:"dfs(1)",
e:"行けるところまで進んでから戻る。1→2→4→3→5。3 から見て 1 と 4 は訪問済みなので 5 へ進む。幅優先なら 1 2 3 4 5。"});
B("b_tree",{p:"ダイクストラ法で、頂点 1 から各頂点への最短距離を求める。w[i, j] は辺の重みで、辺がないところは 999 とする。プログラム中の空欄を埋めて完成させる。",
c:`大域: 整数型配列の配列: w <- {{999, 4, 1, 999}, {4, 999, 2, 5}, {1, 2, 999, 8}, {999, 5, 8, 999}}
○整数型の配列: shortest()
  整数型の配列: dist <- {0, 999, 999, 999}
  論理型の配列: done <- {4 個の false}
  整数型: k, i, u
  for (k を 1 から 4 まで 1 ずつ増やす)
    u <- 0
    for (i を 1 から 4 まで 1 ずつ増やす)
      if (not done[i])
        if ((u = 0) or (dist[i] < dist[u]))
          u <- i
        endif
      endif
    endfor
    [[a]]
    for (i を 1 から 4 まで 1 ずつ増やす)
      if (dist[u] + w[u, i] < dist[i])
        dist[i] <- [[b]]
      endif
    endfor
  endfor
  return dist`,q:"プログラム中の A，B に入れる正しい答えの組合せはどれか。",
a:[["done[u] <- true","dist[u] + w[u, i]"],["done[u] <- true","w[u, i]"],["done[i] <- true","dist[u] + w[u, i]"],["done[k] <- true","dist[u] + w[u, i]"],["done[u] <- true","dist[i] + w[u, i]"]],
run:[["shortest()","{0, 3, 1, 8}"]],tr:"shortest()",
e:"まだ確定していない頂点の中で距離が最小の u を確定し（done[u]）、u を経由した方が短くなる頂点の距離を「dist[u]＋辺の重み」に更新する。答えは 1→3→2 で 3、1→3→2→4 で 8。"});

// ---------- 文字列・ビット ----------
B("b_str",{p:"関数 isPal は、文字列 s が回文（前から読んでも後ろから読んでも同じ）なら true、そうでなければ false を返す。s[i] は s の i 番目の文字を表す。",
c:`○論理型: isPal(文字列型: s)
  整数型: i, n <- s の文字数
  for (i を 1 から n / 2 の商 まで 1 ずつ増やす)
    if (s[i] != s[[[a]]])
      return false
    endif
  endfor
  return true`,
a:["n - i + 1","n - i","n + 1","n / 2 の商 + i","n - i - 1"],
run:[['isPal("level")',"true"],['isPal("abca")',"false"],['isPal("abba")',"true"],['isPal("a")',"true"],['isPal("abab")',"false"]],tr:'isPal("abca")',
e:"1番目の相手は n 番目、2番目の相手は n−1 番目なので n−i＋1。i＝1 を入れて n になるかを確かめると間違えにくい。"});
B("b_str",{p:"関数 match は、文字列 t の中で文字列 p が最初に現れる位置を返し、なければ 0 を返す。",
c:`○整数型: match(文字列型: t, 文字列型: p)
  整数型: i, j
  for (i を 1 から [[a]] まで 1 ずつ増やす)
    j <- 1
    while ((j <= p の文字数) and (t[i + j - 1] = p[j]))
      j <- j + 1
    endwhile
    if ([[b]])
      return i
    endif
  endfor
  return 0`,
a:[["t の文字数 - p の文字数 + 1","j > p の文字数"],["t の文字数 - p の文字数","j > p の文字数"],["t の文字数","j > p の文字数"],["t の文字数 - p の文字数 + 1","j = p の文字数"],["t の文字数 - p の文字数 + 1","j <= p の文字数"]],
run:[['match("banana", "nan")',"3"],['match("abcd", "cd")',"3"],['match("abc", "x")',"0"],['match("aab", "ab")',"2"],['match("abca", "ad")',"0"]],tr:'match("banana", "nan")',
e:"最後に比べ始められる位置は「長さの差＋1」。それより後ろまで調べると t の範囲外を参照する。全部の文字が一致すると j は p の文字数を1つ超えて止まる。"});
B("b_str",{p:"関数 rle は、文字列 s を「文字とその連続する個数」に変換した文字列を返す（ランレングス圧縮）。例えば \"aaabcc\" は \"a3b1c2\" になる。演算子 ＋ は文字列を連結し、toStr は整数を文字列に直す。s の文字数は 1 以上とする。",
c:`○文字列型: rle(文字列型: s)
  文字列型: r <- ""
  整数型: i, cnt <- 1
  for (i を 2 から s の文字数 まで 1 ずつ増やす)
    if (s[i] = s[i - 1])
      cnt <- cnt + 1
    else
      r <- r + [[a]] + toStr(cnt)
      [[b]]
    endif
  endfor
  return r + s[s の文字数] + toStr(cnt)`,lib:"toStr",
a:[["s[i - 1]","cnt <- 1"],["s[i]","cnt <- 1"],["s[i - 1]","cnt <- 0"],["s[i]","cnt <- 0"],["s[cnt]","cnt <- 1"]],
run:[['rle("aaabcc")',"a3b1c2"],['rle("x")',"x1"],['rle("abb")',"a1b2"]],tr:'rle("aaabcc")',
e:"文字が変わったときに書き出すのは、変わる前の文字 s[i−1]。新しい文字をもう1つ見ているので、個数は 0 ではなく 1 に戻す。"});
B("b_str",{p:"関数 bits は、8ビット型の値 x のうち、値が 1 のビットの個数を返す。演算子 ∧ はビット単位の論理積、>> は指定したビット数の右論理シフトを表す。",
c:`○整数型: bits(整数型: x)
  整数型: i, cnt <- 0
  for (i を 1 から 8 まで 1 ずつ増やす)
    if ([[a]])
      cnt <- cnt + 1
    endif
    x <- [[b]]
  endfor
  return cnt`,
a:[["(x ∧ 1) = 1","x >> 1"],["(x ∨ 1) = 1","x >> 1"],["(x ∧ 1) = 0","x >> 1"],["(x ∧ 1) = 1","x >> i"],["(x ⊕ 1) = 1","x >> 1"]],
run:[["bits(181)","5"],["bits(0)","0"],["bits(255)","8"],["bits(8)","1"]],tr:"bits(13)",
e:"1 との論理積で最下位ビットだけを取り出し、1 なら数える。その後1ビットずつ右へずらす。x 自身を書き換えているので、ずらすのは毎回 1 ビット。"});
B("b_str",{p:"8ビットの値 x のビットの並びを逆にする関数 rev である。rev(6) の戻り値はどれか。ここで、演算子 ∨ はビット単位の論理和、<< と >> は論理シフトを表し、6 は2進数で 00000110 である。",
c:`○整数型: rev(整数型: x)
  整数型: r <- 0, i
  for (i を 1 から 8 まで 1 ずつ増やす)
    r <- (r << 1) ∨ (x ∧ 1)
    x <- x >> 1
  endfor
  return r`,a:["96","6","192","48","249"],out:"rev(6)",
e:"00000110 を逆に並べると 01100000＝64＋32＝96。x の最下位ビットを取り出しては、r を左にずらしながら右端に入れていく。"});
B("b_str",{p:"シーザー暗号の関数 enc は、英小文字だけからなる文字列 s の各文字を、アルファベット順で k 文字後ろの文字に置き換える（z の次は a に戻る）。pos(c) は a を 1、z を 26 とする順番を、chr(n) は n 番目の英小文字を返す。",
c:`○文字列型: enc(文字列型: s, 整数型: k)
  文字列型: r <- ""
  整数型: i
  for (i を 1 から s の文字数 まで 1 ずつ増やす)
    r <- r + chr([[a]])
  endfor
  return r`,lib:"pos,chr",
a:["(pos(s[i]) + k - 1) mod 26 + 1","(pos(s[i]) + k) mod 26","pos(s[i]) + k","(pos(s[i]) + k) mod 26 + 1","(pos(s[i]) - k + 25) mod 26 + 1"],
run:[['enc("abc", 3)',"def"],['enc("xyz", 3)',"abc"],['enc("w", 3)',"z"]],tr:'enc("wxy", 3)',
e:"1〜26 で循環させるには、いったん 1 を引いて 0〜25 にそろえ、26 で割った余りをとってから 1 を足す。(pos＋k) mod 26 は、ちょうど 26（z）になるとき 0 になって失敗する。"});
