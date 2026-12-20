#!/usr/bin/env python3
"""render.py — renders the promo film offline, frame by frame, and writes the MP4.

Python 3 standard library only. Needs a Firefox with WebCodecs H.264 encoding (it is used
headless, with its own temporary profile; nothing is downloaded). Each frame is a pure function
of time, drawn on a canvas, encoded by Firefox's VideoEncoder and streamed to disk in resumable
segments; the MP4 is then written by mux.py.

  python3 render.py                 # full render -> board-themes-30-promo.mp4 and poster.jpg
  python3 render.py --shots 08-interact,11-wall   # re-render only these shots, then rewrite the MP4
  python3 render.py --size 960x540 --out animatic.mp4          # low-res pass, same timing, with sound
  python3 render.py --range 17 24 --out sample.mp4            # an excerpt at full quality (silent)
  python3 render.py --still 12.5 out.jpg
  python3 render.py --sheet out.jpg 4 480 1.0 2.0 3.0 ...     # contact sheet: cols, tile width, times
Options: --work DIR (scratch space, default ./.work)  --firefox PATH  --bitrate BPS  --fps N  --fresh

The film is encoded shot by shot (one file per shot in the work dir), so an interrupted run resumes
at the first missing shot, and a change to one shot only needs that shot rendered again as long as
its length is unchanged. Sound: MP3 through the system libmp3lame if it is installed (plays
everywhere); otherwise Opus from Firefox, written to a second file.
"""
import base64, json, os, shutil, socket, struct, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
THEMES_DIR = os.path.dirname(HERE)
W, H, FPS = 1920, 1080, 30
NAME = 'board-themes-30-promo'


def make_data(out):
    """themes.json, the 30 card JSON files and art/ -> data.js (single source of truth stays in ../)."""
    T = json.load(open(os.path.join(THEMES_DIR, 'themes.json'), encoding='utf-8'))
    cards = {t['id']: json.load(open(os.path.join(THEMES_DIR, t['id'] + '.json'), encoding='utf-8')) for t in T['themes']}
    art = {}
    for t in T['themes']:
        names = [('cover', t['id'] + '.png')] + [(n, '%s-icon-%s.png' % (t['id'], n)) for n in ('megaphone', 'stats', 'progress', 'quiz')]
        for k, fn in names:
            art[t['id'] + '/' + k] = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(THEMES_DIR, 'art', fn), 'rb').read()).decode()
    with open(out, 'w', encoding='utf-8') as f:
        f.write('const THEMES=' + json.dumps(T, ensure_ascii=False, sort_keys=True) + ';\nconst CARDS=' + json.dumps(cards, ensure_ascii=False, sort_keys=True)
                + ';\nconst ART=' + json.dumps(art, sort_keys=True) + ';\n')


