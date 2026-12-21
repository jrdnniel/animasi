#!/usr/bin/env python3
"""Bangun ulang work/index.html secara lokal (Windows/Linux) dari:
  - Header Style Kit (baris 1..sebelum '// #  SCENE' dari work/index.html)
  - spec.json (bounds, times, subs, badges)
  - scene.js (adegan, kamera, efek, subtitle, layar akhir)
Jalankan: python assemble.py
"""
import json, re
from pathlib import Path

spec = json.load(open("spec.json", encoding="utf-8"))
dur = float(spec["bounds"][-1])

idx_path = Path("work/index.html")
old_lines = idx_path.read_text(encoding="utf-8").splitlines()
marker = "// #  SCENE"
cut = next((i - 1 for i, l in enumerate(old_lines) if marker in l), 557)
head = "\n".join(old_lines[:cut])

spec_js = json.dumps(spec, ensure_ascii=False).replace("</", "<\\/")
head = re.sub(r"const SPEC = .*?;", f"const SPEC = {spec_js};", head, count=1)
head = re.sub(r'data-duration="[^"]*"', f'data-duration="{dur:.3f}"', head, count=1)

scene_code = Path("scene.js").read_text(encoding="utf-8")
idx_path.write_text(head + "\n" + scene_code, encoding="utf-8")
print(f"work/index.html berhasil diperbarui (durasi={dur:.3f}s, {len(spec['subs'])} subtitle)")
