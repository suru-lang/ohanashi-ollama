// ウェブ検索の鍵: ⚙ の「🌐 ウェブ検索」で、Ollama の web 検索 API の鍵をしまう・消す(管理する人だけ。ほかの人には欄を出さない)。
// サーバーは鍵を返さず、何を使っているか(source: searxng・env・saved・「」)だけを返す
const 検索源文 = {
  searxng: "SearXNG を使っています(鍵は要りません)。",
  env: "環境変数 OLLAMA_API_KEY の鍵を使っています。",
  saved: "しまった鍵を使っています。",
  "": "まだ使えません。鍵を入れると、ウェブ検索を使えます。",
};

async function 検索欄表示(j) {
  if (!j) {
    try { j = await API("search-key"); } catch { return; }
  }
  $("検索欄").hidden = false;
  $("検索様子").textContent = 検索源文[j.source] ?? "";
  $("検索鍵消す").hidden = !j.set;
}

// 鍵をしまって(「」なら消して)、⚙ と「はじめる準備」を出し直す
async function 検索鍵送る(key) {
  const j = await API("search-key", "PUT", { key });
  検索欄表示(j);
  // 入力欄の横の「🌐 ウェブ」も、使えるかに合わせる(読み込み直さなくてよいように)
  ウェブ可 = !!j.source;
  ウェブボタン.disabled = !ウェブ可;
  if (ウェブ可) ウェブボタン.title = "押してあると、ウェブで調べてから答えます";
  else ウェブ切替(false);
  if (typeof 準備表示 === "function") 準備表示();
  return j;
}

$("検索鍵保存").addEventListener("click", async () => {
  const key = $("検索鍵").value.trim();
  if (!key) return;
  try {
    await 検索鍵送る(key);
    $("検索鍵").value = "";
  } catch (e) {
    $("検索様子").textContent = `しまえませんでした: ${e.message}`;
  }
});
$("検索鍵消す").addEventListener("click", () => 検索鍵送る("").catch((e) => { $("検索様子").textContent = `消せませんでした: ${e.message}`; }));

検索欄表示();
