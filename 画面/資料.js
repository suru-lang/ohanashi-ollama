// 📚 資料(⚙ の「📚 資料」)。名前を付けたファイルの集まりを作り、ファイルを足し、会話に付けます。
// ファイルの文は、添付と同じように画面で取り出します(PDF は pdf.js でページごとに。文字のないページは飛ばします)。
// サーバーが文を切り分けて、集まりの埋め込みのモデルで埋め込み、しまいます。会話に付けると、モデルが探して答えに使います。

let 資料群 = [];          // 資料の集まり [{id, name, model, documents, chunks}]
let 会話資料 = new Set(); // 開いている会話に付けた集まりの番号
let 資料足し先 = 0;       // ファイルを足す集まりの番号
const 資料開き = new Set(); // 文書の一覧を開いている集まりの番号

function 資料様子(文) { $("資料様子").textContent = 文; }

async function 資料要求(道, 方法 = "GET", 本文) {
  const r = await fetch("api/" + 道, {
    method: 方法,
    headers: 本文 === undefined ? {} : { "Content-Type": "application/json" },
    body: 本文 === undefined ? undefined : JSON.stringify(本文),
  });
  const j = await r.json().catch(() => ({ error: `${r.status} ${r.statusText}` }));
  if (!r.ok) throw new Error(j.error || `${r.status}`);
  return j;
}

// 集まりの一覧と、開いている会話に付けたものを読み直して出す
async function 資料欄表示() {
  if (!$("資料欄").open) return;
  try {
    資料群 = await 資料要求("collections");
    会話資料 = new Set(今 ? (await 資料要求(`conversations/${今.id}/collections`)).map((k) => k.id) : []);
  } catch (e) { 資料様子(`資料を読めませんでした(${e.message})`); return; }
  await 資料一覧表示();
}

async function 資料一覧表示() {
  const 一覧 = $("資料一覧");
  一覧.replaceChildren();
  for (const k of 資料群) {
    const li = document.createElement("li");
    const 頭 = document.createElement("div");
    頭.className = "資料頭";
    const 使う = Object.assign(document.createElement("input"), { type: "checkbox", checked: 会話資料.has(k.id), disabled: !今 });
    使う.setAttribute("aria-label", `この会話で「${k.name}」を使う`);
    使う.title = 今 ? "この会話で使う" : "会話を始めると付けられます";
    使う.addEventListener("change", () => 会話資料付け直す(k.id, 使う.checked));
    const 名 = Object.assign(document.createElement("span"), { className: "資料名", textContent: `📚 ${k.name}` });
    const 量 = Object.assign(document.createElement("span"), { className: "淡 小字", textContent: `${k.documents} 個のファイル・${k.chunks} 個の切れ端・${k.model}` });
    const 足す = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "ファイルを足す" });
    足す.addEventListener("click", () => { 資料足し先 = k.id; $("資料ファイル").value = ""; $("資料ファイル").click(); });
    const 中 = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: 資料開き.has(k.id) ? "閉じる" : "中身" });
    中.addEventListener("click", () => { if (資料開き.has(k.id)) 資料開き.delete(k.id); else 資料開き.add(k.id); 資料一覧表示(); });
    const 消す = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "消す" });
    消す.addEventListener("click", () => 資料消す(k));
    頭.append(使う, 名, 量, 足す, 中, 消す);
    li.append(頭);
    if (資料開き.has(k.id)) li.append(await 文書一覧作る(k));
    一覧.append(li);
  }
  資料様子(資料群.length
    ? (今 ? `この会話で使う: ${会話資料.size ? 資料群.filter((k) => 会話資料.has(k.id)).map((k) => k.name).join("、") : "なし"}` : "会話を始めると、集まりを会話に付けられます。")
    : "まだ集まりがありません。名前を付けて作り、ファイルを足してください。");
}

