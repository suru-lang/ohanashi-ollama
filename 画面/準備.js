// はじめる準備: Ollama・モデル・砂場・ウェブ検索のうち、足りないものと、その用意のしかたを会話の上に出す。
// api/info と api/models を見るだけで、何も変えない(取ってくる・動かすボタンは、それぞれの段で足す)。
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
    案内: () => [
      "モデルがありません。ターミナルで ",
      コード("ollama pull qwen2.5-coder:7b"),
      " のように入れてから、読み込み直してください(コーディングに向くモデルです。4.7GB ほど)。",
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
  let i, m;
  try { i = await API("info"); } catch { return; }
  try { m = (await API("models")).models || []; } catch { m = []; }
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
    else 本文.append(...p.案内(i, m));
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
