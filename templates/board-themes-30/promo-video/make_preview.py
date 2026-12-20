#!/usr/bin/env python3
"""make_preview.py — a silent, looping animated WebP of the whole film, for places that do not autoplay MP4.

Python 3 standard library only; uses the same headless Firefox and scene source as render.py.
Frames are drawn at reduced size and frame rate, encoded to WebP by the browser's canvas, and
written into one animated WebP (RIFF: VP8X + ANIM + ANMF) here. Consecutive identical frames are
merged into one longer frame. Several size/quality variants are made in one pass; the best one
that fits the size budget is kept.

  python3 make_preview.py                       # -> preview.webp
Options: --work DIR  --firefox PATH  --fps 12  --budget 8000000  --out preview.webp
"""
import base64, json, os, shutil, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
sys.path.insert(0, HERE)
import render

# best first: (width, height, canvas WebP quality)
VARIANTS = [(800, 450, 0.62), (800, 450, 0.45), (800, 450, 0.3), (640, 360, 0.5), (640, 360, 0.32), (640, 360, 0.18)]


def u24(v): return struct.pack('<I', v)[:3]


def chunk(kind, data): return kind + struct.pack('<I', len(data)) + data + (b'\0' if len(data) & 1 else b'')


def frame_payload(webp):
    """The image chunks of a still WebP (VP8 / VP8L, with ALPH if present), ready to sit inside an ANMF."""
    assert webp[:4] == b'RIFF' and webp[8:12] == b'WEBP'
    p, out = 12, b''
    while p + 8 <= len(webp):
        kind, n = webp[p:p + 4], struct.unpack('<I', webp[p + 4:p + 8])[0]
        if kind in (b'VP8 ', b'VP8L', b'ALPH'): out += chunk(kind, webp[p + 8:p + 8 + n])
        p += 8 + n + (n & 1)
    assert out, 'no image data in WebP frame'
    return out


def write_webp(path, w, h, frames):
    """frames: iterable of (duration_ms, payload). Loops forever."""
    body = chunk(b'VP8X', bytes([0x02, 0, 0, 0]) + u24(w - 1) + u24(h - 1)) + chunk(b'ANIM', struct.pack('<IH', 0xFF000000, 0))
    for dur, payload in frames:
        body += chunk(b'ANMF', u24(0) + u24(0) + u24(w - 1) + u24(h - 1) + u24(dur) + bytes([0x02]) + payload)  # no blending, no disposal
    with open(path, 'wb') as f:
        f.write(b'RIFF' + struct.pack('<I', 4 + len(body)) + b'WEBP' + body)
    return 12 + len(body)


def main(argv):
    opt = {'work': os.path.join(HERE, '.work'), 'firefox': shutil.which('firefox') or 'firefox', 'fps': '12', 'budget': '8000000', 'out': os.path.join(HERE, 'preview.webp')}
    for i in range(0, len(argv) - 1, 2): opt[argv[i][2:]] = argv[i + 1]
    work = os.path.abspath(opt['work']); os.makedirs(work, exist_ok=True); fps = int(opt['fps']); budget = int(opt['budget'])
    b = render.open_page(work, opt['firefox'])
    files = [open(os.path.join(work, 'preview_%d.bin' % k), 'wb') for k in range(len(VARIANTS))]  # frames go to disk as they are made
    durs, sizes = [], [0] * len(VARIANTS)
    try:
        dur = b.js('return Film.duration'); n = int(dur * fps); step = 1000.0 / fps
        for i in range(n):
            ms = round((i + 1) * step) - round(i * step)
            r = b.call('RenderPage.preview(arguments[0],arguments[1],arguments[2])', [i / fps, [list(v) for v in VARIANTS], i == 0])
            if r is None: durs[-1] += ms; continue
            durs.append(ms)
            for k, d in enumerate(r):
                p = frame_payload(base64.b64decode(d)); files[k].write(struct.pack('<I', len(p)) + p); sizes[k] += len(p) + 24
            if i % 60 == 0: print('frame %d/%d  distinct %d  sizes MB %s' % (i, n, len(durs), ['%.1f' % (s / 1e6) for s in sizes]), flush=True)
    finally:
        b.close()
        for f in files: f.close()
    pick = next((k for k, s in enumerate(sizes) if s <= budget), len(VARIANTS) - 1)
    w, h, q = VARIANTS[pick]
    def frames():
        with open(os.path.join(work, 'preview_%d.bin' % pick), 'rb') as f:
            for d in durs:
                n = struct.unpack('<I', f.read(4))[0]; yield d, f.read(n)
    size = write_webp(opt['out'], w, h, frames())
    for k in range(len(VARIANTS)): os.remove(os.path.join(work, 'preview_%d.bin' % k))
    print(json.dumps({'out': os.path.basename(opt['out']), 'width': w, 'height': h, 'quality': q, 'fps': fps, 'frames': len(durs), 'source_frames': n,
                      'duration_ms': sum(durs), 'bytes': size, 'all_variants_bytes': dict(('%dx%d q%.2f' % v, s) for v, s in zip(VARIANTS, sizes))}))


if __name__ == '__main__':
    main(sys.argv[1:])
