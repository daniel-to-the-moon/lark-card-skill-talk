# 画「学习手记」六个主题的海报和图标。同一主题的海报图标块和看板四个图标用同一套画笔，风格一致。
# 海报 1540×580（77:29，对应模板海报位）；图标 256×256，底色等于它在卡片里所在的面（tile 或 sheet）。
# 用法：python3 draw_theme_art.py <输出目录>　需要 Pillow 和 macOS 自带字体。
import math, random, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = sys.argv[1]
S = 2; W, H = 1540 * S, 580 * S
F = '/System/Library/Fonts/'; FS = F + 'Supplemental/'
HEI = F + 'STHeiti Medium.ttc'; SONG = FS + 'Songti.ttc'; AVN = F + 'Avenir Next.ttc'; DIDOT = FS + 'Didot.ttc'; CHALK = FS + 'Chalkboard.ttc'
def font(p, size, index=0): return ImageFont.truetype(p, int(size * S), index=index)
def s(*v): return [x * S for x in v]

# ---------- 主题：画笔风格、角色色、图标底块 ----------
# role: a 主色 · b 次色 · c 第三色 · l 浅色（纸面）· k 墨色
TH = {
 'wellness-planner': dict(style='soft', name='Wellness Planner',
    role=dict(a=(102, 114, 66), b=(231, 124, 83), c=(243, 217, 95), l=(255, 250, 240), k=(39, 48, 30)),
    surface=dict(tile=(246, 239, 224), sheet=(255, 250, 242)),
    tiles=dict(megaphone=[(252, 238, 170), (242, 214, 120)], stats=[(250, 222, 232), (240, 198, 214)],
               progress=[(232, 236, 214), (206, 214, 176)], quiz=[(252, 226, 208), (240, 196, 170)])),
 'editorial-forest': dict(style='print', name='Editorial Forest',
    role=dict(a=(46, 74, 42), b=(232, 156, 177), c=(150, 176, 132), l=(250, 245, 232), k=(26, 26, 23)),
    surface=dict(tile=(232, 223, 201), sheet=(247, 242, 229)),
    tiles=dict(megaphone=(243, 212, 220), stats=(247, 242, 229), progress=(243, 212, 220), quiz=(247, 242, 229))),
 'neo-grid-bold': dict(style='brutal', name='Neo-Grid Bold',
    role=dict(a=(10, 10, 10), b=(250, 250, 246), c=(250, 250, 246), l=(250, 250, 246), k=(10, 10, 10)),
    surface=dict(tile=(255, 255, 255), sheet=(245, 244, 239)),
    tiles=dict(megaphone=(230, 255, 61), stats=(230, 255, 61), progress=(230, 255, 61), quiz=(230, 255, 61))),
 'handdrawn-dark': dict(style='sketch', name='Handdrawn Dark',
    role=dict(a=(161, 146, 249), b=(252, 117, 61), c=(255, 235, 128), l=(248, 248, 248), k=(248, 248, 248)),
    surface=dict(tile=(24, 27, 40), sheet=(13, 15, 24)),
    tiles=dict(megaphone=(38, 36, 66), stats=(38, 36, 66), progress=(38, 36, 66), quiz=(38, 36, 66))),
 'court-press': dict(style='sport', name='Court Press',
    role=dict(a=(102, 145, 76), b=(226, 132, 172), c=(255, 255, 255), l=(255, 255, 255), k=(47, 66, 36)),
    surface=dict(tile=(238, 243, 230), sheet=(255, 255, 255)),
    tiles=dict(megaphone=(226, 132, 172), stats=(102, 145, 76), progress=(102, 145, 76), quiz=(226, 132, 172))),
 'macchiato': dict(style='mono', name='Macchiato',
    role=dict(a=(206, 190, 164), b=(229, 222, 207), c=(229, 222, 207), l=(245, 241, 234), k=(37, 33, 27)),
    surface=dict(tile=(229, 222, 207), sheet=(245, 241, 234)),
    tiles=dict(megaphone=(237, 231, 221), stats=(237, 231, 221), progress=(237, 231, 221), quiz=(237, 231, 221))),
}

