#!/usr/bin/env python3
"""Render work/index.html (Three.js) -> mp4 + tempel VO/audio mix.
  python render.py --snap 5,29,45,71,88,103,121            # PNG contoh ke snaps/
  python render.py --out episode2.mp4 --audio vo_mixed.wav # render penuh 30 fps
  python render.py --from 0 --to 20 --out part1.mp4        # potongan (tanpa audio)
Perlu: pip install playwright && playwright install chromium ; ffmpeg di PATH."""
import argparse, subprocess, sys, time, json, threading, http.server, functools, socketserver, shutil, os
from pathlib import Path
from playwright.sync_api import sync_playwright


def find_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    la = Path(os.environ.get("LOCALAPPDATA", ""))
    for p in [la / "Microsoft/WinGet/Links/ffmpeg.exe", Path("C:/ffmpeg/bin/ffmpeg.exe")]:
        if p.is_file():
            return str(p)
    pkg = la / "Microsoft/WinGet/Packages"
    if pkg.is_dir():
        for p in pkg.glob("Gyan.FFmpeg*/**/ffmpeg.exe"):
            return str(p)
    sys.exit("ERROR: ffmpeg tidak ditemukan. Pasang dengan: winget install Gyan.FFmpeg lalu buka ulang terminal.")


ap = argparse.ArgumentParser()
ap.add_argument("--snap")
ap.add_argument("--out", default="episode2.mp4")
ap.add_argument("--audio")
ap.add_argument("--fps", type=int, default=30)
ap.add_argument("--from", dest="t0", type=float, default=0)
ap.add_argument("--to", dest="t1", type=float)
ap.add_argument("--work", default="work")
ap.add_argument("--port", type=int, default=8125)
ap.add_argument("--cpu", action="store_true")
a = ap.parse_args()

ffmpeg_exe = None if a.snap else find_ffmpeg()
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=a.work)
H.log_message = lambda *x, **k: None
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", a.port), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()

dur = float(json.load(open("spec.json", encoding="utf-8"))["bounds"][-1])
t1 = a.t1 or dur

with sync_playwright() as p:
    gl_args = (
        ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
        if a.cpu
        else ["--use-gl=angle", "--use-angle=d3d11"]
    )
    b = p.chromium.launch(args=gl_args + ["--ignore-gpu-blocklist", "--enable-gpu-rasterization"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.on("pageerror", lambda e: print("PAGE ERROR:", str(e)[:400], file=sys.stderr))
    pg.goto(f"http://127.0.0.1:{a.port}/index.html")
    pg.wait_for_timeout(2500)
    seek = lambda t: pg.evaluate("t=>window.dispatchEvent(new CustomEvent('hf-seek',{detail:{time:t}}))", t)
    if a.snap:
        Path("snaps").mkdir(exist_ok=True)
        for t in map(float, a.snap.split(",")):
            s = time.time()
            seek(t)
            pg.screenshot(path=f"snaps/t{t:06.2f}.png")
            print("snap", t, round(time.time() - s, 1), "s", flush=True)
    else:
        ff = subprocess.Popen(
            [
                ffmpeg_exe, "-v", "error", "-y",
                "-f", "image2pipe", "-framerate", str(a.fps), "-i", "-",
                "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                "-pix_fmt", "yuv420p", a.out + ".silent.mp4",
            ],
            stdin=subprocess.PIPE,
        )
        n = int((t1 - a.t0) * a.fps)
        s0 = time.time()
        for f in range(n):
            seek(a.t0 + f / a.fps)
            ff.stdin.write(pg.screenshot(type="jpeg", quality=95))
            if f % 30 == 0:
                print(f"{f}/{n} frame, {round(time.time() - s0)}s", flush=True)
        ff.stdin.close()
        ff.wait()
        if a.audio:
            subprocess.run(
                [
                    ffmpeg_exe, "-v", "error", "-y",
                    "-i", a.out + ".silent.mp4", "-i", a.audio,
                    "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", a.out,
                ],
                check=True,
            )
            Path(a.out + ".silent.mp4").unlink()
        else:
            Path(a.out + ".silent.mp4").replace(a.out)
        print("selesai", a.out)
    b.close()
