#!/usr/bin/env python3
"""委任集計: Claude Code から ohanashi に作業を任せて、Claude の使用量がどれだけ減ったかを見積もる(#126)

Claude Code の記録(~/.claude/projects/…/*.jsonl。発言ごとに使ったトークンがある)と、
ohanashi の帳の表 委任記録(任された作業1件ずつ)を読み、セッションを
「delegate_task を呼んだもの」と「呼ばなかったもの」に分けて、人の問い1つあたりの使用量を比べます。

    python3 道具/委任集計.py                          # 過去 7 日。帳は ./ohanashi.db、作業フォルダは ./作業
    python3 道具/委任集計.py --days 14 --db ohanashi.利用者2.db --work 作業/利用者2
    python3 道具/委任集計.py --all                    # 作業フォルダの外のセッションも数える
    python3 道具/委任集計.py --json                   # 数を JSON で出す

使用量は、トークンを API の値段の比で重みを付けて足したもの(入力 1・キャッシュの書き込み 1.25・キャッシュの読み 0.1・出力 5)で、
サブスクの枠の減り方の目安にします(枠の正確な数え方は公開されていません)。見積もりなので、作業の中身が違えば大きくぶれます。
標準のライブラリだけで動きます。帳は読むだけです。
"""

import argparse
import glob
import json
import os
import sqlite3
import sys
import time
from datetime import datetime

道具名 = "mcp__ohanashi__delegate_task"
重み = {"input": 1.0, "cache_write": 1.25, "cache_read": 0.1, "output": 5.0}


def 時刻(s):
    """Claude Code の記録の timestamp(ISO 8601)を UNIX 時刻に。読めなければ None"""
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp()
    except (AttributeError, ValueError):
        return None


def 人の問いである(e):
    """人が打った問いか(道具の結果・メタの行・サブエージェントの行を除く)"""
    if e.get("type") != "user" or e.get("isMeta") or e.get("isSidechain"):
        return False
    c = (e.get("message") or {}).get("content")
    if isinstance(c, str):
        return bool(c.strip()) and not c.lstrip().startswith("<")
    if isinstance(c, list):
        return any(b.get("type") == "text" for b in c if isinstance(b, dict)) and not any(
            b.get("type") == "tool_result" for b in c if isinstance(b, dict))
    return False


def セッション読む(道, 以降):
    """1つのセッションの .jsonl を読み、以降の時刻のものだけ数える。サブエージェントの記録(セッションの名前のフォルダの下)の
    トークンも足す。数えるものがなければ None"""
    s = {"session": os.path.basename(道)[:-6], "cwd": "", "prompts": 0, "delegations": 0, "messages": 0,
         "input": 0, "cache_write": 0, "cache_read": 0, "output": 0, "first": None, "last": None, "models": set()}
    見た = set()
    一つ読む(道, 以降, s, 見た)
    for 子 in glob.glob(os.path.join(道[:-6], "**", "*.jsonl"), recursive=True):
        一つ読む(子, 以降, s, 見た, 子である=True)
    if s["messages"] == 0:
        return None
    s["models"] = sorted(x for x in s["models"] if x)
    s["weighted"] = sum(s[k] * w for k, w in 重み.items())
    return s


def 一つ読む(道, 以降, s, 見た, 子である=False):
    """1つの .jsonl のトークンを s に足す。子(サブエージェント)の記録の問いは、人の問いに数えない"""
    with open(道, encoding="utf-8", errors="replace") as f:
        for 行 in f:
            try:
                e = json.loads(行)
            except ValueError:
                continue
            t = 時刻(e.get("timestamp"))
            if t is None or t < 以降:
                continue
            if not 子である:
                s["cwd"] = s["cwd"] or e.get("cwd") or ""
            s["first"] = t if s["first"] is None else min(s["first"], t)
            s["last"] = t if s["last"] is None else max(s["last"], t)
            if not 子である and 人の問いである(e):
                s["prompts"] += 1
            if e.get("type") != "assistant":
                continue
            m = e.get("message") or {}
            for b in m.get("content") or []:
                if isinstance(b, dict) and b.get("type") == "tool_use" and b.get("name") == 道具名:
                    s["delegations"] += 1
            # 1つの答えが内容ごとに何行かに分かれ、同じ usage がくり返されるので、id で1回だけ数える
            鍵 = (m.get("id"), e.get("requestId"))
            u = m.get("usage")
            if not u or (鍵[0] and 鍵 in 見た):
                continue
            見た.add(鍵)
            s["messages"] += 1
            s["models"].add(m.get("model") or "")
            s["input"] += u.get("input_tokens") or 0
            s["cache_write"] += u.get("cache_creation_input_tokens") or 0
            s["cache_read"] += u.get("cache_read_input_tokens") or 0
            s["output"] += u.get("output_tokens") or 0


def 委任記録読む(帳, 以降):
    """ohanashi の帳の 委任記録 のうち、Claude Code から任されたもの"""
    if not 帳 or not os.path.exists(帳):
        return []
    db = sqlite3.connect(f"file:{帳}?mode=ro", uri=True)
    try:
        行群 = db.execute("SELECT 時刻, 会話, 作業役, 目的, 手数, 手数上限, 送, 受, 終了, 確認, 秒 FROM 委任記録 "
                          "WHERE 時刻 >= ? AND 依頼元 = 'Claude Code' ORDER BY 時刻", (以降,)).fetchall()
    except sqlite3.OperationalError:
        return []  # まだ一度も任されていない(表がない)
    finally:
        db.close()
    名 = ["time", "conversation", "worker", "goal", "steps", "max_steps", "prompt_tokens", "output_tokens", "exit", "review", "seconds"]
    return [dict(zip(名, 行)) for 行 in 行群]


