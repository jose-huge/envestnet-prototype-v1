"""Cohesive insight art: layered dusk landscapes with atmospheric depth, blurred foreground, bloom and film grain."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, zoom

W, H = 1800, 1200
OUT = sys.argv[1]


def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], dtype=np.float32)


def mix(a, b, t):
    return a + (b - a) * t


def fbm1d(rng, n, octaves, base, pers=0.5):
    x = np.linspace(0, 1, n)
    total = np.zeros(n)
    amp = 1.0
    norm = 0.0
    for o in range(octaves):
        f = base * 2 ** o
        pts = rng.random(int(f) + 3)
        xi = x * f
        i = np.floor(xi).astype(int)
        fr = xi - i
        s = (1 - np.cos(np.pi * fr)) / 2
        total += (pts[i] * (1 - s) + pts[i + 1] * s) * amp
        norm += amp
        amp *= pers
    return total / norm


def noise2d(rng, h, w, cells):
    small = rng.random((cells[0], cells[1]))
    return zoom(small, (h / cells[0], w / cells[1]), order=3)[:h, :w]


def sky(top, horizon, sun_xy, sun_col, glow_r, horizon_y=0.62):
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    t = np.clip(Y / (H * horizon_y), 0, 1)[..., None] ** 1.4
    img = mix(top, horizon, t)
    d2 = ((X - sun_xy[0] * W) ** 2 + (Y - sun_xy[1] * H) ** 2) / (glow_r ** 2)
    img += sun_col * np.exp(-d2)[..., None] * 0.55
    img += sun_col * np.exp(-d2 * 14)[..., None] * 0.55
    return img


def ridge_layers(img, rng, layers, light_col, sun_x, haze):
    """layers: list of dict(base, amp, octaves, freq, color, haze, mist, kind)"""
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    for L in layers:
        f = fbm1d(rng, W, L.get('octaves', 5), L.get('freq', 3), L.get('pers', 0.5))
        kind = L.get('kind', 'ridge')
        if kind == 'peaks':
            f = 1 - np.abs(2 * f - 1)
        elif kind == 'mesa':
            f = np.clip((f - 0.45) * 5, 0, 1)
            f = f * f * (3 - 2 * f) * 0.7 + f * 0.1
        elif kind == 'dune':
            f = f * 0.6 + 0.4 * (0.5 + 0.5 * np.sin(np.linspace(0, L.get('waves', 3) * np.pi, W) + rng.random() * 6))
        top = H * L['base'] - L['amp'] * (f - 0.5) * H
        # mist bleeds above the ridge, over everything behind it
        m = np.exp(-(np.clip(top[None, :] - Y, 0, None) / L['mist']) ** 2) * (Y < top[None, :]) * L['haze_a']
        img[:] = img * (1 - m[..., None]) + haze[None, None, :] * m[..., None]
        alpha = np.clip((Y - top[None, :]) / 1.6 + 0.5, 0, 1)
        depth = np.clip((Y - top[None, :]) / (L.get('fade', 420)), 0, 1)[..., None]
        col = mix(L['color'], L['color'] * 0.35, depth)
        # surface texture + sun-facing rim
        tex = noise2d(rng, H, W, (int(H / 40), int(W / 55)))
        col = col * (0.88 + 0.24 * tex[..., None])
        slope = np.gradient(top)
        facing = np.clip(-slope * np.sign(sun_x - 0.5 + 1e-6) * 0.35, -1, 1)
        rim = np.exp(-np.clip(Y - top[None, :], 0, None) / L.get('rimw', 14)) * (0.55 + 0.7 * facing[None, :]) * L.get('rim', 0.5) * 0.7
        col = col + light_col * rim[..., None]
        img[:] = img * (1 - alpha[..., None]) + col * alpha[..., None]


def foreground(img, rng, color, bokeh_cols, n_blades=60, blur=12, bokeh_n=6):
    """Out-of-focus foliage and bokeh in the near field: the depth-of-field cue shared by every image."""
    S = 2
    big = Image.new('RGBA', (W // S, H // S), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    for _ in range(n_blades):
        x = rng.beta(0.45, 0.45) * W / S
        h = (110 + rng.random() * 300) / S
        lean = (rng.random() - 0.5) * 140 / S
        w = (7 + rng.random() * 14) / S
        y0 = H / S + 20
        pts = [(x - w, y0), (x + lean * 0.5 - w * 0.4, y0 - h * 0.55), (x + lean, y0 - h), (x + lean * 0.5 + w * 0.4, y0 - h * 0.55), (x + w, y0)]
        a = int(190 + rng.random() * 65)
        d.polygon(pts, fill=(int(color[0] * 255), int(color[1] * 255), int(color[2] * 255), a))
    # solid dark band at the very bottom
    d.rectangle([0, H / S - 110 / S, W / S, H / S], fill=(int(color[0] * 255), int(color[1] * 255), int(color[2] * 255), 255))
    big = big.filter(ImageFilter.GaussianBlur(blur / S))
    layer = np.asarray(big.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    a = layer[..., 3:4]
    img[:] = img * (1 - a) + layer[..., :3] * a

    # bokeh discs, lit by the scene
    bk = Image.new('RGBA', (W // S, H // S), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bk)
    for _ in range(bokeh_n):
        r = (18 + rng.random() * 90) / S
        cx = rng.random() * W / S
        cy = (H * (0.62 + rng.random() * 0.33)) / S
        c = bokeh_cols[int(rng.random() * len(bokeh_cols))]
        bd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(int(c[0] * 255), int(c[1] * 255), int(c[2] * 255), int(25 + rng.random() * 45)))
    bk = bk.filter(ImageFilter.GaussianBlur(5 / S))
    bl = np.asarray(bk.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    img[:] = img + bl[..., :3] * bl[..., 3:4]


def finish(img, rng, grain=0.05, tint_shadow=(0.0, 0.018, 0.03)):
    # bloom
    bright = np.clip(img - 0.62, 0, None)
    img[:] = img + gaussian_filter(bright, sigma=(28, 28, 0)) * 0.45 + gaussian_filter(bright, sigma=(70, 70, 0)) * 0.3
    # shared grade: cool shadows, soft contrast
    img[:] = np.clip(img, 0, 1)
    img[:] = img + np.array(tint_shadow, dtype=np.float32) * (1 - img)
    img[:] = np.clip(img, 0, 1) ** 0.96
    # vignette
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    v = 1 - 0.38 * (((X - W / 2) / (W / 2)) ** 2 + ((Y - H / 2) / (H / 2)) ** 2) ** 1.1
    img[:] = img * np.clip(v, 0.4, 1)[..., None]
    # film grain: luma-weighted, slight chroma
    lum = img.mean(axis=2, keepdims=True)
    w = 0.55 + 0.9 * lum * (1 - lum) * 2
    g = rng.normal(0, 1, (H, W, 1)).astype(np.float32) * grain * w
    gc = rng.normal(0, 1, (H, W, 3)).astype(np.float32) * grain * 0.28
    img[:] = np.clip(img + g + gc, 0, 1)


def save(img, name):
    Image.fromarray((img * 255).astype(np.uint8)).save(f'{OUT}/{name}.jpg', quality=84, optimize=True, progressive=True)
    print('saved', name)


def stars(img, rng, n=900, region=0.55):
    layer = np.zeros((H, W), dtype=np.float32)
    ys = (rng.random(n) ** 1.4 * H * region).astype(int)
    xs = (rng.random(n) * W).astype(int)
    layer[ys, xs] = rng.random(n) ** 3
    layer = gaussian_filter(layer, 1.1) * 14
    img[:] = img + layer[..., None] * np.array([0.8, 0.95, 1.0], dtype=np.float32)


# ---------------------------------------------------------------- A: layered ridges, teal dusk
def a_ridges():
    rng = np.random.default_rng(11)
    haze = hexc('#7fc7c4')
    img = sky(hexc('#071826'), hexc('#58b0ae'), (0.3, 0.5), hexc('#ffd6a0'), 260)
    cols = ['#5ea6ad', '#357f8a', '#1f616d', '#134853', '#0b323c', '#061f28', '#030f15']
    layers = []
    for i, c in enumerate(cols):
        layers.append(dict(base=0.52 + i * 0.07, amp=0.2 - i * 0.012, octaves=6, freq=2.2 + i * 0.5, pers=0.55, color=hexc(c), mist=45 + i * 12, haze_a=0.42 - i * 0.05, rim=0.5, rimw=6, fade=300))
    ridge_layers(img, rng, layers, hexc('#ffe2b4'), 0.3, haze)
    foreground(img, rng, hexc('#02100f'), [hexc('#ffe2b4'), hexc('#7fe0d8')])
    finish(img, rng)
    save(img, 'insight-1')


# ---------------------------------------------------------------- B: warm dunes, long light
def b_dunes():
    rng = np.random.default_rng(23)
    haze = hexc('#f2a98c')
    img = sky(hexc('#150d2c'), hexc('#ee8b6c'), (0.72, 0.52), hexc('#ffd290'), 360)
    cols = ['#d98672', '#bd6a62', '#9c5159', '#763d4f', '#512b46', '#321b38', '#160c22']
    layers = []
    for i, c in enumerate(cols):
        layers.append(dict(kind='dune', waves=2 + i * 0.6, base=0.55 + i * 0.07, amp=0.1 + i * 0.012, octaves=3, freq=1.6 + i * 0.3, color=hexc(c), mist=50 + i * 20, haze_a=0.5 - i * 0.05, rim=0.55, rimw=9))
    ridge_layers(img, rng, layers, hexc('#ffd9a8'), 0.72, haze)
    foreground(img, rng, hexc('#0c0614'), [hexc('#ffc98a'), hexc('#ff8f7a')], bokeh_n=10)
    finish(img, rng, tint_shadow=(0.02, 0.0, 0.02))
    save(img, 'insight-2')


# ---------------------------------------------------------------- C: moonlit sea
def c_sea():
    rng = np.random.default_rng(37)
    hy = 0.5
    img = sky(hexc('#050a1f'), hexc('#35579c'), (0.5, 0.36), hexc('#dbeaff'), 300, horizon_y=hy)
    stars(img, rng, 500, 0.4)
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    sea_top = H * hy
    # water: darker with distance-scaled ripples, moon column reflection
    t = np.clip((Y - sea_top) / (H - sea_top), 0, 1)
    water = mix(hexc('#3a64ab'), hexc('#071331'), t[..., None] ** 0.6)
    ripple = noise2d(rng, H, W, (90, 18))
    ripple2 = noise2d(rng, H, W, (200, 40))
    streak = np.exp(-((X - W * 0.5) / (90 + 420 * t)) ** 2) * np.exp(-t * 1.6)
    bands = 0.5 + 0.5 * np.sin((np.clip(Y - sea_top, 0, None) ** 0.62) * 1.7 + ripple * 7)
    glint = np.clip((ripple2 - 0.55) * 4, 0, 1) * np.clip(bands * 1.4 - 0.2, 0, 1)
    water = water * (0.62 + 0.55 * bands[..., None]) + hexc('#d6e6ff') * (streak * (0.12 + 1.4 * glint))[..., None] * 1.1 + hexc('#8fb0ff') * (glint * (0.25 * (1 - t)))[..., None]
    mask = (Y > sea_top)[..., None].astype(np.float32)
    soft = np.clip((Y - sea_top) / 2 + 0.5, 0, 1)[..., None]
    img[:] = img * (1 - soft) + water * soft
    foreground(img, rng, hexc('#02050f'), [hexc('#bcd3ff'), hexc('#7fe0d8')], bokeh_n=7)
    finish(img, rng, tint_shadow=(0.0, 0.01, 0.04))
    save(img, 'insight-3')


# ---------------------------------------------------------------- D: night peaks + aurora
def d_peaks():
    rng = np.random.default_rng(53)
    haze = hexc('#1f6a78')
    img = sky(hexc('#02050e'), hexc('#0f3c48'), (0.62, 0.7), hexc('#5fe0d0'), 420, horizon_y=0.7)
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    # aurora: soft curtains
    for k in range(3):
        cy = H * (0.22 + 0.1 * k) + 90 * np.sin(X / (260 + 90 * k) + k * 2)
        band = np.exp(-((Y - cy) / (60 + 40 * k)) ** 2)
        band *= 0.5 + 0.5 * noise2d(rng, H, W, (6, 30))
        img += (hexc('#3ee0c0') if k != 1 else hexc('#5aa0ff'))[None, None, :] * band[..., None] * 0.32
    stars(img, rng, 1100, 0.6)
    cols = ['#17484f', '#10363f', '#0a2530', '#06171f', '#030c12']
    layers = []
    for i, c in enumerate(cols):
        layers.append(dict(kind='peaks', base=0.6 + i * 0.09, amp=0.22 - i * 0.02, octaves=6, freq=2.5 + i * 0.7, pers=0.55, color=hexc(c), mist=70 + i * 22, haze_a=0.5 - i * 0.07, rim=0.55 - i * 0.07, rimw=5))
    ridge_layers(img, rng, layers, hexc('#9ff2e6'), 0.62, haze)
    foreground(img, rng, hexc('#010609'), [hexc('#5fe0d0'), hexc('#8fb8ff')], bokeh_n=8)
    finish(img, rng, tint_shadow=(0.0, 0.015, 0.03))
    save(img, 'insight-4')


# ---------------------------------------------------------------- E: lavender mesas in mist
def e_mesa():
    rng = np.random.default_rng(71)
    haze = hexc('#b3a6dd')
    img = sky(hexc('#1a1238'), hexc('#c4a8d8'), (0.2, 0.42), hexc('#ffc99a'), 230)
    cols = ['#9a8ccc', '#7d6fb4', '#62559b', '#483c80', '#322866', '#1f1848', '#0f0b2a']
    layers = []
    for i, c in enumerate(cols):
        layers.append(dict(kind='ridge', base=0.54 + i * 0.07, amp=0.24 - i * 0.015, octaves=4, freq=1.8 + i * 0.7, pers=0.5, color=hexc(c), mist=60 + i * 20, haze_a=0.62 - i * 0.07, rim=0.4, rimw=7, fade=300))
    ridge_layers(img, rng, layers, hexc('#ffe0b8'), 0.2, haze)
    foreground(img, rng, hexc('#070418'), [hexc('#ffd6a0'), hexc('#c4a8ff')], bokeh_n=9)
    finish(img, rng, tint_shadow=(0.02, 0.0, 0.04))
    save(img, 'insight-5')


if __name__ == '__main__':
    which = sys.argv[2:] or ['a', 'b', 'c', 'd', 'e']
    fns = dict(a=a_ridges, b=b_dunes, c=c_sea, d=d_peaks, e=e_mesa)
    for k in which:
        fns[k]()
