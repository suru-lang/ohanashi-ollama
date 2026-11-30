# 文書.py: Markdown を Word(docx)・PDF・Excel(xlsx)・PowerPoint(pptx)にする(ohanashi-ollama の道具 make_document が、砂場のコンテナの中で動かす)
#   python /opt/ohanashi/文書.py docx|pdf|xlsx|pptx 元.md 出力の道 [題]
# できたら「pages=数 bytes=大きさ」を1行出す。数は PDF のページ・xlsx のシート・pptx のスライドの数(docx は 0)。だめなら理由を出して 1 で終わる。
# xlsx: Markdown の表を1つずつシートにする(シートの名前は表の前の見出し)。数は数に、「=」で始まるものは式にする。
# pptx: 「#」を表紙、「##」ごとに1枚のスライドにする(箇条書き・文・表・画像・コード)。
# 相対の道(画像など)は、今のフォルダ(/work)から探す。
import json
import os
import re
import subprocess
import sys

ここ = os.path.dirname(os.path.abspath(__file__))
様式 = os.path.join(ここ, "文書.css")
見本 = os.path.join(ここ, "見本.docx")


def pandoc(引数, 入力):
    r = subprocess.run(["pandoc", "-f", "markdown", "--resource-path", os.getcwd()] + 引数 + [入力],
                       capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("pandoc: " + (r.stderr or r.stdout).strip())
    return r.stdout


def docx(入力, 出力, 題):
    引数 = ["-t", "docx", "-o", 出力]
    if 題:
        引数 += ["--metadata", "title=" + 題]
    if os.path.exists(見本):
        引数 += ["--reference-doc", 見本]
    pandoc(引数, 入力)
    return 0


def pdf(入力, 出力, 題):
    from weasyprint import HTML

    本文 = pandoc(["-t", "html5"], 入力)
    with open(様式, encoding="utf-8") as f:
        css = f.read()
    頭 = f"<h1 class=\"title\">{esc(題)}</h1>\n" if 題 else ""
    html = (f"<!DOCTYPE html>\n<html lang=\"ja\"><head><meta charset=\"utf-8\"><title>{esc(題 or os.path.basename(出力))}</title>"
            f"<style>{css}</style></head><body>\n{頭}{本文}</body></html>\n")
    文書 = HTML(string=html, base_url=os.getcwd() + "/").render()
    文書.write_pdf(出力)
    return len(文書.pages)


# --- Markdown を pandoc の JSON(AST)にして読む(xlsx・pptx) ---

def 木(入力):
    return json.loads(pandoc(["-t", "json"], 入力))


def 文字(群):
    """インラインの並びを文字にする"""
    出 = []
    for x in 群 or []:
        t, c = x.get("t"), x.get("c")
        if t == "Str":
            出.append(c)
        elif t in ("Space", "SoftBreak"):
            出.append(" ")
        elif t == "LineBreak":
            出.append("\n")
        elif t in ("Emph", "Strong", "Strikeout", "Underline", "SmallCaps", "Superscript", "Subscript"):
            出.append(文字(c))
        elif t == "Quoted":
            出.append("「" + 文字(c[1]) + "」" if c[0]["t"] == "DoubleQuote" else "'" + 文字(c[1]) + "'")
        elif t in ("Code", "Math"):
            出.append(c[1])
        elif t in ("Link", "Image", "Span", "Cite"):
            出.append(文字(c[1]))
    return "".join(出)


def 塊文字(塊群):
    """ブロックの並びを文字にする(表の升など)"""
    行 = []
    for b in 塊群 or []:
        t, c = b.get("t"), b.get("c")
        if t in ("Plain", "Para"):
            行.append(文字(c))
        elif t == "CodeBlock":
            行.append(c[1])
        elif t in ("BulletList", "OrderedList"):
            for 項 in (c if t == "BulletList" else c[1]):
                行.append(塊文字(項))
        elif t == "Div":
            行.append(塊文字(c[1]))
    return "\n".join(行)


def 表を読む(c):
    """pandoc の Table から [[升の文字, …], …](頭の行を先に)と、頭の行の数"""
    _, _, _, 頭, 体群, 足 = c
    頭行 = [[塊文字(升[4]) for 升 in 行[1]] for 行 in 頭[1]]
    体行 = []
    for 体 in 体群:
        for 行 in 体[2] + 体[3]:
            体行.append([塊文字(升[4]) for 升 in 行[1]])
    足行 = [[塊文字(升[4]) for 升 in 行[1]] for 行 in 足[1]]
    return 頭行 + 体行 + 足行, len(頭行)


# --- xlsx ---

数の形 = re.compile(r"^[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$")


def 升の値(s):
    """数は数に、「12%」は 0.12 に、「=」で始まるものは式にする。ほかは文字のまま。(値, 書式)"""
    s = s.strip()
    if s.startswith("="):
        return s, None
    素 = s.replace("¥", "").replace("￥", "").replace("$", "")
    if s.endswith("%") and 数の形.match(s[:-1].strip()):
        return float(s[:-1].replace(",", "")) / 100, "0%" if "." not in s else "0.0#%"
    if 数の形.match(素):
        v = float(素.replace(",", ""))
        if v.is_integer() and "." not in 素:
            v = int(v)
        書式 = None
        if "," in 素:
            書式 = "#,##0" if isinstance(v, int) else "#,##0.00"
        if 素 != s:  # 通貨の印があった
            書式 = "¥#,##0" if "¥" in s or "￥" in s else "$#,##0.00"
        return v, 書式
    return s, None


def シート名(名, 既):
    名 = re.sub(r"[\[\]:*?/\\]", "_", 名).strip().strip("'")[:31] or "表"
    元, i = 名, 2
    while 名 in 既:
        後 = f" ({i})"
        名 = 元[:31 - len(後)] + 後
        i += 1
    既.add(名)
    return 名


def xlsx(入力, 出力, 題):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter

    表群 = []
    見出し = 題 or ""
    for b in 木(入力)["blocks"]:
        if b["t"] == "Header":
            見出し = 文字(b["c"][2])
        elif b["t"] == "Table":
            表群.append((見出し, *表を読む(b["c"])))
    if not 表群:
        raise RuntimeError("Markdown に表がありません。xlsx には、| 区切りの表を1つ以上書いてください(表ごとに1枚のシートになります)")
    本 = Workbook()
    本.remove(本.active)
    既 = set()
    for i, (名, 行群, 頭数) in enumerate(表群):
        シ = 本.create_sheet(シート名(名 or f"表{i + 1}", 既))
        幅 = {}
        for r, 行 in enumerate(行群, 1):
            for k, 文 in enumerate(行, 1):
                if r <= 頭数:
                    升 = シ.cell(row=r, column=k, value=文)
                    升.font = Font(bold=True)
                    升.fill = PatternFill("solid", fgColor="E8E8E8")
                else:
                    値, 書式 = 升の値(文)
                    升 = シ.cell(row=r, column=k, value=値)
                    if 書式:
                        升.number_format = 書式
                升.alignment = Alignment(vertical="top", wrap_text="\n" in 文)
                長 = max((sum(2 if ord(ch) > 0xFF else 1 for ch in 行) for 行 in 文.split("\n")), default=0)
                幅[k] = max(幅.get(k, 0), 長)
        for k, w in 幅.items():
            シ.column_dimensions[get_column_letter(k)].width = min(max(w + 2, 6), 60)
        if 頭数:
            シ.freeze_panes = シ.cell(row=頭数 + 1, column=1)
    if 題:
        本.properties.title = 題
    本.save(出力)
    return len(表群)


# --- pptx ---

def pptx(入力, 出力, 題):
    from pptx import Presentation
    from pptx.util import Emu, Pt

    発表 = Presentation()
    発表.slide_width, 発表.slide_height = Emu(12192000), Emu(6858000)  # 16:9
    表紙型, 題だけ型 = 発表.slide_layouts[0], 発表.slide_layouts[5]
    W, H = 発表.slide_width, 発表.slide_height
    左, 上, 幅 = Emu(int(W * 0.06)), Emu(int(H * 0.22)), Emu(int(W * 0.88))
    高 = Emu(int(H * 0.72))

    # スライドに分ける: [(題, [塊…])]。# は表紙、## と ### は新しいスライド(### は題に前の ## を付けない)
    表紙題, 表紙副 = 題, []
    枚群 = []
    for b in 木(入力)["blocks"]:
        if b["t"] == "Header":
            段, 名 = b["c"][0], 文字(b["c"][2])
            if 段 == 1 and not 枚群:
                表紙題 = 表紙題 or 名
                if 表紙題 != 名:
                    表紙副.append(名)
                continue
            if 段 <= 3:
                枚群.append([名, []])
                continue
        if b["t"] == "HorizontalRule":
            枚群.append(["", []])
            continue
        if 枚群:
            枚群[-1][1].append(b)
        else:
            表紙副.append(塊文字([b]))
    if not 枚群 and not 表紙題:
        raise RuntimeError("Markdown が空です。「## 題」ごとに1枚のスライドになります")

    if 表紙題:
        s = 発表.slides.add_slide(表紙型)
        s.shapes.title.text = 表紙題
        置く(s.shapes.title, 左, Emu(int(H * 0.28)), 幅, Emu(int(H * 0.22)))
        副 = "\n".join(x for x in 表紙副 if x.strip())
        if 副:
            s.placeholders[1].text = 副
            置く(s.placeholders[1], 左, Emu(int(H * 0.54)), 幅, Emu(int(H * 0.25)))
        else:
            s.placeholders[1].element.getparent().remove(s.placeholders[1].element)

    for 名, 塊群 in 枚群:
        文塊 = [b for b in 塊群 if b["t"] not in ("Table",) and not 画像だけ(b)]
        表塊 = [b for b in 塊群 if b["t"] == "Table"]
        画塊 = [画像だけ(b) for b in 塊群 if 画像だけ(b)]
        s = 発表.slides.add_slide(題だけ型)
        s.shapes.title.text = 名
        置く(s.shapes.title, 左, Emu(int(H * 0.04)), 幅, Emu(int(H * 0.15)))
        残上, 残高 = 上, 高
        if 文塊:
            # 型の本文の欄は箇条の印を自分で付けるので、印のない文字の箱に、印と字下げを書く
            if 表塊 or 画塊:
                箱 = s.shapes.add_textbox(左, 残上, 幅, Emu(int(残高 * 0.35)))
                残上, 残高 = Emu(残上 + int(残高 * 0.37)), Emu(int(残高 * 0.63))
            else:
                箱 = s.shapes.add_textbox(左, 上, 幅, 高)
            段落群 = []
            for b in 文塊:
                段落群 += 段落にする(b, 0)
            枠 = 箱.text_frame
            枠.word_wrap = True
            大 = Pt(28 if len(段落群) <= 6 else 22 if len(段落群) <= 9 else 16)
            for i, (段, 文, 印, 等幅) in enumerate(段落群):
                p = 枠.paragraphs[0] if i == 0 else 枠.add_paragraph()
                p.text = "　" * 2 * 段 + 印 + 文
                for r in p.runs:
                    r.font.size = Pt(14) if 等幅 else 大
                    if 等幅:
                        r.font.name = "Consolas"
        for b in 表塊:
            行群, 頭数 = 表を読む(b["c"])
            列 = max(len(r) for r in 行群)
            表 = s.shapes.add_table(len(行群), 列, 左, 残上, 幅, Emu(min(残高, Emu(int(H * 0.07)) * len(行群)))).table
            for r, 行 in enumerate(行群):
                for k in range(列):
                    升 = 表.cell(r, k)
                    升.text = 行[k] if k < len(行) else ""
                    for p in 升.text_frame.paragraphs:
                        for run in p.runs:
                            run.font.size = Pt(14 if len(行群) <= 8 else 11)
                            run.font.bold = r < 頭数
            break  # 1枚に表は1つ(ほかは文として出さない)
        for 道 in 画塊[:1]:
            if not os.path.exists(道):
                raise RuntimeError(f"画像がありません: {道}")
            画 = s.shapes.add_picture(道, 左, 残上)
            比 = min(幅 / 画.width, 残高 / 画.height, 1.0)
            画.width, 画.height = int(画.width * 比), int(画.height * 比)
            画.left = int((W - 画.width) / 2)
    if 題:
        発表.core_properties.title = 題
    発表.save(出力)
    return len(発表.slides)


def 置く(形, 左, 上, 幅, 高):
    """型の欄は 4:3 の位置なので、16:9 に置き直す(4 つとも書く。1 つだけ書くと、ほかが 0 になる)"""
    形.left, 形.top, 形.width, 形.height = 左, 上, 幅, 高


def 画像だけ(b):
    """画像だけの段落なら、その道(/work から)"""
    if b["t"] in ("Para", "Plain"):
        群 = [x for x in b["c"] if x["t"] not in ("Space", "SoftBreak")]
        if len(群) == 1 and 群[0]["t"] == "Image":
            道 = 群[0]["c"][2][0]
            return 道[6:] if 道.startswith("/work/") else 道
    if b["t"] == "Figure":  # pandoc 3 の図
        for x in b["c"][2]:
            r = 画像だけ(x)
            if r:
                return r
    return None


def 段落にする(b, 段):
    """ブロックを [(段, 文, 印, 等幅)] にする"""
    t, c = b["t"], b.get("c")
    if t in ("Para", "Plain"):
        return [(段, 文字(c), "", False)]
    if t == "Header":
        return [(段, 文字(c[2]), "", False)]
    if t == "CodeBlock":
        return [(段, 行, "", True) for 行 in c[1].split("\n")]
    if t == "BlockQuote":
        return [(d, "“" + s + "”" if s else s, 印, m) for d, s, 印, m in sum((段落にする(x, 段) for x in c), [])]
    if t in ("BulletList", "OrderedList"):
        項群 = c if t == "BulletList" else c[1]
        始 = 1 if t == "BulletList" else c[0][0]
        出 = []
        for i, 項 in enumerate(項群):
            印 = ("• " if 段 == 0 else "– ") if t == "BulletList" else f"{始 + i}. "
            for j, x in enumerate(項):
                for d, s, 印2, m in 段落にする(x, 段 + (0 if j == 0 or x["t"] in ("Para", "Plain") else 1)):
                    出.append((d, s, 印 if j == 0 and not 印2 and d == 段 else 印2, m))
                印 = "" if j == 0 else 印
        return 出
    if t == "Div":
        return sum((段落にする(x, 段) for x in c[1]), [])
    return []


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def main():
    if len(sys.argv) < 4 or sys.argv[1] not in 作り方:
        print("使い方: python 文書.py docx|pdf|xlsx|pptx 元.md 出力の道 [題]", file=sys.stderr)
        return 2
    形, 入力, 出力 = sys.argv[1], sys.argv[2], sys.argv[3]
    題 = sys.argv[4] if len(sys.argv) > 4 else ""
    場 = os.path.dirname(出力)
    if 場:
        os.makedirs(場, exist_ok=True)
    try:
        頁 = 作り方[形](入力, 出力, 題)
    except Exception as e:  # pandoc・WeasyPrint・openpyxl・python-pptx の誤りを、モデルが読めるように短く返す
        print(str(e)[:2000], file=sys.stderr)
        return 1
    print(f"pages={頁} bytes={os.path.getsize(出力)}")
    return 0


作り方 = {"docx": docx, "pdf": pdf, "xlsx": xlsx, "pptx": pptx}

if __name__ == "__main__":
    sys.exit(main())
