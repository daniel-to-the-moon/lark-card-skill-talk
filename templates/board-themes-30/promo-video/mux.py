"""mux.py — minimal ISO-BMFF (MP4) writer, python3 stdlib only.

Video: H.264 access units (length-prefixed NALs, decode order, B-frames allowed).
Audio (optional): MP3 frames or Opus packets, 48 kHz. moov is written before mdat so the file can start playing while loading.
"""
import struct


def box(kind, *payload):
    data = b''.join(payload)
    return struct.pack('>I4s', 8 + len(data), kind) + data


def full(kind, version, flags, *payload):
    return box(kind, struct.pack('>I', (version << 24) | flags), *payload)


MATRIX = struct.pack('>9I', 0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)


def _avcc(desc):
    """Rebuild a strict avcC from the encoder's description (some encoders leave reserved bits clear)."""
    profile, compat, level = desc[1], desc[2], desc[3]
    pos = 5
    nsps = desc[pos] & 0x1F; pos += 1
    sps = []
    for _ in range(nsps):
        n = struct.unpack('>H', desc[pos:pos + 2])[0]; sps.append(desc[pos + 2:pos + 2 + n]); pos += 2 + n
    npps = desc[pos]; pos += 1
    pps = []
    for _ in range(npps):
        n = struct.unpack('>H', desc[pos:pos + 2])[0]; pps.append(desc[pos + 2:pos + 2 + n]); pos += 2 + n
    # Firefox's WebCodecs encoder can repeat the NAL header byte (67 67 64 .. / 68 68 ..). Players that
    # configure the decoder from avcC then find no usable picture and play the sound only.
    head = bytes([profile, compat, level])
    if any(s[1:4] != head and s[0] == s[1] and s[2:5] == head for s in sps):
        sps = [s[1:] if s[0] == s[1] and s[2:5] == head else s for s in sps]
        pps = [p[1:] if p[0] == p[1] else p for p in pps]
    if not sps or not pps or any(s[0] & 0x1F != 7 or s[1:4] != head for s in sps) or any(p[0] & 0x1F != 8 for p in pps):
        raise ValueError('avcC parameter sets do not match the profile/level in its header: ' + desc.hex())
    out = bytes([1, profile, compat, level, 0xFF, 0xE0 | len(sps)])
    for s in sps: out += struct.pack('>H', len(s)) + s
    out += bytes([len(pps)])
    for p in pps: out += struct.pack('>H', len(p)) + p
    if profile in (100, 110, 122, 144):
        out += bytes([0xFC | 1, 0xF8, 0xF8, 0])  # 4:2:0, 8-bit luma and chroma, no SPS extensions
    return out


def _desc(tag, payload):
    assert len(payload) < 128
    return bytes([tag, len(payload)]) + payload


def _audio_entry(audio, ch, pre):
    head = b'\0' * 6 + struct.pack('>H', 1) + b'\0' * 8 + struct.pack('>HHHH', ch, 16, 0, 0) + struct.pack('>I', 48000 << 16)
    if audio.get('codec', 'opus') == 'mp3':
        br = audio.get('bitrate', 192000)
        dcd = _desc(4, bytes([0x6B, 0x15]) + b'\0\0\0' + struct.pack('>II', br, br))  # objectTypeIndication 0x6B: MPEG-1 audio (MP3)
        esds = full(b'esds', 0, 0, _desc(3, struct.pack('>HB', 2, 0) + dcd + _desc(6, b'\x02')))
        return box(b'mp4a', head, esds)
    return box(b'Opus', head, box(b'dOps', struct.pack('>BBHIhB', 0, ch, pre, 48000, 0, 0)))


def _stsc(counts):
    out, prev = [], None
    for i, c in enumerate(counts):
        if c != prev: out.append(struct.pack('>III', i + 1, c, 1)); prev = c
    return full(b'stsc', 0, 0, struct.pack('>I', len(out)), *out)


def _runs(values):
    out = []
    for v in values:
        if out and out[-1][1] == v: out[-1][0] += 1
        else: out.append([1, v])
    return out