# ---------- 图形：0–100 坐标 ----------
def pencil(x0, y0, x1, y1, w):
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy * w / 2, ux * w / 2
    tip = 14; ex = 10
    p = lambda t, n: (x0 + ux * t + nx * n, y0 + uy * t + ny * n)
    return [('poly', [p(ex, 1), p(L - tip, 1), p(L - tip, -1), p(ex, -1)], 'a'),
            ('poly', [p(0, 1), p(ex, 1), p(ex, -1), p(0, -1)], 'b'),
            ('poly', [p(L - tip, 1), p(L, 0), p(L - tip, -1)], 'l'),
            ('poly', [p(L - 5, .36), p(L, 0), p(L - 5, -.36)], 'k')]

GLYPH = {
 'megaphone': [('rrect', (32, 56, 44, 80), 3, 'b'), ('poly', [(24, 40), (64, 20), (64, 80), (24, 60)], 'a'),
               ('rrect', (14, 38, 28, 62), 4, 'b'), ('ellipse', (57, 19, 71, 81), 'l'),
               ('arc', (68, 34, 88, 66), -55, 55, 'k', 5), ('arc', (70, 22, 98, 78), -50, 50, 'k', 5)],
 'stats': [('rrect', (18, 56, 34, 82), 3, 'c'), ('rrect', (42, 38, 58, 82), 3, 'b'), ('rrect', (66, 18, 82, 82), 3, 'a'),
           ('line', [(10, 84), (90, 84)], 'k', 5)],
 'progress': [('arc', (10, 10, 90, 90), 0, 360, 'l', 13), ('arc', (10, 10, 90, 90), -90, 160, 'a', 13),
              ('line', [(37, 51), (46, 60), (63, 42)], 'k', 7)],
 'quiz': [('rrect', (16, 12, 64, 88), 6, 'l'), ('line', [(26, 30), (54, 30)], 'k', 4), ('line', [(26, 44), (54, 44)], 'k', 4),
          ('line', [(26, 58), (44, 58)], 'k', 4)] + pencil(50, 90, 90, 32, 13),
 'target': [('ellipse', (12, 12, 88, 88), 'a'), ('ellipse', (25, 25, 75, 75), 'l'), ('ellipse', (37, 37, 63, 63), 'b'),
            ('ellipse', (46, 46, 54, 54), 'k'), ('line', [(50, 50), (90, 10)], 'k', 5),
            ('line', [(90, 10), (76, 10)], 'k', 5), ('line', [(90, 10), (90, 24)], 'k', 5)],
}

def wob_path(pts, seed, amp, closed=False):
    rnd = random.Random(seed); out = []
    seq = pts + ([pts[0]] if closed else [])
    for (x0, y0), (x1, y1) in zip(seq, seq[1:]):
        n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 4))
        for i in range(n):
            t = i / n; out.append((x0 + (x1 - x0) * t + rnd.uniform(-amp, amp), y0 + (y1 - y0) * t + rnd.uniform(-amp, amp)))
    out.append(seq[-1]); return out

def ell_pts(box, a0=0, a1=360, step=6):
    x0, y0, x1, y1 = box; cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    n = max(2, int(abs(a1 - a0) / step))
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def rrect_pts(box, r):
    x0, y0, x1, y1 = box; pts = []
    for (cx, cy, a) in [(x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)]:
        pts += [(cx + r * math.cos(math.radians(a + t)), cy + r * math.sin(math.radians(a + t))) for t in range(0, 91, 15)]
    return pts

def round_line(d, pts, col, w):
    d.line(pts, fill=col, width=int(w), joint='curve')
    for (x, y) in (pts[0], pts[-1]): d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=col)

