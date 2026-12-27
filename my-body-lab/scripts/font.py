"""見出し用フォント（Noto Serif JP、OFL）を、アプリで使う文字だけに絞って static/fonts/ に書き出す。
文章を変えて `npm test` が文字不足を知らせたら実行する。
  pip install fonttools brotli
  python3 scripts/font.py NotoSerifJP[wght].ttf
元フォント: https://github.com/google/fonts/tree/main/ofl/notoserifjp
"""
import pathlib
import subprocess
import sys

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = pathlib.Path(__file__).resolve().parent.parent
text = "".join(p.read_text("utf-8") for d in ("data", "ui") for p in sorted((root / "src" / d).glob("*.ts")))
chars = "".join(sorted({c for c in text if c.isprintable()} | {chr(c) for c in range(32, 127)}))
out = root / "static" / "fonts"
out.mkdir(parents=True, exist_ok=True)
tmp = out / "_tmp.ttf"
font = TTFont(sys.argv[1])
instantiateVariableFont(font, {"wght": 600}, inplace=True)
font.save(tmp)
subprocess.run([sys.executable, "-m", "fontTools.subset", str(tmp), f"--text={chars}", "--flavor=woff2",
                "--layout-features=palt,kern", f"--output-file={out / 'heading.woff2'}"], check=True)
tmp.unlink()
(root / "scripts" / "font-chars.txt").write_text(chars, "utf-8")
print(len(chars), "chars", (out / "heading.woff2").stat().st_size // 1024, "KB")