class Browser:
    """Headless Firefox with a throwaway profile, driven over the Marionette socket."""
    def __init__(self, work, firefox):
        self.profile = os.path.join(work, 'profile')
        if os.path.exists(self.profile): shutil.rmtree(self.profile)
        os.makedirs(self.profile)
        s = socket.socket(); s.bind(('127.0.0.1', 0)); self.port = s.getsockname()[1]; s.close()
        prefs = {'marionette.port': self.port, 'browser.shell.checkDefaultBrowser': False, 'app.update.enabled': False,
                 'toolkit.telemetry.enabled': False, 'datareporting.policy.dataSubmissionEnabled': False,
                 'browser.aboutwelcome.enabled': False, 'network.captive-portal-service.enabled': False,
                 'network.connectivity-service.enabled': False, 'extensions.update.enabled': False,
                 'media.gmp-manager.updateEnabled': False, 'media.gmp-gmpopenh264.autoupdate': False,
                 'services.settings.server': 'http://127.0.0.1:9/none', 'browser.newtabpage.enabled': False,
                 'dom.ipc.processCount': 1, 'fission.autostart': False, 'dom.max_script_run_time': 0}
        with open(os.path.join(self.profile, 'user.js'), 'w') as f:
            for k, v in prefs.items(): f.write('user_pref(%s, %s);\n' % (json.dumps(k), json.dumps(v)))
        self.proc = subprocess.Popen([firefox, '--headless', '--no-remote', '--marionette', '-profile', self.profile, 'about:blank'],
                                     stdout=open(os.path.join(work, 'firefox.log'), 'w'), stderr=subprocess.STDOUT, start_new_session=True)
        open(os.path.join(work, 'firefox.pid'), 'w').write(str(self.proc.pid))
        t0 = time.time()
        while True:
            try: self.s = socket.create_connection(('127.0.0.1', self.port), timeout=5); break
            except OSError:
                if time.time() - t0 > 60: raise
                time.sleep(0.5)
        self.s.settimeout(600); self.buf = b''; self.id = 0; self._recv()
        self.cmd('WebDriver:NewSession', {'capabilities': {}}); self.cmd('WebDriver:SetTimeouts', {'script': 580000})

    def _recv(self):
        while b':' not in self.buf:
            d = self.s.recv(65536)
            if not d: raise EOFError('browser went away')
            self.buf += d
        n, rest = self.buf.split(b':', 1); n = int(n)
        while len(rest) < n:
            d = self.s.recv(1 << 20)
            if not d: raise EOFError('browser went away')
            rest += d
        self.buf = rest[n:]
        return json.loads(rest[:n])

    def cmd(self, name, params=None):
        self.id += 1
        m = json.dumps([0, self.id, name, params or {}]).encode()
        self.s.sendall(str(len(m)).encode() + b':' + m)
        r = self._recv()
        if r[2]: raise RuntimeError(json.dumps(r[2])[:2000])
        return r[3]

    def js(self, script, args=None): return self.cmd('WebDriver:ExecuteScript', {'script': script, 'args': args or [], 'newSandbox': False}).get('value')

    def call(self, expr, args=None):
        """await a page promise"""
        r = self.cmd('WebDriver:ExecuteAsyncScript', {'script': 'const d=arguments[arguments.length-1];Promise.resolve().then(()=>%s).then(v=>d({v:v}),e=>d({e:String(e&&e.stack||e)}))' % expr, 'args': args or [], 'newSandbox': False}).get('value')
        if 'e' in r: raise RuntimeError(r['e'])
        return r['v']

    def close(self):
        try: os.killpg(self.proc.pid, 15)  # only the process group started here
        except ProcessLookupError: pass
        try: self.proc.wait(10)
        except Exception: pass


def open_page(work, firefox):
    page = os.path.join(work, 'page')
    if os.path.exists(page): shutil.rmtree(page)
    shutil.copytree(SRC, page)
    make_data(os.path.join(page, 'data.js'))
    b = Browser(work, firefox)
    b.cmd('WebDriver:Navigate', {'url': 'file://' + page + '/film.html'})
    b.call('RenderPage.init()')
    return b


def read_segment(path, fps):
    out, d, p = [], open(path, 'rb').read(), 0
    while p < len(d):
        ts, key, n = struct.unpack('<qBI', d[p:p + 13]); p += 13
        out.append((round(ts * fps / 1e6), key, d[p:p + n])); p += n
    return out


