"""Pull promo material out of an Excel workbook (.xlsx / .xlsm).

Prints every sheet name, the visible text of the first rows of each sheet,
the most used colours in styles.xml, and extracts embedded images
(site photos, logos) into OUT_DIR/media.

openpyxl cannot load some workbooks with charts in full mode, so this reads
values in read-only mode and pulls media and colours straight from the zip.

Usage: python3 -I read-workbook.py WORKBOOK OUT_DIR [--rows 40] [--sheets "Dashboard,S-Curve"]
"""
import argparse
import collections
import os
import re
import zipfile

import openpyxl

ap = argparse.ArgumentParser()
ap.add_argument("workbook")
ap.add_argument("out_dir")
ap.add_argument("--rows", type=int, default=40)
ap.add_argument("--sheets", default="", help="comma-separated; default = all sheets")
a = ap.parse_args()

os.makedirs(os.path.join(a.out_dir, "media"), exist_ok=True)

wb = openpyxl.load_workbook(a.workbook, data_only=True, read_only=True)
wanted = [s.strip() for s in a.sheets.split(",") if s.strip()]
print("SHEETS:", ", ".join(ws.title for ws in wb.worksheets))
for ws in wb.worksheets:
    if wanted and ws.title not in wanted:
        continue
    print(f"\n===== {ws.title}")
    for row in ws.iter_rows(max_row=a.rows, max_col=20, values_only=True):
        vals = []
        for v in row:
            if v in (None, "") or v in vals:  # merged cells repeat their value
                continue
            vals.append(v)
        if vals:
            print(" | ".join(str(v) for v in vals)[:220])

with zipfile.ZipFile(a.workbook) as z:
    for name in z.namelist():
        if name.startswith("xl/media/"):
            dest = os.path.join(a.out_dir, "media", os.path.basename(name))
            with open(dest, "wb") as f:
                f.write(z.read(name))
            print("media:", dest)
    styles = z.read("xl/styles.xml").decode("utf8", "ignore")
    colours = collections.Counter(re.findall(r'rgb="FF([0-9A-F]{6})"', styles))
    print("\nTOP COLOURS:", ", ".join(f"#{c} x{n}" for c, n in colours.most_common(10)))
