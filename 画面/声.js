// 声: 🎤 で声を文字にし(Web Speech API の SpeechRecognition)、🔊 で答えを読み上げます(speechSynthesis)。
// どちらもブラウザの機能で、サーバーは変えません。ないブラウザでは、ボタンを出しません。
// 書式.js の 途中を分ける と、通知.js の 平文にする を使うので、その後に読みます(動き.js より前)。
// Chrome の声の聞き取りは、音を Google のサーバーに送って文字にします(README の「声で話す・読み上げる」)。
(() => {
  const 一度の上限 = 200; // 一度に読ませる字の数(長い文を一度に渡すと、途中で止まるブラウザがある)

  // 読み上げる文: 途中経過・出典・コードの塊を除き、Markdown の記号を外す
  function 読み上げ文にする(内容) {
    let 文 = (内容 || "").replace(/\r\n?/g, "\n");
    const 出典 = 文.lastIndexOf("\n\n**出典**\n\n");
    if (出典 >= 0) 文 = 文.slice(0, 出典);
    if (typeof window.途中を分ける === "function") 文 = window.途中を分ける(文).答え;
    return window.平文にする(文.replace(/<\/?[a-z][^>]*>/gi, ""), "");
  }

  // 文の切れ目(。!? と、英語の . ! ? の後の空白)で分け、上限を超えないようにまとめる
  function 読み上げ分ける(文, 上限 = 一度の上限) {
    const 文群 = (文.match(/[^。！？!?]+(?:[。！？]+|[!?.]+(?=\s|$)|$)|[。！？!?]+/g) || [])
      .flatMap((x) => x.split(/(?<=[.!?])\s+/))
      .map((x) => x.trim()).filter(Boolean);
    const 出 = [];
    let 今 = "";
    for (let x of 文群) {
      while ([...x].length > 上限) {
        if (今) { 出.push(今); 今 = ""; }
        const 字 = [...x];
        出.push(字.slice(0, 上限).join(""));
        x = 字.slice(上限).join("");
      }
      const 足す = !今 ? x : /[。！？]$/.test(今) ? 今 + x : 今 + " " + x;
      if ([...足す].length > 上限) { 出.push(今); 今 = x; } else 今 = 足す;
    }
    if (今) 出.push(今);
    return 出;
  }

  window.読み上げ文にする = 読み上げ文にする;
  window.読み上げ分ける = 読み上げ分ける;
  if (typeof document === "undefined") return; // 試験(node)では、ここまで

  const 取 = (id) => document.getElementById(id);
  const 言語 = () => document.documentElement.lang || navigator.language || "ja-JP";
  const 保存値 = (名) => { try { return localStorage.getItem(名) || ""; } catch { return ""; } };
  const 保存 = (名, 値) => { try { localStorage.setItem(名, 値); } catch { /* 覚えられなくてもよい */ } };

  // --- 🔊 読み上げ ---
  const 合成 = "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function" ? window.speechSynthesis : null;
  let 読んでいる = null; // 読んでいる文(会話を読み直して発言の要素が作り直されても、文で見分ける)

  function 読むボタン表示() {
    for (const b of document.querySelectorAll(".道具 .読む")) {
      const 自分 = 読んでいる !== null && 読み上げ文にする(b.closest(".発言")?.dataset.内容 || "") === 読んでいる;
      b.textContent = 自分 ? "⏹ 止める" : "🔊 読む";
      b.setAttribute("aria-pressed", 自分 ? "true" : "false");
    }
  }

  function 読み止める() {
    if (!合成) return;
    読んでいる = null;
    合成.cancel();
    読むボタン表示();
  }

  function 読み上げる(内容) {
    if (!合成) return;
    合成.cancel();
    const 文 = 読み上げ文にする(内容);
    const 群 = 読み上げ分ける(文);
    if (!群.length) { 読んでいる = null; 読むボタン表示(); return; }
    読んでいる = 文;
    群.forEach((x, i) => {
      const u = new SpeechSynthesisUtterance(x);
      u.lang = 言語();
      if (i === 群.length - 1) u.onend = u.onerror = () => { if (読んでいる === 文) { 読んでいる = null; 読むボタン表示(); } };
      合成.speak(u);
    });
    読むボタン表示();
  }

  // 答えの下の「🔊 読む」。読み上げを使えないブラウザでは null
  window.読むボタン = (el) => {
    if (!合成) return null;
    const b = Object.assign(document.createElement("button"), { type: "button", className: "読む", textContent: "🔊 読む" });
    b.setAttribute("aria-pressed", 読んでいる !== null && 読んでいる === 読み上げ文にする(el.dataset.内容 || "") ? "true" : "false");
    if (b.getAttribute("aria-pressed") === "true") b.textContent = "⏹ 止める";
    b.title = "この答えを読み上げます(コードは飛ばします)";
    b.addEventListener("click", () => (b.getAttribute("aria-pressed") === "true" ? 読み止める() : 読み上げる(el.dataset.内容 || "")));
    return b;
  };

  // 答えが終わったとき(止めたときは呼ばない)。⚙ で入れていれば読み上げる
  window.終わりを読む = (答え) => { if (合成 && 保存値("読み上げ") === "1") 読み上げる(答え); };
  window.読み止める = 読み止める;

  const 読む欄 = 取("読み上げ欄");
  if (読む欄) {
    読む欄.hidden = !合成;
    取("読み上げ").checked = 保存値("読み上げ") === "1";
    取("読み上げ").addEventListener("change", () => {
      保存("読み上げ", 取("読み上げ").checked ? "1" : "");
      if (!取("読み上げ").checked) 読み止める();
    });
  }

  // --- 🎤 声を文字にする ---
  const 聞き手型 = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ボタン = 取("声");
  const 入力 = 取("文");
  if (!ボタン || !入力) return;
  if (!聞き手型) { ボタン.hidden = true; return; }
  ボタン.hidden = false;
  if (!window.isSecureContext) {
    ボタン.disabled = true;
    ボタン.title = "声の入力は、localhost か https で開いたときだけ使えます(README の「ほかの機械から https で開く」)";
    return;
  }

  let 聞き手 = null;
  let 前 = "";     // 聞き始めたときに書いてあった文
  let 決まり = ""; // 文字にし終えた分

  function 書く(途中) {
    入力.value = 前 + 決まり + 途中;
    入力.dispatchEvent(new Event("input", { bubbles: true })); // 高さを合わせる
  }

  function 戻す() {
    聞き手 = null;
    ボタン.setAttribute("aria-pressed", "false");
    ボタン.classList.remove("聞いている");
  }

  function 聞き止める() { if (聞き手) 聞き手.stop(); }

  function 聞く() {
    if (聞き手) { 聞き止める(); return; }
    読み止める(); // 読み上げを、マイクが拾わないように
    const r = new 聞き手型();
    r.lang = 言語();
    r.continuous = true;
    r.interimResults = true;
    前 = 入力.value && !/\s$/.test(入力.value) ? 入力.value + " " : 入力.value;
    決まり = "";
    r.onresult = (e) => {
      let 途中 = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) 決まり += t; else 途中 += t;
      }
      書く(途中);
    };
    r.onerror = (e) => {
      const 訳 = { "not-allowed": "マイクを使うのを許されませんでした", "service-not-allowed": "このブラウザでは声の入力を使えません", "no-speech": "声が聞こえませんでした", "audio-capture": "マイクが見つかりません", network: "声を文字にするサービスにつながりませんでした" };
      ボタン.title = 訳[e.error] || `声の入力が止まりました(${e.error})`;
    };
    r.onend = () => {
      戻す();
      書く("");
      入力.focus();
    };
    聞き手 = r;
    ボタン.setAttribute("aria-pressed", "true");
    ボタン.classList.add("聞いている");
    ボタン.title = "聞いています。もう一度押すと止めます";
    try { r.start(); } catch { r.onend(); }
  }

  ボタン.addEventListener("click", 聞く);
  // 送るときは、聞くのをやめる(送った後に入力欄を書き戻さない)
  取("入力欄")?.addEventListener("submit", () => {
    if (!聞き手) return;
    const r = 聞き手;
    r.onresult = null;
    r.onend = 戻す;
    r.abort();
    戻す();
  }, true);
})();