def main(argv):
    opt = {'work': os.path.join(HERE, '.work'), 'firefox': shutil.which('firefox') or 'firefox', 'bitrate': 0, 'fps': FPS, 'size': '%dx%d' % (W, H), 'out': '', 'range': None, 'shots': ''}
    rest, i = [], 0
    while i < len(argv):
        a = argv[i]
        if a in ('--work', '--firefox', '--bitrate', '--fps', '--size', '--out', '--shots'): opt[a[2:]] = argv[i + 1]; i += 2
        elif a == '--range': opt['range'] = (float(argv[i + 1]), float(argv[i + 2])); i += 3
        else: rest.append(a); i += 1
    w, h = [int(v) for v in opt['size'].split('x')]; fps = int(opt['fps']); full_job = (w, h, fps) == (W, H, FPS) and not opt['range'] and not opt['out']
    bitrate = int(opt['bitrate']) or (4000000 if w >= 1920 else 1500000)
    tag = 'seg_' if full_job else 'x%d_%d_%s_' % (w, fps, 'all' if not opt['range'] else '%g_%g' % opt['range'])
    work = os.path.abspath(opt['work']); os.makedirs(work, exist_ok=True)
    if '--fresh' in rest:
        for f in os.listdir(work):
            if f.startswith((tag, 'audio')): os.remove(os.path.join(work, f))
    b = open_page(work, opt['firefox'])
    try:
        if '--still' in rest:
            j = rest.index('--still'); open(rest[j + 2], 'wb').write(base64.b64decode(b.call('RenderPage.still(arguments[0],0.92)', [float(rest[j + 1])]))); return
        if '--sheet' in rest:
            j = rest.index('--sheet'); times = [float(x) for x in rest[j + 4:]]
            open(rest[j + 1], 'wb').write(base64.b64decode(b.call('RenderPage.sheet(arguments[0],arguments[1],arguments[2])', [times, int(rest[j + 2]), int(rest[j + 3])]))); return
        if '--board' in rest:  # --board out.jpg cols width items.json
            j = rest.index('--board'); items = json.load(open(rest[j + 4], encoding='utf-8'))
            open(rest[j + 1], 'wb').write(base64.b64decode(b.call('RenderPage.board(arguments[0],arguments[1],arguments[2])', [items, int(rest[j + 2]), int(rest[j + 3])]))); return
        if '--cues' in rest: print(json.dumps(b.js('return Film.cues()'))); return
        dur = b.js('return Film.duration'); total = round(dur * fps); first = 0
        if opt['range']: first, total = round(opt['range'][0] * fps), round(min(dur, opt['range'][1]) * fps)
        cfg = {'codec': 'avc1.640028', 'width': w, 'height': h, 'bitrate': bitrate, 'framerate': fps, 'avc': {'format': 'avc'}, 'latencyMode': 'quality'}
        sup = b.call('VideoEncoder.isConfigSupported(arguments[0]).then(r=>r.supported)', [cfg])
        if not sup: raise SystemExit('this Firefox cannot encode H.264 with WebCodecs; nothing was written')
        # one segment per shot, clipped to the requested range
        segs = []
        for sh in b.js('return Film.shots()'):
            f0, f1 = max(first, round(sh['t0'] * fps)), min(total, round(sh['t1'] * fps))
            if f1 > f0: segs.append((sh['id'], f0, f1))
        redo = [x for x in opt['shots'].split(',') if x]
        t00 = time.time()
        for sid, f0, f1 in segs:
            name = os.path.join(work, tag + sid)
            if os.path.exists(name + '.json'):
                meta = json.load(open(name + '.json'))
                if (meta['f0'], meta['f1']) == (f0, f1) and sid not in redo: continue
                os.remove(name + '.json')
            if b is None: b = open_page(work, opt['firefox'])
            b.js('return RenderPage.encode(arguments[0],arguments[1],arguments[2],arguments[3])', [f0, f1, cfg, fps])
            desc, count = None, 0
            with open(name + '.part', 'wb') as f:
                while True:
                    r = b.js('return RenderPage.take()')
                    if r['err']: raise RuntimeError(r['err'])
                    for ts, key, data in r['chunks']:
                        raw = base64.b64decode(data); f.write(struct.pack('<qBI', ts, key, len(raw))); f.write(raw); count += 1
                    desc = r['desc'] or desc
                    if r['done'] and not r['chunks']: break
                    time.sleep(0.25)
            assert count == f1 - f0, (count, f0, f1)
            os.rename(name + '.part', name + '.bin'); json.dump({'desc': desc, 'f0': f0, 'f1': f1}, open(name + '.json', 'w'))
            print('shot %s  frames %d-%d  %.0fs elapsed' % (sid, f0, f1, time.time() - t00), flush=True)
            errs = b.js('return RenderPage.errors')
            if errs: raise RuntimeError('page errors: %s' % errs)
            b.close(); b = None  # a fresh browser per shot keeps memory flat
        if b is None: b = open_page(work, opt['firefox'])
        cues = json.dumps(b.js('return Film.cues()'), sort_keys=True)
        cached = os.path.join(work, 'audio.json')
        if not (os.path.exists(cached) and json.load(open(cached)).get('cues') == cues):
            pcm, i0, peak = b'', 0, 0
            while True:
                r = b.call('RenderPage.pcm(arguments[0],arguments[1])', [i0, 480000]); d = base64.b64decode(r['data']); pcm += d; i0 += len(d) // 4; peak = r['peak']
                if i0 >= r['total']: break
            open(os.path.join(work, 'audio.pcm'), 'wb').write(pcm)
            a = b.call('RenderPage.audio()')
            if a['err']: raise RuntimeError(a['err'])
            json.dump({'cues': cues, 'opus': [p[2] for p in a['packets']], 'peak': peak, 'rms': a['rms']}, open(cached, 'w'))
            print('audio: %.1f s, peak %.3f' % (len(pcm) / 4 / 48000, peak), flush=True)
        if full_job:
            poster_t = b.js('return Film.T.still + 0.7')
            open(os.path.join(HERE, 'poster.jpg'), 'wb').write(base64.b64decode(b.call('RenderPage.still(arguments[0],0.93)', [poster_t])))
    finally:
        if b is not None: b.close()
    # mux
    sys.path.insert(0, HERE); import mux
    video, desc = [], None
    for sid, f0, f1 in segs:
        name = os.path.join(work, tag + sid); meta = json.load(open(name + '.json'))
        d = base64.b64decode(meta['desc']); assert desc in (None, d), 'encoder parameters changed between shots'; desc = d
        video += [(p - first, k, data) for p, k, data in read_segment(name + '.bin', fps)]
    assert sorted(v[0] for v in video) == list(range(total - first)), 'missing or duplicated frames'
    a = json.load(open(os.path.join(work, 'audio.json')))
    opus = {'codec': 'opus', 'packets': [base64.b64decode(p) for p in a['opus']], 'samples_per_packet': 960, 'preskip': 312, 'channels': 2}
    mp3 = mp3_encode(open(os.path.join(work, 'audio.pcm'), 'rb').read())
    out = os.path.join(HERE, NAME + '.mp4') if full_job else os.path.abspath(opt['out'])
    if opt['range']: res = {'video': mux.write_mp4(out, video, w, h, fps, desc)}
    elif mp3: res = {'video+mp3': mux.write_mp4(out, video, w, h, fps, desc, mp3)}
    else:
        res = {'video only': mux.write_mp4(out, video, w, h, fps, desc), 'video+opus': mux.write_mp4(out[:-4] + '-sound.mp4', video, w, h, fps, desc, opus)}
    print(json.dumps(res))


