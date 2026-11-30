// 画面/声.js(読み上げる文の作り方と分け方)の試験。node 道具/声試験.js で動かします。
const fs = require("fs");
const path = require("path");
const window = {};
for (const f of ["書式.js", "通知.js", "声.js"]) new Function("window", fs.readFileSync(path.join(__dirname, "..", "画面", f), "utf8"))(window);

let 数 = 0, 不合格 = 0;
function 比べる(名, 実際, 期待) {
  数++;
  if (JSON.stringify(実際) !== JSON.stringify(期待)) { 不合格++; console.log(`✗ ${名}: 期待 ${JSON.stringify(期待)}・実際 ${JSON.stringify(実際)}`); }
}

// 読み上げる文: コードの塊は飛ばし、Markdown の記号・途中経過・出典を除く
const 印 = window.道具印;
for (const [入, 期待] of [
  ["## 見出し\n\n**太字** と `x` です。", "見出し 太字 と x です。"],
  ["前です。\n```js\nlet x = 1;\n```\n後です。", "前です。 後です。"],
  [`動かします\n~~~~console\n$ ls\n~~~~\n${印}run\n終わりました。`, "終わりました。"],
  ["答えです。\n\n**出典**\n\n1. [題](https://example.com)", "答えです。"],
  ["[リンク](https://example.com) を見てください。", "リンク を見てください。"],
  ["```\nだけ\n```", ""],
  ["<b>太字</b>の文。1 < 2 です。", "太字の文。1 < 2 です。"],
  ["", ""],
]) 比べる(`読み上げ文にする ${JSON.stringify(入)}`, window.読み上げ文にする(入), 期待);

// 分け方: 文の切れ目でまとめ、上限を超えない
比べる("短い", window.読み上げ分ける("はい。わかりました!", 200), ["はい。わかりました!"]);
比べる("上限で分ける", window.読み上げ分ける("一つ目です。二つ目です。三つ目です。", 12), ["一つ目です。二つ目です。", "三つ目です。"]);
比べる("英語", window.読み上げ分ける("Hello there. How are you? Fine.", 20), ["Hello there.", "How are you? Fine."]);
比べる("小数は切らない", window.読み上げ分ける("円周率は 3.14 です。", 200), ["円周率は 3.14 です。"]);
比べる("切れ目のない長い文", window.読み上げ分ける("あ".repeat(25), 10), ["あ".repeat(10), "あ".repeat(10), "あ".repeat(5)]);
比べる("空", window.読み上げ分ける("", 10), []);
for (const 文 of ["吾輩は猫である。名前はまだ無い。どこで生れたかとんと見当がつかぬ。", "a. b! c? d"]) {
  for (const 上限 of [5, 8, 200]) {
    const 群 = window.読み上げ分ける(文, 上限);
    比べる(`字を失わない ${上限}`, 群.join("").replace(/\s/g, ""), 文.replace(/\s/g, ""));
    比べる(`上限を超えない ${上限}`, 群.every((x) => [...x].length <= 上限), true);
  }
}

console.log(`合格 ${数 - 不合格}・不合格 ${不合格}`);
process.exit(不合格 ? 1 : 0);
