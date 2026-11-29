#!/bin/sh
# 試しログイン.sh ポート 記録のファイル
# 試しに動かしたアプリ(http://127.0.0.1:ポート)に、試しのアカウント「試し」でログインします。
# まだだれもいなければ、記録のファイルに出た「はじめの鍵」で、はじめのアカウント(管理する人)として作ります。
# Cookie は 出力/クッキーポート(curl -b で使う)に、Cookie の見出しの値は 出力/クッキー値ポート(Node の fetch・WebSocket で使う)にしまいます。
# GitHub Actions(.github/workflows)と、手で試すときに使います。
set -eu
P=$1
L=$2
B=http://127.0.0.1:$P
J=出力/クッキー$P
for i in $(seq 100); do curl -s -o /dev/null "$B/" && break; sleep 0.2; done
if curl -s "$B/api/auth" | grep -q '"setup":true'; then
  K=$(sed -n 's/.*はじめの鍵: \([0-9a-f]*\).*/\1/p' "$L" | tail -1)
  curl -s -f -c "$J" -X POST -d "{\"code\":\"$K\",\"name\":\"試し\",\"password\":\"試しの合言葉です\"}" "$B/api/auth/setup" > /dev/null
else
  curl -s -f -c "$J" -X POST -d '{"name":"試し","password":"試しの合言葉です"}' "$B/api/auth/login" > /dev/null
fi
awk -F '\t' '$6 == "ohanashi_session" { print "ohanashi_session=" $7 }' "$J" > 出力/クッキー値$P
grep -q . 出力/クッキー値$P
