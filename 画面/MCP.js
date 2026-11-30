// 🔌 MCP サーバー(⚙ の「🔌 MCP サーバー」)。管理する人がサーバーを足し、どの人も会話ごとに使うサーバーを選びます。
// 会話で使うサーバーの道具は、道具を使えるモデルに「mcp番号_名前」で渡します。「読むだけ」のサーバーは、読むだけの印(readOnlyHint)が付いた道具だけです。

let MCP群 = [];          // [{id, name, url, token, write}]
let 会話MCP = new Set(); // 開いている会話で使うサーバーの番号
let MCP管理 = false;     // 管理する人か(足す・直す・消す・試すができる)

function MCP様子(文) { $("MCP様子").textContent = 文; }

async function MCP要求(道, 方法 = "GET", 本文) {
  const r = await fetch("api/" + 道, {
    method: 方法,
    headers: 本文 === undefined ? {} : { "Content-Type": "application/json" },
    body: 本文 === undefined ? undefined : JSON.stringify(本文),
  });
  const j = await r.json().catch(() => ({ error: `${r.status} ${r.statusText}` }));
  if (!r.ok) throw new Error(j.error || `${r.status}`);
  return j;
}

async function MCP欄表示() {
  if (!$("MCP欄").open) return;
  try {
    MCP管理 = !!((await MCP要求("auth")).user || {}).admin;
    MCP群 = await MCP要求("mcp");
    会話MCP = new Set(今 ? (await MCP要求(`conversations/${今.id}/mcp`)).map((k) => k.id) : []);
  } catch (e) { MCP様子(`読めませんでした(${e.message})`); return; }
  $("MCP追加").hidden = !MCP管理;
  MCP一覧表示();
}

function MCP一覧表示() {
  const 一覧 = $("MCP一覧");
  一覧.replaceChildren();
  for (const k of MCP群) {
    const li = document.createElement("li");
    const 使う = Object.assign(document.createElement("input"), { type: "checkbox", checked: 会話MCP.has(k.id), disabled: !今 });
    使う.setAttribute("aria-label", `この会話で「${k.name}」を使う`);
    使う.title = 今 ? "この会話で使う" : "会話を始めると選べます";
    使う.addEventListener("change", () => 会話MCP付け直す(k.id, 使う.checked));
    const 名 = Object.assign(document.createElement("span"), { className: "MCP名", textContent: `🔌 ${k.name}` });
    const 情報 = Object.assign(document.createElement("span"), { className: "淡 小字", textContent: `${k.url}・${k.write ? "変えられる" : "読むだけ"}${k.token ? "・🔑" : ""}` });
    li.append(使う, 名, 情報);
    if (MCP管理) {
      const 書 = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: k.write ? "読むだけにする" : "変えられるにする" });
      書.title = "変えられるにすると、サーバーの読むだけでない道具(書く・消すなど)もモデルに渡し、確かめずに使わせます";
      書.addEventListener("click", () => MCP直す(k.id, { write: !k.write }));
      const 試す = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "試す" });
      試す.addEventListener("click", () => MCP試す(k));
      const 消す = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "消す" });
      消す.addEventListener("click", () => MCP消す(k));
      li.append(書, 試す, 消す);
    }
    一覧.append(li);
  }
  MCP様子(MCP群.length
    ? (今 ? `この会話で使う: ${会話MCP.size ? MCP群.filter((k) => 会話MCP.has(k.id)).map((k) => k.name).join("、") : "なし"}(道具を使えるモデルだけが使えます)` : "会話を始めると、使うサーバーを選べます。")
    : (MCP管理 ? "まだサーバーがありません。Streamable HTTP の MCP サーバーの URL を足してください。" : "まだサーバーがありません(足せるのは管理する人だけです)。"));
}

async function 会話MCP付け直す(番号, 付ける) {
  if (!今) return;
  const 群 = new Set(会話MCP);
  if (付ける) 群.add(番号); else 群.delete(番号);
  try {
    会話MCP = new Set((await MCP要求(`conversations/${今.id}/mcp`, "PUT", { servers: [...群] })).map((k) => k.id));
  } catch (e) { MCP様子(`選べませんでした(${e.message})`); }
  MCP一覧表示();
}

async function MCP直す(番号, 本文) {
  try { MCP群 = await MCP要求(`mcp/${番号}`, "PUT", 本文); } catch (e) { MCP様子(e.message); return; }
  MCP一覧表示();
}

async function MCP試す(k) {
  MCP様子(`${k.name} につないでいます…`);
  try {
    const j = await MCP要求(`mcp/${k.id}/test`, "POST");
    MCP様子(j.tools.length ? `${k.name}: モデルに渡す道具 ${j.tools.length} 個(${j.tools.map((t) => t.name).join("、")})` : `${k.name}: つながりましたが、渡す道具がありません${k.write ? "" : "(読むだけの印の付いた道具がありません)"}`);
  } catch (e) { MCP様子(`${k.name}: ${e.message}`); }
}

async function MCP消す(k) {
  if (!confirm(`MCP サーバー「${k.name}」を消しますか?`)) return;
  try { MCP群 = await MCP要求(`mcp/${k.id}`, "DELETE"); } catch (e) { MCP様子(e.message); return; }
  MCP欄表示();
}

async function MCP足す() {
  const 本文 = { name: $("MCP名").value.trim(), url: $("MCP宛先").value.trim(), token: $("MCP鍵").value.trim(), write: $("MCP書可").checked };
  if (!本文.name || !本文.url) { MCP様子("名前と URL を書いてください"); return; }
  try { MCP群 = await MCP要求("mcp", "POST", 本文); } catch (e) { MCP様子(`足せませんでした(${e.message})`); return; }
  $("MCP名").value = ""; $("MCP宛先").value = ""; $("MCP鍵").value = ""; $("MCP書可").checked = false;
  const 新 = MCP群.at(-1);
  if (今 && 新) await 会話MCP付け直す(新.id, true);
  else MCP一覧表示();
  if (新) MCP試す(新);
}

$("MCP欄").addEventListener("toggle", MCP欄表示);
$("MCP足す").addEventListener("click", MCP足す);