def mp3_encode(pcm, kbps=192):
    """16-bit interleaved stereo 48 kHz -> list of MP3 frames, using the system libmp3lame through ctypes. None if it is not installed."""
    import ctypes, ctypes.util
    lib = ctypes.util.find_library('mp3lame')
    if not lib: return None
    L = ctypes.CDLL(lib)
    L.lame_init.restype = ctypes.c_void_p
    for fn in ('lame_set_in_samplerate', 'lame_set_out_samplerate', 'lame_set_num_channels', 'lame_set_brate', 'lame_set_quality', 'lame_set_bWriteVbrTag', 'lame_set_mode'):
        getattr(L, fn).argtypes = [ctypes.c_void_p, ctypes.c_int]
    L.lame_init_params.argtypes = [ctypes.c_void_p]; L.lame_close.argtypes = [ctypes.c_void_p]
    L.lame_encode_buffer_interleaved.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int, ctypes.c_char_p, ctypes.c_int]
    L.lame_encode_flush.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
    g = L.lame_init()
    L.lame_set_in_samplerate(g, 48000); L.lame_set_out_samplerate(g, 48000); L.lame_set_num_channels(g, 2); L.lame_set_mode(g, 1)
    L.lame_set_brate(g, kbps); L.lame_set_quality(g, 2); L.lame_set_bWriteVbrTag(g, 0)
    if L.lame_init_params(g) < 0: return None
    out, buf, step = b'', ctypes.create_string_buffer(1 << 20), 48000 * 4
    for i in range(0, len(pcm), step):
        chunk = pcm[i:i + step]; n = L.lame_encode_buffer_interleaved(g, chunk, len(chunk) // 4, buf, len(buf))
        if n < 0: return None
        out += buf.raw[:n]
    n = L.lame_encode_flush(g, buf, len(buf)); out += buf.raw[:n]; L.lame_close(g)
    frames, p = [], 0
    while p + 4 <= len(out):  # split on frame headers: MPEG-1 Layer III, constant bitrate
        assert out[p] == 0xFF and (out[p + 1] & 0xE0) == 0xE0, 'lost MP3 frame sync'
        pad = (out[p + 2] >> 1) & 1; n = 144 * kbps * 1000 // 48000 + pad
        frames.append(out[p:p + n]); p += n
    return {'codec': 'mp3', 'packets': frames, 'samples_per_packet': 1152, 'preskip': 1105, 'channels': 2, 'bitrate': kbps * 1000}


if __name__ == '__main__':
    main(sys.argv[1:])