async function 文書一覧作る(k) {
  const ul = document.createElement("ul");
  ul.className = "資料文書";
  let j;
  try { j = await 資料要求(`collections/${k.id}/documents`); } catch (e) { ul.textContent = `読めませんでした(${e.message})`; return ul; }
  if (!j.documents.length) ul.append(Object.assign(document.createElement("li"), { className: "淡 小字", textContent: "まだファイルがありません" }));
  for (const d of j.documents) {
    const li = document.createElement("li");
    const 札 = `${d.name}(${d.pages ? `${d.pages} ページ・` : ""}${字数表示(d.chars)}・${d.chunks} 個の切れ端)`;
    const 消す = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "消す" });
    消す.addEventListener("click", async () => {
      try { await 資料要求(`collections/${k.id}/documents/${d.id}`, "DELETE"); } catch (e) { 資料様子(e.message); }
      資料欄表示();
    });
    li.append(Object.assign(document.createElement("span"), { textContent: 札 }), 消す);
    ul.append(li);
  }
  return ul;
}

async function 会話資料付け直す(番号, 付ける) {
  if (!今) return;
  const 群 = new Set(会話資料);
  if (付ける) 群.add(番号); else 群.delete(番号);
  try {
    会話資料 = new Set((await 資料要求(`conversations/${今.id}/collections`, "PUT", { collections: [...群] })).map((k) => k.id));
  } catch (e) { 資料様子(`付けられませんでした(${e.message})`); }
  資料一覧表示();
}

async function 資料消す(k) {
  if (!confirm(`「${k.name}」を消しますか?(${k.documents} 個のファイルの切れ端も消えます)`)) return;
  try { 資料群 = await 資料要求(`collections/${k.id}`, "DELETE"); } catch (e) { 資料様子(e.message); return; }
  資料欄表示();
}

async function 資料作る() {
  const 名 = $("資料名").value.trim();
  if (!名) return;
  try {
    資料群 = await 資料要求("collections", "POST", { name: 名, model: $("資料型").value.trim() });
  } catch (e) { 資料様子(`作れませんでした(${e.message})`); return; }
  $("資料名").value = "";
  // 今の会話で作ったなら、その会話に付ける
  const 新 = 資料群.at(-1);
  if (今 && 新) await 会話資料付け直す(新.id, true);
  else 資料一覧表示();
}

// ファイルの文を取り出す: PDF はページごと({name, pages})、文字のファイルはそのまま({name, text})
async function 資料の文(file) {
  if (file.type === "application/pdf" || 拡張子(file.name) === "pdf") {
    if (file.size > PDF上限) throw new Error("PDF が大きすぎます(20MB まで)");
    const r = await 頁.PDFを読む(await pdf読込(), {
      data: new Uint8Array(await file.arrayBuffer()),
      cMapUrl: 画面の道("外/pdfjs/cmaps/"),
      cMapPacked: true,
    }, null, (i, n) => 資料様子(`${file.name}: ${i}/${n} ページを読んでいます…`));
    return { name: file.name, pages: r.頁群.map((p) => p.文) };
  }
  if (!文書ファイルか(file)) throw new Error("読めない種類のファイルです(PDF か文字のファイルにしてください)");
  if (file.size > 文書ファイル上限) throw new Error("ファイルが大きすぎます(5MB まで)");
  return { name: file.name, text: await file.text() };
}

async function 資料ファイル足す(ファイル群) {
  const 先 = 資料群.find((k) => k.id === 資料足し先);
  if (!先) return;
  let 足した = 0;
  const 誤り = [];
  for (const f of ファイル群) {
    try {
      const 本文 = await 資料の文(f);
      資料様子(`${f.name} を切り分けて埋め込んでいます(${先.model})…`);
      await 資料要求(`collections/${先.id}/documents`, "POST", 本文);
      足した++;
    } catch (e) { 誤り.push(`${f.name}: ${e.message}`); }
  }
  資料開き.add(先.id);
  await 資料欄表示();
  if (誤り.length) 資料様子(`足せなかったもの: ${誤り.join(" / ")}`);
  else if (足した) 資料様子(`${足した} 個のファイルを「${先.name}」に足しました。`);
}

$("資料欄").addEventListener("toggle", 資料欄表示);
$("資料作る").addEventListener("click", 資料作る);
$("資料名").addEventListener("keydown", (e) => { if (e.key === "Enter" && !変換中(e)) { e.preventDefault(); 資料作る(); } });
$("資料ファイル").addEventListener("change", () => 資料ファイル足す([...$("資料ファイル").files]));