def render_glyph(theme, name, px, role=None):
    """把图形画成 px×px 的透明图，风格由主题决定。"""
    t = TH[theme]; R = dict(t['role'], **(role or {})); st = t['style']
    img = Image.new('RGBA', (px, px), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    u = px / 100.0; P = lambda pts: [(x * u, y * u) for (x, y) in pts]; B = lambda b: [v * u for v in b]
    ow = {'print': 2.2, 'brutal': 4.6, 'mono': 3.6, 'sketch': 4.2}.get(st, 0) * u
    ink = {'print': R['k'], 'brutal': (10, 10, 10), 'mono': R['k']}.get(st)
    for i, op in enumerate(GLYPH[name]):
        kind = op[0]
        if st == 'sketch':
            col = R[op[-1]] if kind in ('poly', 'ellipse') else (R[op[3]] if kind == 'rrect' else (R[op[2]] if kind == 'line' else R[op[4]]))
            if kind == 'poly': pts = wob_path(op[1], i, 1.0, True)
            elif kind == 'ellipse': pts = wob_path(ell_pts(op[1], 0, 360), i, .9)
            elif kind == 'rrect': pts = wob_path(rrect_pts(op[1], op[2]), i, .9, True)
            elif kind == 'line': pts = wob_path(op[1], i, .8)
            else: pts = wob_path(ell_pts(op[1], op[2], op[3]), i, .8)
            if kind in ('poly', 'ellipse', 'rrect') and op[-1] in ('a', 'b', 'c'):
                fl = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(fl).polygon(P(pts), fill=col + (70,)); img.alpha_composite(fl); d = ImageDraw.Draw(img)
            wdt = (op[3] if kind == 'line' else (op[5] if kind == 'arc' else 4.2)) * u * (0.55 if kind == 'arc' and op[5] > 10 else 1)
            round_line(d, P(pts), col, wdt)
            continue
        if kind == 'poly':
            col = R[op[2]]
            if st == 'mono': d.polygon(P(op[1]), fill=col if op[2] == 'a' else None, outline=ink, width=int(ow))
            else: d.polygon(P(op[1]), fill=col, outline=ink, width=int(ow) if ink else 0)
        elif kind == 'ellipse':
            col = R[op[2]]
            if st == 'mono': d.ellipse(B(op[1]), fill=col if op[2] in ('a', 'k') else R['l'], outline=ink, width=int(ow))
            else: d.ellipse(B(op[1]), fill=col, outline=ink, width=int(ow) if ink else 0)
        elif kind == 'rrect':
            col = R[op[3]]
            if st == 'mono': d.rounded_rectangle(B(op[1]), op[2] * u, fill=col if op[3] == 'a' else R['l'], outline=ink, width=int(ow))
            else: d.rounded_rectangle(B(op[1]), op[2] * u, fill=col, outline=ink, width=int(ow) if ink else 0)
        elif kind == 'line':
            col = R[op[2]] if st != 'mono' else ink
            w = op[3] * u * (0.8 if st == 'mono' else 1)
            if st == 'brutal' and op[2] != 'k': round_line(d, P(op[1]), (10, 10, 10), w + 2 * ow)
            round_line(d, P(op[1]), col, w)
        elif kind == 'arc':
            box, a0, a1, rl, w = op[1], op[2], op[3], op[4], op[5] * u
            if st == 'mono':
                w = 3.6 * u
                if a1 - a0 >= 360: d.ellipse(B(box), outline=(154, 145, 127), width=int(w * .7)); continue
                col = ink; w = 7 * u
            else: col = R[rl]
            if st == 'brutal' and w > 10 * u:
                inner = [v + (ow if j < 2 else -ow) for j, v in enumerate(B(box))]
                if a1 - a0 >= 360: d.arc(B(box), a0, a1, fill=(10, 10, 10), width=int(w + 2 * ow))
                d.arc(inner, a0, a1, fill=col, width=int(w))
            else:
                d.arc(B(box), a0, a1, fill=col, width=int(w))
                if a1 - a0 < 360 and st in ('soft', 'sport', 'mono', 'print'):
                    cx, cy, r = (box[0] + box[2]) / 2 * u, (box[1] + box[3]) / 2 * u, (box[2] - box[0]) / 2 * u - w / 2
                    for a in (a0, a1): x, y = cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)); d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=col)
    if st == 'soft':  # 柔和投影 + 高光
        a = img.split()[3]; sh = Image.new('RGBA', img.size, (90, 70, 40, 0)); sh.putalpha(a.point(lambda v: v * 70 // 255))
        sh = sh.filter(ImageFilter.GaussianBlur(3 * u)); base = Image.new('RGBA', img.size, (0, 0, 0, 0)); base.alpha_composite(sh, (0, int(3 * u))); base.alpha_composite(img); img = base
    if st == 'brutal':  # 硬阴影
        a = img.split()[3]; sh = Image.new('RGBA', img.size, (10, 10, 10, 0)); sh.putalpha(a)
        base = Image.new('RGBA', img.size, (0, 0, 0, 0)); base.alpha_composite(sh, (int(3 * u), int(3 * u))); base.alpha_composite(img); img = base
    return img

def glyph(theme, name, px, role=None):
    return render_glyph(theme, name, px * 2, role).resize((px, px), Image.LANCZOS)

# ---------- 看板图标（256×256，底色=所在面） ----------
ICON_SURFACE = dict(megaphone='tile', stats='tile', quiz='tile', progress='sheet')
SPORT_ON_GREEN = dict(a=(255, 255, 255), b=(226, 132, 172), c=(255, 255, 255), l=(170, 205, 146), k=(255, 255, 255))
SPORT_ON_PINK = dict(a=(102, 145, 76), b=(255, 255, 255), c=(255, 255, 255), l=(255, 255, 255), k=(47, 66, 36))

def board_icon(theme, name, N=1024):
    t = TH[theme]; st = t['style']; bg = t['surface'][ICON_SURFACE[name]]; tc = t['tiles'][name]
    im = Image.new('RGBA', (N, N), bg + (255,)); d = ImageDraw.Draw(im); m = 40; role = None
    if st == 'soft':
        tile = Image.new('RGBA', (N, N), (0, 0, 0, 0)); grad = Image.new('RGBA', (N, N))
        for y in range(N):
            f = y / N; grad.paste(tuple(int(tc[0][i] * (1 - f) + tc[1][i] * f) for i in range(3)) + (255,), (0, y, N, y + 1))
        mask = Image.new('L', (N, N), 0); ImageDraw.Draw(mask).rounded_rectangle([m, m, N - m, N - m], 230, fill=255)
        sh = Image.new('RGBA', (N, N), (120, 90, 60, 0)); sh.putalpha(mask.point(lambda v: v * 50 // 255)); sh = sh.filter(ImageFilter.GaussianBlur(26))
        im.alpha_composite(sh, (0, 18)); im.paste(grad, (0, 0), mask)
    elif st == 'print':
        d.rounded_rectangle([m, m, N - m, N - m], 150, fill=tc, outline=TH[theme]['role']['a'], width=14)
    elif st == 'brutal':
        d.rounded_rectangle([m + 36, m + 36, N - m + 4, N - m + 4], 60, fill=(10, 10, 10))
        d.rounded_rectangle([m, m, N - m - 32, N - m - 32], 60, fill=tc, outline=(10, 10, 10), width=36)
    elif st == 'sketch':
        d.rounded_rectangle([m + 10, m + 10, N - m - 10, N - m - 10], 190, fill=tc)
        round_line(d, wob_path(rrect_pts((m + 10, m + 10, N - m - 10, N - m - 10), 190), 9, 6, True), TH[theme]['role']['a'], 22)
    elif st == 'sport':
        d.rounded_rectangle([m, m, N - m, N - m], 40, fill=tc)
        stripe = (255, 255, 255, 70); ov = Image.new('RGBA', (N, N), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        od.polygon([(N * .62, m), (N * .78, m), (N * .38, N - m), (N * .22, N - m)], fill=stripe)
        mask = Image.new('L', (N, N), 0); ImageDraw.Draw(mask).rounded_rectangle([m, m, N - m, N - m], 40, fill=255)
        im.paste(Image.alpha_composite(im, ov), (0, 0), mask)
        role = SPORT_ON_GREEN if tc == TH[theme]['role']['a'] else SPORT_ON_PINK
    elif st == 'mono':
        d.rounded_rectangle([m, m, N - m, N - m], 140, fill=tc, outline=(154, 145, 127), width=12)
    g = render_glyph(theme, name, int(N * .62), role)
    off = (N - g.width) // 2 - (16 if st == 'brutal' else 0)
    im.alpha_composite(g, (off, off))
    return im.convert('RGB').resize((256, 256), Image.LANCZOS)

# ---------- 海报通用件 ----------
def blobs(base, specs, blur=110):
    layer = Image.new('RGBA', (W, H), base + (255,)); d = ImageDraw.Draw(layer)
    for (cx, cy, rx, ry, col, a) in specs: d.ellipse(s(cx - rx, cy - ry, cx + rx, cy + ry), fill=col + (a,))
    return layer.filter(ImageFilter.GaussianBlur(blur * S))

def paste_rotated(canvas, card, cx, cy, angle, shadow=(0, 0, 0, 70), soff=(0, 18), sblur=26, hard=False):
    rot = card.rotate(angle, resample=Image.BICUBIC, expand=True)
    x, y = int(cx * S - rot.width / 2), int(cy * S - rot.height / 2)
    if shadow:
        pad = 0 if hard else sblur * S * 3
        a = Image.new('L', (rot.width + 2 * pad, rot.height + 2 * pad), 0); a.paste(rot.split()[3], (pad, pad))
        sh = Image.new('RGBA', a.size, shadow[:3] + (0,)); sh.putalpha(a.point(lambda v: v * shadow[3] // 255))
        if not hard: sh = sh.filter(ImageFilter.GaussianBlur(sblur * S))
        big = Image.new('RGBA', canvas.size, (0, 0, 0, 0)); big.paste(sh, (x - pad + soff[0] * S, y - pad + soff[1] * S)); canvas.alpha_composite(big)
    canvas.alpha_composite(rot, (x, y))

def rounded_card(w, h, r, fill, outline=None, ow=0):
    im = Image.new('RGBA', (w * S + 8, h * S + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([4, 4, 4 + w * S, 4 + h * S], r * S, fill=fill, outline=outline, width=ow * S)
    return im, d

def glass_tile(canvas, box, r, tint, alpha=120, edge=(255, 255, 255, 170)):
    x0, y0, x1, y1 = [v * S for v in box]
    region = canvas.crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(18 * S))
    mask = Image.new('L', region.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, region.width - 1, region.height - 1], r * S, fill=255)
    region = Image.alpha_composite(region, Image.new('RGBA', region.size, tint + (alpha,))); canvas.paste(region, (x0, y0), mask)
    ImageDraw.Draw(canvas).rounded_rectangle([x0, y0, x1, y1], r * S, outline=edge, width=3 * S)

def put_glyph(canvas, theme, name, cx, cy, size, role=None):
    g = render_glyph(theme, name, int(size * S), role); canvas.alpha_composite(g, (int(cx * S - g.width / 2), int(cy * S - g.height / 2)))

def wobble(d, pts, col, width, seed, amp=3.5):
    round_line(d, [(x * S, y * S) for x, y in wob_path(pts, seed, amp * .5)], col, width * S)

def sparkle(d, x, y, r, col):
    d.polygon(s(x, y - r, x + r * .28, y - r * .28, x + r, y, x + r * .28, y + r * .28, x, y + r, x - r * .28, y + r * .28, x - r, y, x - r * .28, y - r * .28), fill=col)

def ticket(w, h, fill, title, sub, tf, sf, ink, sub_col, pill, pill_col, pill_text, pf, outline=None, ow=0, sub_dy=0, r=40):
    card, d = rounded_card(w, h, r, fill, outline, ow)
    d.text((54 * S, 62 * S), title, font=tf, fill=ink); d.text((56 * S, (62 + 98 + sub_dy) * S), sub, font=sf, fill=sub_col)
    pw = d.textlength(pill, font=pf) / S + 56
    d.rounded_rectangle(s(w - pw - 40, 58, w - 40, 58 + 64), min(32, r) * S, fill=pill_col)
    d.text(((w - 40 - pw / 2) * S, (58 + 32) * S), pill, font=pf, fill=pill_text, anchor='mm')
    return card

# ---------- 六张海报 ----------
def wellness():
    cream, ink, muted, sage, yellow, blush = (247, 241, 227), (39, 48, 30), (116, 108, 91), (102, 114, 66), (243, 217, 95), (234, 180, 202)
    c = blobs(cream, [(420, 470, 330, 170, yellow, 200), (1050, 400, 360, 210, blush, 210), (1340, 90, 230, 150, (196, 206, 160), 190)])
    d = ImageDraw.Draw(c)
    for i in range(7): d.ellipse(s(110 + i * 46 - 14, 506, 110 + i * 46 + 14, 534), fill=sage if i < 5 else (yellow if i == 5 else (231, 220, 201)))
    paste_rotated(c, ticket(600, 250, (255, 250, 240, 255), '市场营销', '第 3 章 · 目标市场', font(HEI, 78), font(HEI, 40), ink, muted, '测验', yellow, ink, font(HEI, 34)), 520, 265, 6, shadow=(90, 80, 50, 70))
    glass_tile(c, (930, 260, 1400, 450), 36, (255, 246, 250))
    put_glyph(c, 'wellness-planner', 'target', 1022, 355, 132)
    d = ImageDraw.Draw(c); d.text((1110 * S, 355 * S), '目标人群', font=font(HEI, 50), fill=ink, anchor='lm')
    sparkle(d, 1150, 200, 20, (255, 255, 255)); sparkle(d, 860, 120, 13, yellow)
    return c

def forest():
    paper, ink, forest_, pink, sagel = (239, 231, 212), (26, 26, 23), (46, 74, 42), (232, 156, 177), (150, 176, 132)
    c = blobs(paper, [(1180, 330, 380, 240, pink, 200), (420, 470, 360, 150, sagel, 150), (300, 60, 240, 110, (255, 250, 236), 220)])
    d = ImageDraw.Draw(c)
    d.text((70 * S, 40 * S), 'STUDY NOTES', font=font(DIDOT, 42, 2), fill=forest_)
    d.text((1470 * S, 62 * S), 'Vol.03 — Marketing', font=font(DIDOT, 30, 1), fill=forest_, anchor='rm'); d.line(s(70, 98, 1470, 98), fill=forest_, width=2 * S)
    paste_rotated(c, ticket(620, 250, (250, 245, 232, 255), '市场营销', '第 3 章 · 目标市场', font(SONG, 84, 0), font(SONG, 40, 6), ink, forest_, '测验', forest_, paper, font(SONG, 34, 1)), 520, 330, 5, shadow=(40, 50, 30, 80))
    glass_tile(c, (930, 290, 1400, 480), 36, (252, 236, 240))
    put_glyph(c, 'editorial-forest', 'stats', 1025, 385, 130)
    d = ImageDraw.Draw(c); d.text((1110 * S, 385 * S), '统计学', font=font(SONG, 56, 1), fill=ink, anchor='lm')
    sparkle(d, 1300, 170, 18, (255, 252, 240))
    return c

def neogrid():
    body, ink, lime, white, grid = (236, 236, 232), (10, 10, 10), (230, 255, 61), (250, 250, 246), (214, 214, 208)
    c = Image.new('RGBA', (W, H), body + (255,)); d = ImageDraw.Draw(c)
    for x in range(0, 1540, 55): d.line(s(x, 0, x, 580), fill=grid, width=2 * S)
    for y in range(0, 580, 55): d.line(s(0, y, 1540, y), fill=grid, width=2 * S)
    d.text((48 * S, 300 * S), '03', font=font(AVN, 330, 8), fill=ink, anchor='lm')
    paste_rotated(c, ticket(620, 250, white + (255,), '市场营销', '第 3 章 · 目标市场', font(HEI, 80), font(HEI, 40), ink, (90, 90, 86), '测验', lime, ink, font(HEI, 34), outline=ink, ow=5), 860, 250, -4, shadow=(10, 10, 10, 255), soff=(14, 14), hard=True)
    tile, td = rounded_card(400, 150, 24, lime + (255,), ink, 5)
    g = render_glyph('neo-grid-bold', 'stats', 124 * S); tile.alpha_composite(g, (22 * S, 14 * S))
    td.text((170 * S, 78 * S), '统计学', font=font(HEI, 52), fill=ink, anchor='lm')
    paste_rotated(c, tile, 1260, 450, 5, shadow=(10, 10, 10, 255), soff=(12, 12), hard=True)
    d = ImageDraw.Draw(c); d.rectangle(s(60, 470, 330, 520), fill=ink); d.text((195 * S, 495 * S), 'MARKETING', font=font(AVN, 30, 2), fill=lime, anchor='mm')
    return c

def hdark():
    bg, panel, ink, muted, lav, orange, yellow = (5, 6, 10), (20, 23, 34), (248, 248, 248), (190, 190, 198), (161, 146, 249), (252, 117, 61), (255, 235, 128)
    c = blobs(bg, [(1150, 300, 330, 210, lav, 90), (420, 460, 330, 140, orange, 60), (1400, 80, 200, 120, yellow, 40)], blur=120)
    d = ImageDraw.Draw(c); d.text((70 * S, 44 * S), 'Chapter 03', font=font(CHALK, 40, 1), fill=lav)
    card = ticket(620, 250, panel + (255,), '市场营销', '第 3 章 · 目标市场', font(HEI, 80), font(HEI, 40), ink, muted, '测验', yellow, (0, 0, 0), font(HEI, 34), outline=(60, 64, 84), ow=2, sub_dy=22)
    wobble(ImageDraw.Draw(card), [(58, 166), (372, 160)], yellow, 8, 7)
    paste_rotated(c, card, 500, 320, 5, shadow=(0, 0, 0, 160))
    glass_tile(c, (900, 140, 1420, 470), 40, (40, 36, 70), alpha=150, edge=(161, 146, 249, 160))
    put_glyph(c, 'handdrawn-dark', 'target', 1050, 305, 230)
    d = ImageDraw.Draw(c); d.text((1190 * S, 280 * S), '目标', font=font(HEI, 54), fill=ink, anchor='lm'); d.text((1190 * S, 345 * S), '人群', font=font(HEI, 54), fill=ink, anchor='lm')
    for (x, y, r) in [(860, 110, 16), (1460, 500, 14), (820, 520, 11)]:
        wobble(d, [(x - r, y), (x + r, y)], yellow, 4, x); wobble(d, [(x, y - r), (x, y + r)], yellow, 4, y)
    return c

def court():
    cream, green, pink, ink, white = (242, 239, 230), (102, 145, 76), (226, 132, 172), (47, 66, 36), (255, 255, 255)
    c = Image.new('RGBA', (W, H), cream + (255,)); d = ImageDraw.Draw(c)
    d.polygon(s(640, 0, 1540, 0, 1540, 580, 520, 580), fill=green)              # 球场色块
    for (a, b) in [((700, 60), (1480, 60)), ((640, 520), (1480, 520)), ((1480, 60), (1480, 520)), ((1060, 60), (1030, 520)), ((880, 290), (1480, 290))]:
        d.line(s(*a, *b), fill=(255, 255, 255, 255), width=5 * S)
    d.text((40 * S, 150 * S), '03', font=font(AVN, 250, 9), fill=pink, anchor='lm')
    for i in range(3): d.line(s(330 + i * 30, 70, 270 + i * 30, 230), fill=pink, width=8 * S)   # 速度线
    card = ticket(620, 250, white + (255,), '市场营销', '第 3 章 · 目标市场', font(HEI, 80), font(HEI, 40), ink, green, '测验', pink, white, font(HEI, 34), outline=green, ow=4, r=8)
    paste_rotated(c, card, 520, 380, -3, shadow=(47, 66, 36, 60), soff=(0, 12), sblur=14)
    tile, td = rounded_card(360, 170, 8, pink + (255,))
    g = render_glyph('court-press', 'target', 136 * S, SPORT_ON_PINK); tile.alpha_composite(g, (18 * S, 18 * S))
    td.text((170 * S, 88 * S), '目标人群', font=font(HEI, 44), fill=white, anchor='lm')
    paste_rotated(c, tile, 1270, 175, 4, shadow=(30, 50, 20, 90), soff=(0, 10), sblur=12)
    d = ImageDraw.Draw(c); d.text((1480 * S, 470 * S), 'WEEK 3 · MARKETING', font=font(AVN, 30, 9), fill=white, anchor='rm')
    return c

def macchiato():
    almond, panel, ink, muted, taupe, latte = (237, 231, 221), (245, 241, 234), (37, 33, 27), (110, 101, 88), (154, 145, 127), (214, 200, 178)
    c = blobs(almond, [(1200, 160, 380, 200, (226, 214, 194), 200), (300, 480, 360, 160, (244, 239, 230), 220)], blur=90)
    rnd = random.Random(3); noise = Image.new('RGBA', (W, H), (0, 0, 0, 0)); nd = ImageDraw.Draw(noise)
    for _ in range(9000):
        x, y = rnd.randrange(W), rnd.randrange(H); nd.point((x, y), fill=(90, 70, 50, rnd.randrange(10, 28)))
    c.alpha_composite(noise); d = ImageDraw.Draw(c)
    cup = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cd = ImageDraw.Draw(cup)  # 淡淡的杯印，只留两段弧
    cd.arc(s(1290, 40, 1530, 280), 200, 470, fill=(150, 118, 80, 46), width=5 * S); cd.arc(s(1298, 48, 1522, 272), 230, 380, fill=(150, 118, 80, 26), width=3 * S)
    c.alpha_composite(cup.filter(ImageFilter.GaussianBlur(1.2 * S)))
    d.text((70 * S, 52 * S), 'STUDY NOTES  ·  No. 03', font=font(AVN, 28, 5), fill=muted)
    d.line(s(70, 100, 640, 100), fill=taupe, width=2 * S)
    card = ticket(620, 250, panel + (255,), '市场营销', '第 3 章 · 目标市场', font(SONG, 82, 1), font(SONG, 40, 6), ink, muted, '测验', ink, almond, font(HEI, 32), outline=taupe, ow=2, r=14)
    paste_rotated(c, card, 470, 330, 0, shadow=(90, 70, 50, 45), soff=(0, 14), sblur=22)
    tile, td = rounded_card(400, 190, 14, almond + (255,), taupe, 2)
    g = render_glyph('macchiato', 'quiz', 140 * S); tile.alpha_composite(g, (24 * S, 26 * S))
    td.text((180 * S, 96 * S), '随堂测验', font=font(SONG, 44, 1), fill=ink, anchor='lm')
    paste_rotated(c, tile, 1180, 330, 0, shadow=(90, 70, 50, 40), soff=(0, 10), sblur=18)
    d = ImageDraw.Draw(c); d.text((1470 * S, 530 * S), 'almond & espresso', font=font(DIDOT, 26, 1), fill=taupe, anchor='rm')
    return c

POSTERS = [('wellness-planner', wellness), ('editorial-forest', forest), ('neo-grid-bold', neogrid), ('handdrawn-dark', hdark), ('court-press', court), ('macchiato', macchiato)]
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[2:] or [n for n, _ in POSTERS]
    for n, fn in POSTERS:
        if n not in only: continue
        fn().convert('RGB').resize((1540, 580), Image.LANCZOS).save(f'{OUT}/{n}.png', optimize=True)
        for ic in ('megaphone', 'stats', 'progress', 'quiz'):
            board_icon(n, ic).save(f'{OUT}/{n}-icon-{ic}.png', optimize=True)
        print(n, 'ok')
