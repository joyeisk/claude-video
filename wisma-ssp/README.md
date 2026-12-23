# Wisma SSP: video pembinaan 3D (30 s, 16:9)

Model Blender (Cycles) Wisma SSP, dibina daripada kod. Bentuk bangunan diikut daripada foto di laman web SSP; ukuran ialah anggaran.

```bash
python3 -m venv venv && ./venv/bin/pip install bpy numpy pillow     # Python 3.13
PY=$PWD/venv/bin/python ./render.sh /tmp/frames                     # kira-kira sejam dengan 4 teras; boleh disambung
./venv/bin/python score.py /tmp/score.wav
./venv/bin/python compose.py /tmp/frames /tmp/score.wav ../out/wisma-ssp.mp4
```

- `scene.py`: model, animasi, cahaya dan kamera. Setiap bingkai ialah fungsi masa, jadi mana-mana julat boleh dirender semula (`--frames 480:600`).
- `compose.py`: teks (`STAGES`, `OPEN`, `END`), 1080p dan audio.
- `score.py`: muzik dan bunyi tapak yang disintesis, bebas royalti.
- Fon Barlow: lesen OFL, lihat `fonts/OFL.txt`.
