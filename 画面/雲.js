// ☁ クラウドの API(⚙ の「☁ クラウドの API」)。管理する人が OpenAI 互換の API の提供元(URL と鍵)を足すと、
// そのモデルが「☁提供元/モデル」の名前でモデルの一覧に並びます。☁ のモデルを選んだ会話は、この機械の外(提供元)へ送られます。

let 雲群 = [];      // [{id, name, url, token, models}]
let 雲管理 = false; // 管理する人か(足す・直す・消す・試すができる)

function 雲様子(文) { $("雲様子").textContent = 文; }

function 雲モデルか(名) { return typeof 名 === "string" && 名.startsWith("☁"); }

// 入力欄の下の知らせ: ☁ のモデルなら、会話が外へ送られることを出す
function 雲知らせ表示(名) {
  const el = $("雲知らせ");
  if (!el) return;
  const 雲 = 雲モデルか(名);
  el.hidden = !雲;
  if (雲) el.textContent = `☁ このモデルは「${名.slice(1).split("/")[0]}」の API で動きます。会話の中身(添えたものも)は、この機械の外へ送られます。`;
}

async function 雲要求(道, 方法 = "GET", 本文) {
  const r = await fetch("api/" + 道, {
    method: 方法,
    headers: 本文 === undefined ? {} : { "Content-Type": "application/json" },
    body: 本文 === undefined ? undefined : JSON.stringify(本文),
  });
  const j = await r.json().catch(() => ({ error: `${r.status} ${r.statusText}` }));
  if (!r.ok) throw new Error(j.error || `${r.status}`);
  return j;
}

async function 雲欄表示() {
  if (!$("雲欄").open) return;
  try {
    雲管理 = !!((await 雲要求("auth")).user || {}).admin;
    雲群 = await 雲要求("providers");
  } catch (e) { 雲様子(`読めませんでした(${e.message})`); return; }
  $("雲追加").hidden = !雲管理;
  雲一覧表示();
}

function 雲一覧表示() {
  const 一覧 = $("雲一覧");
  一覧.replaceChildren();
  for (const k of 雲群) {
    const li = document.createElement("li");
    const 名 = Object.assign(document.createElement("span"), { className: "雲名", textContent: `☁ ${k.name}` });
    const 情報 = Object.assign(document.createElement("span"), {
      className: "淡 小字",
      textContent: `${k.url}${k.token ? "・🔑" : ""}・${k.models.length ? `モデル ${k.models.length} 個を出す` : "モデルはすべて出す"}`,
    });
    li.append(名, 情報);
    if (雲管理) {
      const 試す = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "試す" });
      試す.addEventListener("click", () => 雲試す(k));
      const 消す = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "消す" });
      消す.addEventListener("click", () => 雲消す(k));
      li.append(試す, 消す);
    }
    一覧.append(li);
  }
  雲様子(雲群.length
    ? "☁ のモデルは、ふだんのモデルと同じく、上のモデルの一覧から選べます。"
    : (雲管理 ? "まだ提供元がありません。OpenAI 互換の API の URL(例: https://api.openai.com/v1)と鍵を足してください。" : "まだ提供元がありません(足せるのは管理する人だけです)。"));
}

async function 雲試す(k) {
  雲様子(`${k.name} につないでいます…`);
  try {
    const j = await 雲要求(`providers/${k.id}/test`, "POST");
    雲様子(j.models.length ? `${k.name}: モデル ${j.models.length} 個(${j.models.slice(0, 5).join("、")}${j.models.length > 5 ? " …" : ""})` : `${k.name}: つながりましたが、モデルがありません`);
  } catch (e) { 雲様子(e.message); }
}

async function 雲消す(k) {
  if (!confirm(`提供元「${k.name}」を消しますか?(そのモデルを選んだ会話は、モデルを変えるまで答えられません)`)) return;
  try { 雲群 = await 雲要求(`providers/${k.id}`, "DELETE"); } catch (e) { 雲様子(e.message); return; }
  雲一覧表示();
  モデル読込();
}

async function 雲足す() {
  const 本文 = {
    name: $("雲名").value.trim(),
    url: $("雲宛先").value.trim(),
    token: $("雲鍵").value.trim(),
    models: $("雲型").value.split(/[,、\s]+/).map((x) => x.trim()).filter(Boolean),
  };
  if (!本文.name || !本文.url) { 雲様子("名前と URL を書いてください"); return; }
  try { 雲群 = await 雲要求("providers", "POST", 本文); } catch (e) { 雲様子(`足せませんでした(${e.message})`); return; }
  $("雲名").value = ""; $("雲宛先").value = ""; $("雲鍵").value = ""; $("雲型").value = "";
  雲一覧表示();
  const 新 = 雲群.at(-1);
  if (新) await 雲試す(新);
  モデル読込();
}

$("雲欄").addEventListener("toggle", 雲欄表示);
$("雲足す").addEventListener("click", 雲足す);
