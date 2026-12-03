"""ホーム画面の山の背景（写真のようなCG）を作る。
   外部の写真を使わず、地形を計算で作って光を当てて描く（著作権の心配がない）。
   出力: img/mtn_photo.webp（1200x800）
   山頂は横 70%・上 7% あたり（app.js の PATH のゴールの位置に合わせる）。"""
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)
W, H = 1200, 800
F = 900.0           # 焦点距離（ピクセル）
HZ = 560.0          # 地平線の行
EYE = 0.23          # 目の高さ

# ---------- ノイズ（値ノイズ fBm） ----------
NX, NZ = 2048, 2048
XMIN, XMAX, ZMIN, ZMAX = -6.0, 6.0, 0.25, 12.0
def upsample(g, n):
    gy = np.linspace(0, g.shape[0] - 1, n); gx = np.linspace(0, g.shape[1] - 1, n)
    y0 = np.floor(gy).astype(int); x0 = np.floor(gx).astype(int)
    y1 = np.minimum(y0 + 1, g.shape[0] - 1); x1 = np.minimum(x0 + 1, g.shape[1] - 1)
    fy = (gy - y0)[:, None]; fx = (gx - x0)[None, :]
    fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
    a = g[y0][:, x0]; b = g[y0][:, x1]; c = g[y1][:, x0]; d = g[y1][:, x1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
def fbm(oct0, octs, ridged=False):
    out = np.zeros((NZ, NX)); amp = 1.0; tot = 0
    for o in range(octs):
        n = oct0 * (2 ** o) + 1
        g = upsample(rng.random((n, n)) * 2 - 1, NX)
        if ridged: g = 1 - np.abs(g); g = g * g
        out += g * amp; tot += amp; amp *= 0.5
    return out / tot
print('noise...')
N1 = fbm(6, 8, ridged=True)    # 尾根・谷すじ
N2 = fbm(4, 7)                 # 丘のうねり
N3 = fbm(16, 5)                # 森・雪のまだら

def samp(G, x, z):
    u = (x - XMIN) / (XMAX - XMIN) * (NX - 1); v = (z - ZMIN) / (ZMAX - ZMIN) * (NZ - 1)
    u = np.clip(u, 0, NX - 2); v = np.clip(v, 0, NZ - 2)
    i = u.astype(int); j = v.astype(int); fu = u - i; fv = v - j
    return (G[j, i] * (1 - fu) + G[j, i + 1] * fu) * (1 - fv) + (G[j + 1, i] * (1 - fu) + G[j + 1, i + 1] * fu) * fv

PX, PZ, PH, PR = 1.33, 5.0, 3.0, 7.0     # 山頂の位置・高さ・すその半径
def height(x, z):
    r = np.sqrt((x - PX) ** 2 + ((z - PZ) * np.where(z < PZ, 2.3, 1.2)) ** 2)
    t = np.clip(1 - r / PR, 0, 1)
    cone = PH * (t ** 1.55)                                      # すそが広がる円すい（富士山のような形）
    cone = np.where(r < 0.2, PH * (1 - 0.2 / PR) ** 1.55 + (0.2 - r) * 0.1, cone)  # 頂上は少し平ら
    ridge = (samp(N1, x * 1.0, z * 1.0) - 0.45) * 0.4 * np.clip(t * 1.4, 0, 1)
    far = 0.55 + 0.35 * samp(N2, x * 0.5 + 3, z * 0.5)          # 奥の山なみ
    far = (far * 1.6) * np.clip((z - 7.5) / 2.0, 0, 1)
    hills = (0.03 + 0.17 * np.clip((z - 0.35) / 1.3, 0, 1) * (0.75 + 0.7 * samp(N2, x * 1.3, z * 1.3))) * np.clip((2.6 - z) / 0.8, 0, 1)  # 手前の丘
    return np.maximum(np.maximum(cone + ridge, far), hills) + samp(N3, x * 3, z * 3) * 0.015

SUN = np.array([-0.72, 0.38, 0.45]); SUN /= np.linalg.norm(SUN)
SUNPX = (180.0, 150.0)  # 画面上の太陽の位置

# ---------- 空 ----------
yy, xx = np.mgrid[0:H, 0:W].astype(float)
t = np.clip(yy / HZ, 0, 1)
top = np.array([0.16, 0.36, 0.78]); mid = np.array([0.45, 0.72, 0.98]); hor = np.array([1.0, 0.78, 0.45])
sky = np.where(t[..., None] < 0.6, top + (mid - top) * (t[..., None] / 0.6), mid + (hor - mid) * ((t[..., None] - 0.6) / 0.4))
d = np.sqrt((xx - SUNPX[0]) ** 2 + (yy - SUNPX[1]) ** 2)
glow = np.exp(-d / 260.0)[..., None] * np.array([1.0, 0.82, 0.45]) * 0.9 + np.exp(-d / 60.0)[..., None] * np.array([1.0, 0.95, 0.8]) * 1.2
img = sky + glow
# 雲（うすい）
cl = upsample(rng.random((9, 14)), W)[:H, :] if False else None

# ---------- 地形（列ごとに手前から奥へ） ----------
print('terrain...')
ybuf = np.full(W, float(H))
cols = np.arange(W, dtype=float)
rows = np.arange(H, dtype=float)[:, None]
z = ZMIN + 0.05
FOGC = np.array([1.0, 0.82, 0.6])
while z < ZMAX - 0.2:
    x = (cols - W / 2) / F * z
    h = height(x, z)
    sy = HZ - (h - EYE) / z * F
    e = 0.004 * z
    hx = (height(x + e, z) - height(x - e, z)) / (2 * e)
    hz = (height(x, z + e) - height(x, z - e)) / (2 * e)
    n = np.stack([-hx, np.ones_like(hx), -hz], 1); n /= np.linalg.norm(n, axis=1, keepdims=True)
    lam = np.clip(n @ SUN, 0, 1)
    slope = 1 - n[:, 1]
    # 色: 雪・岩・森・草
    rel = h / PH
    m3 = samp(N3, x * 4, z * 4)
    snowline = 0.5 + (m3 - 0.5) * 0.2 + (samp(N1, x * 5, z * 2) - 0.5) * 0.55
    snow = np.clip((rel - snowline) * 8, 0, 1)
    rock = np.array([0.42, 0.34, 0.33]) * (0.8 + 0.4 * m3[:, None])
    forest = np.array([0.13, 0.33, 0.16]) * (0.7 + 0.6 * m3[:, None])
    grass = np.array([0.35, 0.62, 0.24]) * (0.8 + 0.4 * m3[:, None])
    wf = np.clip(m3[:, None] * 2.5 + 0.55 + slope[:, None] * 2, 0, 1)
    low = grass * (1 - wf) + forest * wf
    volc = np.array([0.30, 0.26, 0.40]) * (0.8 + 0.4 * m3[:, None])
    base = np.where((z > 2.7) & (rel[:, None] > 0.03), np.where(rel[:, None] > 0.3, rock, volc), low)
    alb = base * (1 - snow[:, None]) + np.array([0.97, 0.97, 1.0]) * snow[:, None]
    sunc = np.array([1.0, 0.8, 0.5]) * 1.55
    skyc = np.array([0.45, 0.6, 0.95]) * 0.42
    col = alb * (lam[:, None] * sunc + skyc * (0.6 + 0.4 * n[:, 1:2]))
    rim = np.clip(1 - np.abs(n[:, 0:1] + 0.75), 0, 1) ** 6 * 0.35 * snow[:, None]   # 雪のふちが光る
    col = col + rim * np.array([1.0, 0.85, 0.6])
    fog = 1 - np.exp(-z * 0.055)
    col = col * (1 - fog) + FOGC * fog * 0.95
    draw = sy < ybuf
    if draw.any():
        top_ = np.clip(sy, 0, H)
        mask = (rows >= top_[None, :]) & (rows < ybuf[None, :]) & draw[None, :]
        img = np.where(mask[..., None], col[None, :, :], img)
        ybuf = np.where(draw, np.maximum(0, np.minimum(ybuf, sy)), ybuf)
    z += 0.008 + z * 0.006

# ---------- 光をドバドバ: ブルーム・光の筋・フレア ----------
print('light...')
img = np.clip(img, 0, 4)
bright = np.clip(img - 0.85, 0, None)
bl = Image.fromarray((np.clip(bright / 1.5, 0, 1) * 255).astype(np.uint8))
bl1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(18)), dtype=float) / 255 * 1.5
bl2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(60)), dtype=float) / 255 * 1.5
img = img + bl1 * 0.55 + bl2 * 0.6
ang = np.arctan2(yy - SUNPX[1], xx - SUNPX[0])
rays = (0.5 + 0.5 * np.cos(ang * 22)) * (0.5 + 0.5 * np.cos(ang * 9 + 1.3))
rays = rays * np.exp(-d / 520.0) * 0.32
img = img + rays[..., None] * np.array([1.0, 0.9, 0.65])
# レンズフレア（太陽と画面中央を結ぶ線の上）
cx, cy = W / 2, H / 2
for k, r, c, a in [(0.55, 38, (1.0, 0.7, 0.4), .22), (0.95, 22, (0.6, 1.0, 0.7), .18), (1.35, 70, (0.6, 0.7, 1.0), .12), (1.7, 16, (1.0, 0.6, 0.9), .25)]:
    fx = SUNPX[0] + (cx - SUNPX[0]) * 2 * k / 1.7; fy = SUNPX[1] + (cy - SUNPX[1]) * 2 * k / 1.7
    dd = np.sqrt((xx - fx) ** 2 + (yy - fy) ** 2)
    ring = np.exp(-((dd - r) / (r * 0.25)) ** 2) * 0.6 + np.exp(-(dd / r) ** 2) * 0.4
    img = img + ring[..., None] * np.array(c) * a
# トーンマップ（明るいところが白とびしすぎないように）＋少し鮮やかに
img = 1 - np.exp(-img * 1.25)
g = img.mean(axis=2, keepdims=True); img = g + (img - g) * 1.25
vig = 1 - 0.18 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
img = np.clip(img * vig[..., None], 0, 1) ** 0.95
out = Image.fromarray((img * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
out.save('img/mtn_photo.webp', quality=84, method=6)
out.save('/tmp/claude-0/-home-user-nihongo-yatora/ea0f0f77-0b36-5f12-9307-3be1f07b79bc/scratchpad/mtn_photo.png')
print('done')