def まとめ(群):
    """セッションの群の合計と、人の問い1つあたりの重み付きの使用量"""
    問 = sum(s["prompts"] for s in 群)
    重 = sum(s["weighted"] for s in 群)
    return {"sessions": len(群), "prompts": 問, "weighted": 重, "per_prompt": (重 / 問) if 問 else None,
            "tokens": {k: sum(s[k] for s in 群) for k in 重み}}


def 集計(引数):
    以降 = time.time() - 引数.days * 86400
    作業 = os.path.realpath(引数.work) if 引数.work else ""
    群 = []
    for 道 in glob.glob(os.path.join(os.path.expanduser(引数.claude), "*", "*.jsonl")):
        s = セッション読む(道, 以降)
        if s is None or s["prompts"] == 0:
            continue
        if not 引数.all and 作業 and not os.path.realpath(s["cwd"] or "/").startswith(作業 + os.sep):
            continue
        群.append(s)
    任 = [s for s in 群 if s["delegations"] > 0]
    無 = [s for s in 群 if s["delegations"] == 0]
    記録 = 委任記録読む(引数.db, 以降)
    通 = sum(1 for r in 記録 if r["exit"] == 0)
    a, b = まとめ(任), まとめ(無)
    減 = (1 - a["per_prompt"] / b["per_prompt"]) if a["per_prompt"] and b["per_prompt"] else None
    return {
        "days": 引数.days, "work": 作業 if not 引数.all else "",
        "with_delegation": a, "without_delegation": b, "estimated_reduction": 減,
        "delegations": {"count": len(記録), "passed": 通, "pass_rate": (通 / len(記録)) if 記録 else None,
                        "worker_tokens": sum(r["prompt_tokens"] + r["output_tokens"] for r in 記録),
                        "seconds": sum(r["seconds"] for r in 記録),
                        "reviews": {k: sum(1 for r in 記録 if r["review"] == k) for k in ("ok", "ng", "?")}},
        "sessions": [{k: v for k, v in s.items() if k not in ("first", "last")} for s in 群],
    }


def 数表示(n):
    return f"{n:,.0f}"


def 表示(結):
    print(f"過去 {結['days']} 日" + (f"・{結['work']} の中のセッション" if 結["work"] else "・すべてのセッション"))
    for 名, k in (("任せたセッション", "with_delegation"), ("任せなかったセッション", "without_delegation")):
        m = 結[k]
        一 = 数表示(m["per_prompt"]) if m["per_prompt"] is not None else "-"
        print(f"  {名}: {m['sessions']} 個・人の問い {m['prompts']} 個・重み付きの使用量 {数表示(m['weighted'])}(問い1つあたり {一})")
        t = m["tokens"]
        print(f"    入力 {数表示(t['input'])}・キャッシュの書き込み {数表示(t['cache_write'])}・キャッシュの読み {数表示(t['cache_read'])}・出力 {数表示(t['output'])}")
    減 = 結["estimated_reduction"]
    print("  問い1つあたりの差: " + (f"{減 * 100:.0f}% 少ない" if 減 is not None and 減 >= 0 else
                                   f"{-減 * 100:.0f}% 多い" if 減 is not None else "比べられません(どちらかのセッションがありません)"))
    d = 結["delegations"]
    if d["count"]:
        r = d["reviews"]
        print(f"  ohanashi に任された作業: {d['count']} 件・完了条件が通った {d['passed']} 件({d['pass_rate'] * 100:.0f}%)・"
              f"作業役のトークン {数表示(d['worker_tokens'])}・かかった時間 {d['seconds'] / 60:.1f} 分・確認役 OK {r['ok']}・直すところあり {r['ng']}・読めず {r['?']}")
    else:
        print("  ohanashi に任された作業: 記録がありません(--db で帳を指定してください)")
    print("  ※ 見積もりです。作業の中身や大きさがそろっていないと大きくぶれます。数週間分で比べてください。")


def main():
    p = argparse.ArgumentParser(description="Claude Code から ohanashi に任せて、Claude の使用量がどれだけ減ったかを見積もる")
    p.add_argument("--days", type=float, default=7, help="何日前から数えるか(既定 7)")
    p.add_argument("--claude", default=os.path.join(os.environ.get("CLAUDE_CONFIG_DIR", "~/.claude"), "projects"),
                   help="Claude Code の記録のフォルダ(既定 ~/.claude/projects)")
    p.add_argument("--db", default="ohanashi.db", help="ohanashi の帳(既定 ohanashi.db。はじめの人のほかは ohanashi.利用者N.db)")
    p.add_argument("--work", default="作業", help="ohanashi の作業フォルダ。この中で動いたセッションだけを数える(既定 作業)")
    p.add_argument("--all", action="store_true", help="作業フォルダの外のセッションも数える")
    p.add_argument("--json", action="store_true", help="JSON で出す")
    引数 = p.parse_args()
    結 = 集計(引数)
    if 引数.json:
        json.dump(結, sys.stdout, ensure_ascii=False, indent=1)
        print()
    else:
        表示(結)


if __name__ == "__main__":
    main()
