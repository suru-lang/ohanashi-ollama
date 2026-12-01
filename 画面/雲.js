// ☁ クラウドの API(⚙ の「☁ クラウドの API」)。管理する人が OpenAI 互換の API の提供元(URL と鍵)を足すと、
// そのモデルが「☁提供元/モデル」の名前でモデルの一覧に並びます。☁ のモデルを選んだ会話は、この機械の外(提供元)へ送られます。

let 雲群 = [];      // [{id, name, url, token, models, prices: {input, output}, budget, budget_week, budget_5h, usage: {input, output, usd, usd_week, usd_5h}}]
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

// ドル(小さい額は桁を増やす)
function ドル(x) { return "$" + (x >= 1 ? x.toFixed(2) : x >= 0.01 ? x.toFixed(3) : x >= 0.0001 || x === 0 ? x.toFixed(4) : x.toPrecision(2)); }

// 上限の枠: 額の名前・上限の名前・言い方
const 雲枠群 = [["usd_5h", "budget_5h", "過去 5 時間"], ["usd_week", "budget_week", "過去 7 日"], ["usd", "budget", "今月"]];

// 今月の使った額と上限の文(値段を決めていなければ、トークンの数だけ)。週・5 時間の上限を決めていれば、その額も
function 雲使用文(k) {
  const u = k.usage || { input: 0, output: 0, usd: 0 };
  const 値段 = k.prices && (k.prices.input > 0 || k.prices.output > 0);
  if (!値段) return `今月 ${u.input + u.output} トークン(値段は未設定)`;
  const 枠 = 雲枠群.filter(([, 上], i) => i === 2 || k[上] > 0).map(([額, 上, 名]) => `${名} ${ドル(u[額] || 0)}` + (k[上] > 0 ? ` / 上限 ${ドル(k[上])}` : ""));
  return 枠.reverse().join("・");
}

// 上限に近い・届いた枠の知らせ(なければ "")
function 雲上限注意(k) {
  const u = k.usage || {};
  for (const [額, 上, 名] of 雲枠群) {
    if (k[上] > 0 && (u[額] || 0) >= k[上]) return ` · ${名}の上限に届きました`;
  }
  for (const [額, 上, 名] of 雲枠群) {
    if (k[上] > 0 && (u[額] || 0) >= k[上] * 0.8) return ` · ${名}の上限の 8 割を超えました`;
  }
  return "";
}

// 答えの下の印に、この答えの ☁ の費用と今月の額を足す(値段を決めていなければ何もしない)
async function 雲費用を書く(印, 名, 送, 受) {
  let 群;
  try { 群 = await 雲要求("providers"); } catch { return; }
  const k = 群.find((x) => x.name === 名.slice(1).split("/")[0]);
  if (!k || !k.prices || (k.prices.input <= 0 && k.prices.output <= 0)) return;
  const 額 = (送 * k.prices.input + 受 * k.prices.output) / 1e6;
  印.textContent += `${印.textContent ? " · " : ""}☁ 約 ${ドル(額)}(${雲使用文(k)})`;
  印.textContent += 雲上限注意(k);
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
  節約表示();
}

// 節約(見積もり): 作業役・確認役・安いモデルへの切り替えが受け持ったトークンを、会話の ☁ モデルで払った場合との差
const 節約役名 = { worker: "作業役", reviewer: "確認役", fallback: "安いモデルへの切り替え" };

async function 節約表示() {
  let j;
  try { j = await 雲要求("savings"); } catch { $("節約欄").hidden = true; return; }
  const 月 = j.month || {};
  const 日群 = j.days || [];
  $("節約欄").hidden = !(月.would > 0 || 日群.length);
  if ($("節約欄").hidden) return;
  const 要約 = $("節約要約");
  要約.replaceChildren(
    "今月の節約(見積もり) ",
    Object.assign(document.createElement("span"), { className: "節約額", textContent: ドル(月.saved || 0) }),
    `(受け持たせた分は ☁ なら ${ドル(月.would || 0)} → 実際 ${ドル(月.actual || 0)}${月.would > 0 ? `・${Math.round(100 * (月.saved || 0) / 月.would)}% 減` : ""})`);
  $("節約内訳").textContent = (j.roles || [])
    .map((r) => `${節約役名[r.key] || r.key} ${ドル(r.saved)}(${r.tokens.toLocaleString()} トークン)`).join("・");
  節約図を描く(日群);
}

