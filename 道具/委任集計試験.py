#!/usr/bin/env python3
"""委任集計.py の試験: 偽の Claude Code の記録と偽の帳を作って集計し、数を確かめる(python3 道具/委任集計試験.py)"""

import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone

ここ = os.path.dirname(os.path.abspath(__file__))


def 時(秒前):
    return datetime.fromtimestamp(time.time() - 秒前, timezone.utc).isoformat().replace("+00:00", "Z")


def 答え(id, 入, 書, 読, 出, 道具=None, 前=60):
    c = [{"type": "text", "text": "…"}]
    if 道具:
        c.append({"type": "tool_use", "id": "t" + id, "name": 道具, "input": {}})
    return {"type": "assistant", "timestamp": 時(前), "requestId": "r" + id, "cwd": "",
            "message": {"id": id, "model": "claude-x", "content": c,
                        "usage": {"input_tokens": 入, "cache_creation_input_tokens": 書, "cache_read_input_tokens": 読, "output_tokens": 出}}}


def 問い(文, 前=60):
    return {"type": "user", "timestamp": 時(前), "message": {"role": "user", "content": 文}}


def 書く(道, 群, cwd):
    os.makedirs(os.path.dirname(道), exist_ok=True)
    with open(道, "w", encoding="utf-8") as f:
        for e in 群:
            e["cwd"] = cwd
            f.write(json.dumps(e, ensure_ascii=False) + "\n")


def main():
    with tempfile.TemporaryDirectory() as d:
        作業 = os.path.join(d, "作業")
        倉 = os.path.join(作業, "1", "repo")
        os.makedirs(倉)
        記録 = os.path.join(d, "projects")
        # 任せたセッション: 問い 2 つ。同じ答えが 2 行に分かれても 1 回だけ数える。道具の結果は問いに数えない
        a = 答え("m1", 100, 0, 0, 10, "mcp__ohanashi__delegate_task")
        書く(os.path.join(記録, "p", "s1.jsonl"), [
            問い("直して"), a, dict(a),
            {"type": "user", "timestamp": 時(60), "message": {"role": "user", "content": [{"type": "tool_result", "content": "ok"}]}},
            答え("m2", 100, 0, 1000, 10), 問い("次も"), 答え("m3", 0, 400, 0, 20),
        ], 倉)
        # サブエージェントの記録のトークンは、そのセッションに足す(問いには数えない)
        書く(os.path.join(記録, "p", "s1", "subagents", "agent-x.jsonl"), [問い("子の問い"), 答え("m7", 0, 0, 0, 20)], 倉)
        # 任せなかったセッション: 問い 1 つ
        書く(os.path.join(記録, "p", "s2.jsonl"), [問い("書いて"), 答え("m4", 1000, 0, 0, 100)], 倉)
        # 作業フォルダの外・古いセッションは数えない
        書く(os.path.join(記録, "q", "s3.jsonl"), [問い("外"), 答え("m5", 9999, 0, 0, 9)], os.path.join(d, "外"))
        書く(os.path.join(記録, "p", "s4.jsonl"), [問い("古い", 30 * 86400), 答え("m6", 9999, 0, 0, 9, 前=30 * 86400)], 倉)
        帳 = os.path.join(d, "ohanashi.db")
        db = sqlite3.connect(帳)
        db.execute("CREATE TABLE 委任記録 (時刻 REAL, 会話 INTEGER, 依頼元 TEXT, 作業役 TEXT, 目的 TEXT, 手数 INTEGER, 手数上限 INTEGER, "
                   "送 INTEGER, 受 INTEGER, 終了 INTEGER, 確認 TEXT, 秒 REAL)")
        今 = time.time()
        db.executemany("INSERT INTO 委任記録 VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", [
            (今 - 60, 1, "Claude Code", "w", "a", 3, 15, 1000, 50, 0, "ok", 30.0),
            (今 - 60, 1, "Claude Code", "w", "b", 15, 15, 2000, 80, 1, "ng", 90.0),
            (今 - 60, 1, "☁偽/gpt", "w", "c", 2, 15, 500, 10, 0, "", 5.0),
        ])
        db.commit()
        db.close()
        出 = subprocess.run([sys.executable, os.path.join(ここ, "委任集計.py"), "--json", "--claude", 記録, "--db", 帳, "--work", 作業],
                           capture_output=True, text=True, check=True).stdout
        結 = json.loads(出)
        a, b = 結["with_delegation"], 結["without_delegation"]
        # 任せた: 入力 200・書き 400・読み 1000・出力 60(サブエージェントの 20 も) → 200 + 500 + 100 + 300 = 1100。問い 2 つで 550
        assert (a["sessions"], a["prompts"], a["weighted"], a["per_prompt"]) == (1, 2, 1100, 550), a
        assert a["tokens"] == {"input": 200, "cache_write": 400, "cache_read": 1000, "output": 60}, a
        # 任せなかった: 1000 + 500 = 1500。問い 1 つ
        assert (b["sessions"], b["prompts"], b["weighted"], b["per_prompt"]) == (1, 1, 1500, 1500), b
        assert abs(結["estimated_reduction"] - (1 - 550 / 1500)) < 1e-9, 結
        d = 結["delegations"]
        assert (d["count"], d["passed"], d["worker_tokens"], d["seconds"]) == (2, 1, 3130, 120), d
        assert d["reviews"] == {"ok": 1, "ng": 1, "?": 0}, d
        # 文で出す形も動く
        文 = subprocess.run([sys.executable, os.path.join(ここ, "委任集計.py"), "--claude", 記録, "--db", 帳, "--work", 作業],
                           capture_output=True, text=True, check=True).stdout
        assert "問い1つあたりの差: 63% 少ない" in 文, 文
        assert "ohanashi に任された作業: 2 件・完了条件が通った 1 件(50%)" in 文, 文
    print("委任集計: 合格")


if __name__ == "__main__":
    main()