def write_mp4(path, video, width, height, fps, avc_description, audio=None):
    """video: list of (pts_frame_index, is_key, bytes) in decode order.
    audio: None or dict(codec='mp3'|'opus', packets=[bytes...], samples_per_packet=1152|960, preskip=encoder delay in samples, channels=2, bitrate=bps)."""
    VT = fps * 1000  # video timescale; one frame = 1000 ticks
    n = len(video)
    shift = max(i - s[0] for i, s in enumerate(video))  # so that composition time >= decode time
    ctts = _runs([(s[0] + shift - i) * 1000 for i, s in enumerate(video)])
    vdur_ms = round(n * 1000 / fps)

    # interleave: chunks of ~0.5 s
    vchunk = max(1, fps // 2)
    vchunks = [video[i:i + vchunk] for i in range(0, n, vchunk)]
    achunks = []
    if audio:
        per = max(1, round(0.5 * 48000 / audio['samples_per_packet']))
        pk = audio['packets']
        achunks = [pk[i:i + per] for i in range(0, len(pk), per)]
    order = []
    for i in range(max(len(vchunks), len(achunks))):
        if i < len(vchunks): order.append(('v', i))
        if i < len(achunks): order.append(('a', i))

    def build(offsets):
        vo = [offsets[('v', i)] for i in range(len(vchunks))]
        stbl_v = box(b'stbl',
            full(b'stsd', 0, 0, struct.pack('>I', 1), box(b'avc1',
                b'\0' * 6, struct.pack('>H', 1), b'\0' * 16, struct.pack('>HH', width, height),
                struct.pack('>II', 0x480000, 0x480000), b'\0' * 4, struct.pack('>H', 1), b'\0' * 32, struct.pack('>Hh', 0x18, -1),
                box(b'avcC', _avcc(avc_description)),
                box(b'colr', b'nclx', struct.pack('>HHHB', 1, 1, 1, 0)),
                box(b'pasp', struct.pack('>II', 1, 1)))),
            full(b'stts', 0, 0, struct.pack('>III', 1, n, 1000)),
            full(b'ctts', 0, 0, struct.pack('>I', len(ctts)), *[struct.pack('>II', c, v) for c, v in ctts]),
            full(b'stss', 0, 0, struct.pack('>I', sum(1 for s in video if s[1])), *[struct.pack('>I', i + 1) for i, s in enumerate(video) if s[1]]),
            _stsc([len(c) for c in vchunks]),
            full(b'stsz', 0, 0, struct.pack('>II', 0, n), *[struct.pack('>I', len(s[2])) for s in video]),
            full(b'stco', 0, 0, struct.pack('>I', len(vo)), *[struct.pack('>I', o) for o in vo]))
        trak_v = box(b'trak',
            full(b'tkhd', 0, 3, struct.pack('>IIIII', 0, 0, 1, 0, vdur_ms), b'\0' * 8, struct.pack('>hhhh', 0, 0, 0, 0), MATRIX, struct.pack('>II', width << 16, height << 16)),
            box(b'edts', full(b'elst', 0, 0, struct.pack('>IIiHH', 1, vdur_ms, shift * 1000, 1, 0))),
            box(b'mdia',
                full(b'mdhd', 0, 0, struct.pack('>IIIIHH', 0, 0, VT, n * 1000, 0x55C4, 0)),
                full(b'hdlr', 0, 0, struct.pack('>I4s', 0, b'vide'), b'\0' * 12, b'VideoHandler\0'),
                box(b'minf', full(b'vmhd', 0, 1, b'\0' * 8),
                    box(b'dinf', full(b'dref', 0, 0, struct.pack('>I', 1), full(b'url ', 0, 1))), stbl_v)))
        traks = [trak_v]
        if audio:
            pk = audio['packets']; spp = audio['samples_per_packet']; ch = audio.get('channels', 2); pre = audio.get('preskip', 312)
            total = len(pk) * spp; adur_ms = round((total - pre) * 1000 / 48000)
            ao = [offsets[('a', i)] for i in range(len(achunks))]
            stbl_a = box(b'stbl',
                full(b'stsd', 0, 0, struct.pack('>I', 1), _audio_entry(audio, ch, pre)),
                full(b'stts', 0, 0, struct.pack('>III', 1, len(pk), spp)),
                _stsc([len(c) for c in achunks]),
                full(b'stsz', 0, 0, struct.pack('>II', 0, len(pk)), *[struct.pack('>I', len(p)) for p in pk]),
                full(b'stco', 0, 0, struct.pack('>I', len(ao)), *[struct.pack('>I', o) for o in ao]))
            traks.append(box(b'trak',
                full(b'tkhd', 0, 3, struct.pack('>IIIII', 0, 0, 2, 0, adur_ms), b'\0' * 8, struct.pack('>hhhh', 0, 0, 0x100, 0), MATRIX, struct.pack('>II', 0, 0)),
                box(b'edts', full(b'elst', 0, 0, struct.pack('>IIiHH', 1, adur_ms, pre, 1, 0))),
                box(b'mdia',
                    full(b'mdhd', 0, 0, struct.pack('>IIIIHH', 0, 0, 48000, total, 0x55C4, 0)),
                    full(b'hdlr', 0, 0, struct.pack('>I4s', 0, b'soun'), b'\0' * 12, b'SoundHandler\0'),
                    box(b'minf', full(b'smhd', 0, 0, b'\0' * 4),
                        box(b'dinf', full(b'dref', 0, 0, struct.pack('>I', 1), full(b'url ', 0, 1))), stbl_a))))
        mvhd = full(b'mvhd', 0, 0, struct.pack('>IIII', 0, 0, 1000, vdur_ms), struct.pack('>IH', 0x10000, 0x100), b'\0' * 10, MATRIX, b'\0' * 24, struct.pack('>I', len(traks) + 1))
        return box(b'moov', mvhd, *traks)

    ftyp = box(b'ftyp', b'isom', struct.pack('>I', 0x200), b'isom', b'iso2', b'avc1', b'mp41')
    sizes = {}
    for kind, i in order:
        sizes[(kind, i)] = sum(len(s[2]) for s in vchunks[i]) if kind == 'v' else sum(len(p) for p in achunks[i])
    moov_len = len(build({k: 0 for k in sizes}))
    pos = len(ftyp) + moov_len + 8
    offsets = {}
    for k in order:
        offsets[k] = pos; pos += sizes[k]
    moov = build(offsets)
    assert len(moov) == moov_len
    with open(path, 'wb') as f:
        f.write(ftyp); f.write(moov); f.write(struct.pack('>I4s', 8 + sum(sizes.values()), b'mdat'))
        for kind, i in order:
            if kind == 'v':
                for s in vchunks[i]: f.write(s[2])
            else:
                for p in achunks[i]: f.write(p)
    return {'frames': n, 'duration_s': n / fps, 'reorder_shift_frames': shift, 'bytes': pos}