function 節約図を描く(日群) {
  const 図 = $("節約図");
  const ns = "http://www.w3.org/2000/svg";
  const 表 = new Map(日群.map((d) => [d.key, d]));
  const 日 = [];
  for (let i = 29; i >= 0; i--) {
    const t = new Date(Date.now() - i * 86400000);
    const 鍵 = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    日.push(表.get(鍵) || { key: 鍵, saved: 0, actual: 0, would: 0 });
  }
  const 最大 = Math.max(...日.map((d) => Math.max(0, d.saved) + d.actual), 1e-9);
  const 幅 = 300 / 日.length, 高 = 76;
  図.replaceChildren();
  const 線 = document.createElementNS(ns, "line");
  Object.entries({ x1: 0, x2: 300, y1: 高 + 0.5, y2: 高 + 0.5, class: "軸" }).forEach(([k, v]) => 線.setAttribute(k, v));
  図.append(線);
  日.forEach((d, i) => {
    const 節 = Math.max(0, d.saved) / 最大 * 高, 実 = d.actual / 最大 * 高;
    const 組 = document.createElementNS(ns, "g");
    const 題 = document.createElementNS(ns, "title");
    題.textContent = `${d.key}: 節約 ${ドル(Math.max(0, d.saved))}・実際 ${ドル(d.actual)}`;
    組.append(題);
    for (const [y, h, c] of [[高 - 実, 実, "実"], [高 - 実 - 節, 節, "節"]]) {
      if (h <= 0) continue;
      const 棒 = document.createElementNS(ns, "rect");
      Object.entries({ x: i * 幅 + 1, y, width: 幅 - 2, height: h, class: c }).forEach(([k, v]) => 棒.setAttribute(k, v));
      組.append(棒);
    }
    // 空の日にも説明が出るよう、透明の棒を敷く
    const 敷 = document.createElementNS(ns, "rect");
    Object.entries({ x: i * 幅, y: 0, width: 幅, height: 高, fill: "transparent" }).forEach(([k, v]) => 敷.setAttribute(k, v));
    組.prepend(敷);
    図.append(組);
  });
}

function 雲一覧表示() {
  const 一覧 = $("雲一覧");
  一覧.replaceChildren();
  for (const k of 雲群) {
    const li = document.createElement("li");
    const 名 = Object.assign(document.createElement("span"), { className: "雲名", textContent: `☁ ${k.name}` });
    const 情報 = Object.assign(document.createElement("span"), {
      className: "淡 小字",
      textContent: `${k.url}${k.token ? "・🔑" : ""}・${k.models.length ? `モデル ${k.models.length} 個を出す` : "モデルはすべて出す"}・${雲使用文(k)}`,
    });
    li.append(名, 情報);
    if (雲管理) {
      const 値段 = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "値段・上限" });
      値段.addEventListener("click", () => 雲値段欄(li, k));
      li.append(値段);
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

// 値段(100万トークンあたりのドル)と、月・過去 7 日・過去 5 時間の上限(ドル。0 なら決めない)を直す欄
function 雲値段欄(li, k) {
  if (li.querySelector(".雲値段")) return;
  const 行 = Object.assign(document.createElement("div"), { className: "行 雲値段" });
  const 欄 = (名, 値, 札) => Object.assign(document.createElement("input"), { type: "number", min: "0", step: "any", value: String(値 || 0), title: 札, "aria-label": 札, placeholder: 名 });
  const 入 = 欄("入力", k.prices && k.prices.input, "送るトークン 100万あたりのドル");
  const 出 = 欄("出力", k.prices && k.prices.output, "受けるトークン 100万あたりのドル");
  const 上 = 欄("月の上限", k.budget, "月の上限のドル(0 なら決めない)");
  const 週 = 欄("7 日の上限", k.budget_week, "過去 7 日の上限のドル(0 なら決めない)");
  const 時 = 欄("5 時間の上限", k.budget_5h, "過去 5 時間の上限のドル(0 なら決めない)");
  const 保存 = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "保存" });
  保存.addEventListener("click", async () => {
    const 本文 = { prices: { input: Number(入.value) || 0, output: Number(出.value) || 0 }, budget: Number(上.value) || 0,
      budget_week: Number(週.value) || 0, budget_5h: Number(時.value) || 0 };
    try { 雲群 = await 雲要求(`providers/${k.id}`, "PUT", 本文); } catch (e) { 雲様子(e.message); return; }
    雲一覧表示();
  });
  const 札 = (文) => Object.assign(document.createElement("span"), { className: "淡 小字", textContent: 文 });
  行.append(札("入力 $/100万"), 入, 札("出力 $/100万"), 出, 札("月の上限 $"), 上, 札("7 日の上限 $"), 週, 札("5 時間の上限 $"), 時, 保存);
  li.append(行);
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
    prices: { input: Number($("雲入単価").value) || 0, output: Number($("雲出単価").value) || 0 },
    budget: Number($("雲上限").value) || 0,
  };
  if (!本文.name || !本文.url) { 雲様子("名前と URL を書いてください"); return; }
  try { 雲群 = await 雲要求("providers", "POST", 本文); } catch (e) { 雲様子(`足せませんでした(${e.message})`); return; }
  for (const id of ["雲名", "雲宛先", "雲鍵", "雲型", "雲入単価", "雲出単価", "雲上限"]) $(id).value = "";
  雲一覧表示();
  const 新 = 雲群.at(-1);
  if (新) await 雲試す(新);
  モデル読込();
}

$("雲欄").addEventListener("toggle", 雲欄表示);
$("雲足す").addEventListener("click", 雲足す);
