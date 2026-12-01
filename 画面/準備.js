// はじめる準備: Ollama・モデル・砂場・ウェブ検索のうち、足りないものと、その用意のしかたを会話の上に出す。
// api/info・api/models・api/setup(GPU のメモリとおすすめのモデル)を見る。
// モデルがなければ、管理する人には、おすすめのモデルを取ってくるボタンを出す(api/models/pull。進み具合を出す)。
// 「あとで」を押すと、そのとき足りなかったものの組をしまい、組が変わるまで出さない。
const 準備項目 = [
  {
    名: "ollama",
    題: "Ollama",
    済: (i) => !!i.version,
    済文: (i) => `Ollama ${i.version} とつながっています`,
    案内: () => [
      "Ollama につながりません。",
      リンク("https://ollama.com/download", "Ollama を入れて"),
      "起動してから、読み込み直してください。",
    ],
  },
  {
    名: "model",
    題: "モデル",
    済: (i, m) => m.length > 0,
    済文: (i, m) => `モデルが ${m.length} 個あります`,
    案内: (i, m, 準) => 準.recommended ? モデル取り案内(準) : [
      "モデルがありません。ターミナルで ",
      コード("ollama pull qwen3:8b"),
      " のように入れてから、読み込み直してください。",
    ],
  },
  {
    名: "sandbox",
    題: "砂場",
    済: (i) => !!i.sandbox,
    済文: () => "砂場(コンテナ)を使えます",
    案内: () => [
      "砂場を使えません。",
      リンク("https://podman.io/", "Podman"),
      " か Docker を入れて動かしておくと、モデルがコンテナの中でコードを動かし、Word・PDF などを作れます。",
    ],
  },
  {
    名: "web",
    題: "ウェブ検索",
    済: (i) => !!i.web,
    済文: () => "ウェブで調べられます",
    案内: () => [
      "ウェブ検索を使えません。Podman か Docker を動かして起動し直すと SearXNG を自動で使います。または ",
      リンク("https://ollama.com/settings/keys", "Ollama の API キー"),
      " を入れます:",
      検索鍵入れ(),
    ],
  },
];

// 「はじめる準備」の中で、Ollama の API キーをしまう欄(管理する人でなければ、しまえないと出す)
function 検索鍵入れ() {
  const 枠 = Object.assign(document.createElement("span"), { className: "検索鍵入れ" });
  const 欄 = Object.assign(document.createElement("input"), { type: "password", placeholder: "API キー", autocomplete: "off" });
  欄.setAttribute("aria-label", "Ollama のウェブ検索の API キー");
  const 押 = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: "しまう" });
  押.addEventListener("click", async () => {
    const key = 欄.value.trim();
    if (!key) return;
    try { await 検索鍵送る(key); } catch (e) { 押.textContent = `しまえませんでした(${e.message})`; }
  });
  枠.append(欄, 押);
  return 枠;
}

// おすすめのモデルと、取ってくるボタン(管理する人だけ)
function モデル取り案内(準) {
  const o = 準.recommended;
  const g = 準.gpu || {};
  const 理由 = g.memory > 0 ? `${g.source === "Apple" ? "使えるメモリ" : "GPU のメモリ"} ${g.memory}GB に合う` : "GPU が見つからないので、小さめの";
  const 部 = [`モデルがありません。${理由}おすすめは `, コード(o.name), `(${o.size}GB)です。`];
  if (!準.admin) return [...部, "管理する人に入れてもらってください。"];
  const ボタン = Object.assign(document.createElement("button"), { type: "button", className: "小", textContent: `⬇ ${o.name} を取ってくる` });
  const 様子 = Object.assign(document.createElement("span"), { className: "淡 小字 取込様子" });
  ボタン.addEventListener("click", () => モデル取込(o.name, ボタン, 様子));
  return [...部, " ", ボタン, " ", 様子];
}

// api/models/pull の流れを読み、層ごとの済み ÷ 全体を出す。終わったらモデルを読み直す
async function モデル取込(名, ボタン, 様子) {
  ボタン.disabled = true;
  様子.textContent = "始めています…";
  let 誤り = "";
  try {
    const r = await fetch("api/models/pull", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: 名 }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `${r.status}`);
    const 読み手 = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let 残り = "";
    for (;;) {
      const { value, done } = await 読み手.read();
      if (done) break;
      残り += value;
      const 行群 = 残り.split("\n");
      残り = 行群.pop();
      for (const 行 of 行群) {
        if (!行.trim()) continue;
        const j = JSON.parse(行);
        if (j.error) 誤り = j.error;
        else if (j.status) 様子.textContent = 取込文(j);
      }
    }
  } catch (e) {
    誤り = e.message;
  }
  if (誤り) {
    様子.textContent = `取ってこられませんでした: ${誤り}`;
    ボタン.disabled = false;
    return;
  }
  様子.textContent = "取ってきました";
  if (typeof モデル読込 === "function") await モデル読込();
  準備表示();
}

function 取込文(j) {
  if (j.status === "success") return "仕上げています…";
  if (j.total > 0) return `取っています ${Math.floor((j.completed / j.total) * 100)}%(${(j.completed / 1e9).toFixed(1)} / ${(j.total / 1e9).toFixed(1)}GB)`;
  return j.status.startsWith("verifying") ? "確かめています…" : "準備しています…";
}

function リンク(href, 文) {
  return Object.assign(document.createElement("a"), { href, textContent: 文, target: "_blank", rel: "noopener" });
}
function コード(文) {
  return Object.assign(document.createElement("code"), { textContent: 文 });
}

function 準備閉じ読む() {
  try { return localStorage.getItem("準備閉じ") || ""; } catch { return ""; }
}
function 準備閉じ書く(値) {
  try { localStorage.setItem("準備閉じ", 値); } catch { /* しまえなくても、今は閉じる */ }
}

async function 準備表示() {
  let i, m, 準 = {};
  try { i = await API("info"); } catch { return; }
  try { m = (await API("models")).models || []; } catch { m = []; }
  if (!m.length) {
    try { 準 = await API("setup"); } catch { /* 出せなくても、入れ方の文は出す */ }
    try { 準.admin = !!(await API("auth")).user?.admin; } catch { 準.admin = false; }
  }
  const 足りない = 準備項目.filter((p) => !p.済(i, m));
  const 組 = 足りない.map((p) => p.名).join(",");
  const 欄 = $("準備");
  if (!足りない.length || 準備閉じ読む() === 組) { 欄.hidden = true; return; }
  const 一覧 = $("準備一覧");
  一覧.replaceChildren(...準備項目.map((p) => {
    const li = document.createElement("li");
    const 済 = p.済(i, m);
    li.dataset.名 = p.名;
    li.append(Object.assign(document.createElement("span"), { className: "印", textContent: 済 ? "✓" : "○" }));
    const 本文 = document.createElement("span");
    if (済) { 本文.className = "済"; 本文.textContent = p.済文(i, m); }
    else 本文.append(...p.案内(i, m, 準));
    li.append(本文);
    return li;
  }));
  欄.dataset.組 = 組;
  欄.hidden = false;
}

$("準備閉じる").addEventListener("click", () => {
  準備閉じ書く($("準備").dataset.組 || "");
  $("準備").hidden = true;
});

準備表示();
