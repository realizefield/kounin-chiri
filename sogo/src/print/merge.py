"""gen.js が出した uNN-text.pdf・uNN-test.pdf を軽くして ../../print/ に置き、まとめPDFも作る。 python3 merge.py 元のフォルダ"""
import sys, os, fitz
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../print")
os.makedirs(out, exist_ok=True)
for kind, pages, name in (("text", 2, "テキスト"), ("test", 1, "確認テスト")):
    al, toc = fitz.open(), []
    for n in range(1, 29):
        d = fitz.open(f"{src}/u{n:02d}-{kind}.pdf")
        assert len(d) == pages, (n, kind, len(d))
        d.set_metadata({"title": f"高認 地理総合 第{n}講 {name}", "author": "江原予備校"})
        d.save(f"{out}/u{n:02d}-{kind}.pdf", garbage=4, deflate=True, use_objstms=1)
        toc.append([1, f"第{n}講", len(al) + 1]); al.insert_pdf(d)
    al.set_toc(toc); al.set_metadata({"title": f"高認 地理総合 {name}（全28講）", "author": "江原予備校"})
    al.save(f"{out}/all-{kind}.pdf", garbage=4, deflate=True, use_objstms=1)
