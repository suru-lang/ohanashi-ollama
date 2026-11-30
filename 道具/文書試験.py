# 砂場/文書.py の xlsx・pptx の試験。pandoc と openpyxl・python-pptx が要ります。
#   python3 道具/文書試験.py
import os
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "砂場"))
import 文書  # noqa: E402
from openpyxl import load_workbook  # noqa: E402
from pptx import Presentation  # noqa: E402

数 = 不合格 = 0


def 比べる(名, 実際, 期待):
    global 数, 不合格
    数 += 1
    if 実際 != 期待:
        不合格 += 1
        print(f"✗ {名}: 期待 {期待!r}・実際 {実際!r}")


# 升の値: 数・割合・通貨・式・文字
for 入, 期待 in [
    ("12", (12, None)), ("-3.5", (-3.5, None)), ("1,200,000", (1200000, "#,##0")), ("5%", (0.05, "0%")),
    ("¥980", (980, "¥#,##0")), ("=SUM(B2:B4)", ("=SUM(B2:B4)", None)), ("4月", ("4月", None)),
    ("1.2.3", ("1.2.3", None)), ("", ("", None)), ("090-1234", ("090-1234", None)),
]:
    比べる(f"升の値 {入!r}", 文書.升の値(入), 期待)

# シートの名前: 使えない字・31 字・重なり
既 = set()
比べる("シート名 字", 文書.シート名("売上/上半期", 既), "売上_上半期")
比べる("シート名 重なり", 文書.シート名("売上/上半期", 既), "売上_上半期 (2)")
比べる("シート名 長さ", len(文書.シート名("あ" * 40, 既)), 31)

場 = tempfile.mkdtemp()
元 = os.path.join(場, "元.md")


def 書く(文):
    with open(元, "w", encoding="utf-8") as f:
        f.write(文)


# xlsx: 表ごとにシート、頭の行は太字で固定
書く("# 報告\n\n前置き。\n\n## 月ごと\n\n| 月 | 売上 |\n|---|---:|\n| 1月 | 1,200 |\n| 計 | =SUM(B2:B2) |\n\n"
     "| 名無し | x |\n|---|---|\n| a | 1 |\n\n## 店\n\n| 店 | 人 |\n|---|---|\n| 東京 | 12 |\n")
出 = os.path.join(場, "出.xlsx")
比べる("xlsx シートの数", 文書.xlsx(元, 出, "題"), 3)
本 = load_workbook(出)
比べる("xlsx 名前", 本.sheetnames, ["月ごと", "月ごと (2)", "店"])
比べる("xlsx 値", [[c.value for c in r] for r in 本["月ごと"].iter_rows()], [["月", "売上"], ["1月", 1200], ["計", "=SUM(B2:B2)"]])
比べる("xlsx 頭は太字", 本["月ごと"]["A1"].font.b, True)
比べる("xlsx 頭を固定", 本["店"].freeze_panes, "A2")
比べる("xlsx 題", 本.properties.title, "題")
書く("# 表なし\n\n文だけ。\n")
try:
    文書.xlsx(元, 出, "")
    比べる("xlsx 表なしは誤り", "誤りなし", "誤り")
except RuntimeError as e:
    比べる("xlsx 表なしは誤り", "表がありません" in str(e), True)

# pptx: # は表紙、## ごとに1枚
書く("# 紹介\n\n手元で動く\n\n## できること\n\n- 会話\n  - スレッド\n- 砂場\n\n1. 一\n2. 二\n\n## 数\n\n説明。\n\n| 項目 | 値 |\n|---|---|\n| モデル | 12 |\n\n---\n\n終わり\n")
出 = os.path.join(場, "出.pptx")
比べる("pptx スライドの数", 文書.pptx(元, 出, ""), 4)
発表 = Presentation(出)
文群 = [[sh.text_frame.text for sh in s.shapes if sh.has_text_frame] for s in 発表.slides]
比べる("pptx 表紙", 文群[0], ["紹介", "手元で動く"])
比べる("pptx 箇条書き", 文群[1], ["できること", "• 会話\n　　– スレッド\n• 砂場\n1. 一\n2. 二"])
比べる("pptx 表", [sh.has_table for s in [発表.slides[2]] for sh in s.shapes], [False, False, True])
比べる("pptx 線で区切る", 文群[3], ["", "終わり"])
比べる("pptx 16:9", (発表.slide_width, 発表.slide_height), (12192000, 6858000))
書く("")
try:
    文書.pptx(元, 出, "")
    比べる("pptx 空は誤り", "誤りなし", "誤り")
except RuntimeError as e:
    比べる("pptx 空は誤り", "空です" in str(e), True)

print(f"合格 {数 - 不合格}・不合格 {不合格}")
sys.exit(1 if 不合格 else 0)
