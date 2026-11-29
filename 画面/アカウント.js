// アカウントの画面: 自分の合言葉を変える・ログアウトする。管理する人(はじめのアカウント)は、アカウントを足す・消す・合言葉を変える。
const $ = (id) => document.getElementById(id);

async function API(道, 方法 = "GET", 本文) {
  const r = await fetch("api/" + 道, {
    method: 方法,
    headers: 本文 === undefined ? {} : { "Content-Type": "application/json" },
    body: 本文 === undefined ? undefined : JSON.stringify(本文),
  });
  if (r.status === 401 && 道 !== "auth/password") { location.replace("入口.html"); throw new Error("ログインしてください"); }
  const j = await r.json().catch(() => ({ error: `${r.status} ${r.statusText}` }));
  if (!r.ok) throw new Error(j.error || `${r.status}`);
  return j;
}

function 知らせる(文, 種類 = "誤り") {
  const el = $("入口知らせ");
  el.textContent = 文 || "";
  el.className = 種類;
  el.hidden = !文;
}

function 日付(秒) {
  return new Date(秒 * 1000).toLocaleDateString();
}

async function 一覧表示(自分) {
  const 群 = await API("users");
  const 欄 = $("人一覧");
  欄.textContent = "";
  for (const u of 群) {
    const 行 = document.createElement("div");
    行.className = "行 人行";
    const 名 = document.createElement("span");
    名.className = "人名";
    名.textContent = u.name + (u.admin ? "(管理する人)" : "") + (u.id === 自分.id ? "・自分" : "");
    const 日 = document.createElement("span");
    日.className = "淡 小字";
    日.textContent = `${日付(u.created)} から`;
    行.append(名, 日);
    if (u.id !== 自分.id) {
      const 変 = document.createElement("button");
      変.type = "button";
      変.className = "小";
      変.textContent = "合言葉を変える";
      変.addEventListener("click", async () => {
        const 合 = prompt(`${u.name} さんの新しい合言葉(8 文字以上)`);
        if (!合) return;
        try { await API(`users/${u.id}`, "PUT", { password: 合 }); 知らせる(`${u.name} さんの合言葉を変えました。ログインし直してもらってください`, "済"); }
        catch (e) { 知らせる(e.message); }
      });
      行.append(変);
    }
    if (!u.admin) {
      const 消 = document.createElement("button");
      消.type = "button";
      消.className = "小";
      消.textContent = "消す";
      消.addEventListener("click", async () => {
        if (!confirm(`${u.name} さんのアカウントを消しますか?(会話のファイルは残ります)`)) return;
        try { await API(`users/${u.id}`, "DELETE"); await 一覧表示(自分); 知らせる(`${u.name} さんを消しました`, "済"); }
        catch (e) { 知らせる(e.message); }
      });
      行.append(消);
    }
    欄.append(行);
  }
}

(async () => {
  const a = await API("auth");
  if (!a.user) { location.replace("入口.html"); return; }
  const 自分 = a.user;
  $("自分").textContent = `${自分.name} としてログインしています` + (自分.admin ? "(管理する人)。" : "。");
  $("合言葉形").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("新合").value !== $("新合確認").value) { 知らせる("2つの新しい合言葉が違います"); return; }
    try {
      await API("auth/password", "PUT", { current: $("今合").value, password: $("新合").value });
      e.target.reset();
      知らせる("合言葉を変えました", "済");
    } catch (err) { 知らせる(err.message); }
  });
  if (自分.admin) {
    $("管理欄").hidden = false;
    $("人足す形").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const u = await API("users", "POST", { name: $("人名").value.trim(), password: $("人合").value });
        e.target.reset();
        await 一覧表示(自分);
        知らせる(`${u.name} さんのアカウントを作りました`, "済");
      } catch (err) { 知らせる(err.message); }
    });
    await 一覧表示(自分);
  }
})().catch((e) => 知らせる(e.message));

$("ログアウト").addEventListener("click", async () => {
  await fetch("api/auth/logout", { method: "POST" }).catch(() => {});
  location.replace("入口.html");
});
