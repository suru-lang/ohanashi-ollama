// ログインの画面。GET api/auth で、まだだれもいなければ(setup)はじめのアカウントを作る形に、そうでなければログインの形にする。
// 入れたら、サーバーが Cookie(HttpOnly)でログインの印を渡すので、もとの画面(./)へ戻る。
const $ = (id) => document.getElementById(id);
let 初回 = false;

function 知らせる(文) {
  $("入口知らせ").textContent = 文 || "";
  $("入口知らせ").hidden = !文;
}

async function 送る(道, 本文) {
  const r = await fetch("api/auth/" + 道, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(本文) });
  const j = await r.json().catch(() => ({ error: `${r.status} ${r.statusText}` }));
  if (!r.ok) throw new Error(j.error || `${r.status}`);
  return j;
}

function 初回にする() {
  初回 = true;
  document.title = "はじめのアカウント - おはなし";
  $("入口題").textContent = "はじめのアカウントを作る";
  $("初回案内").hidden = false;
  $("鍵欄").hidden = false;
  $("確認欄").hidden = false;
  $("鍵").required = true;
  $("確認").required = true;
  $("合言葉").autocomplete = "new-password";
  $("入る").textContent = "作ってログイン";
}

$("入口形").addEventListener("submit", async (e) => {
  e.preventDefault();
  知らせる("");
  const 名前 = $("名前").value.trim();
  const 合言葉 = $("合言葉").value;
  if (初回 && 合言葉 !== $("確認").value) { 知らせる("2つの合言葉が違います"); return; }
  $("入る").disabled = true;
  try {
    if (初回) await 送る("setup", { code: $("鍵").value.trim(), name: 名前, password: 合言葉 });
    else await 送る("login", { name: 名前, password: 合言葉 });
    location.replace("./" + location.hash);
  } catch (err) {
    知らせる(err.message);
    $("入る").disabled = false;
  }
});

// 起動したアプリがブラウザを開くときは、「#setup=鍵」を付けてくる。鍵を欄に入れ、URL からは消す
// (「#」の後ろはサーバーに送られない。履歴やブックマークにも残さない)
function 鍵を受け取る() {
  const m = /^#setup=([0-9a-f]+)$/.exec(location.hash);
  if (!m) return "";
  history.replaceState(null, "", location.pathname + location.search);
  return m[1];
}

(async () => {
  const 渡された鍵 = 鍵を受け取る();
  try {
    const a = await (await fetch("api/auth")).json();
    if (a.user) { location.replace("./" + location.hash); return; }
    if (a.setup) 初回にする();
  } catch { /* つながらなくても、ログインの形は出しておく */ }
  if (初回 && 渡された鍵) {
    $("鍵").value = 渡された鍵;
    $("鍵欄").hidden = true;
    $("初回案内").textContent = "まだアカウントがありません。はじめのアカウントは管理する人になり、今までの会話と決まりを引き継ぎます。名前と合言葉を決めてください。";
  }
  (初回 && !渡された鍵 ? $("鍵") : $("名前")).focus();
})();
