"""Build a labelled contact sheet from out/<dir>/sceneNN.png."""
import sys, glob
from PIL import Image, ImageDraw, ImageFont
src, dst, title = sys.argv[1], sys.argv[2], sys.argv[3]
files = sorted(glob.glob(f"{src}/scene*.png"))
cols = 6; tw, th = 360, 640; pad = 16; top = 70
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (tw + pad) + pad, top + rows * (th + pad + 40)), "white")
d = ImageDraw.Draw(sheet)
f = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 34)
fs = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 26)
d.text((pad, 16), title, fill="black", font=f)
for k, p in enumerate(files):
    x = pad + (k % cols) * (tw + pad); y = top + (k // cols) * (th + pad + 40)
    d.text((x, y), f"Scene {k+1}", fill="black", font=fs)
    sheet.paste(Image.open(p).convert("RGB").resize((tw, th)), (x, y + 36))
sheet.save(dst)
print(dst, sheet.size)
