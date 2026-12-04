"""Bake peta tata-letak tambal-sulam unik untuk zona jalan rusak.
Output: JPEG RGB, 128 = netral (shader: warna *= tex*2). Baris 0 = z0, kolom 0 = x0 (flipY=false di JS).
argv: sumber.jpg  out.jpg  preview.png
Cara buat ulang (Python + Pillow):
  1. python scripts/road005-tanpa-marka.py Road005_2K-PNG_Color.png road005-bersih.jpg 1024
     (Road005_2K-PNG_Color.png dari zip Road005_2K-PNG.zip; garis marka bawaan dihapus)
  2. python scripts/bake-jalan-zona.py road005-bersih.jpg tex/jalan-zona.jpg pratinjau.png
Ubah seed (rng) untuk tata letak lain; X0..Z1 harus sama dengan ZB di src/35-aspal.js."""
import sys, random, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageStat

SRC, OUT, PREV = sys.argv[1:4]
X0, Z0, X1, Z1, PPU = -16.0, 18.0, 42.0, 68.0, 32
W, H = int((X1 - X0) * PPU), int((Z1 - Z0) * PPU)
HW = 1.25  # setengah lebar badan jalan
rng = random.Random(20261204)
P = lambda x, z: ((x - X0) * PPU, (z - Z0) * PPU)

# ruas jalan zona: (titik awal, titik akhir) — semuanya lurus
RUAS = [((-10, 26), (-10, 62)), ((-10, 42), (4, 42)), ((4, 42), (4, 62)), ((-10, 62), (36, 62))]
SIMPANG = [(-10, 42), (4, 42), (-10, 62), (4, 62), (24, 62)]

src = Image.open(SRC).convert("RGB").resize((2048, 2048), Image.BICUBIC)  # versi tanpa garis marka
# potongan Road005 (koordinat 2048) sebagai sumber "belang" alami tiap jenis tambalan
CROP = {
    "semen": (213, 0, 587, 320), "semen2": (830, 1500, 1320, 2000),
    "abu": (680, 1070, 1120, 1490), "abumuda": (0, 1290, 450, 1450),
    "dasar": (1400, 100, 1850, 1250),
}
def mottle(key, w, h, amt):
    """tekstur belang dari potongan Road005, dinormalkan ke rata-rata 1 lalu diperlemah (amt)."""
    c = src.crop(CROP[key]).convert("L").resize((max(2, w), max(2, h)), Image.BILINEAR)
    m = ImageStat.Stat(c).mean[0]
    return c.point(lambda v: max(0, min(255, round(128 + (v - m) * amt * 128 / m))))

def tone_img(w, h, rgb):
    return Image.new("RGB", (w, h), tuple(max(0, min(255, round(128 * c))) for c in rgb))

def mul(a, b):  # perkalian dengan 128 = 1
    return ImageChops.multiply(a, b).point(lambda v: min(255, v * 2))

# ---- dasar: aspal tua sedikit lebih gelap + variasi lebar halus ----
base = tone_img(W, H, (.93, .93, .93))
low = Image.effect_noise((W // 48 + 2, H // 48 + 2), 22).resize((W, H), Image.BICUBIC)  # ~1,5 satuan
low = low.point(lambda v: max(0, min(255, round(128 + (v - 128) * .35))))
base = mul(base, Image.merge("RGB", [low] * 3))
mid = Image.effect_noise((W // 10 + 2, H // 10 + 2), 30).resize((W, H), Image.BICUBIC).point(lambda v: max(0, min(255, round(128 + (v - 128) * .18))))
base = mul(base, Image.merge("RGB", [mid] * 3))

def jagged(pts, amp):
    """pecah tiap sisi poligon jadi beberapa titik dengan geseran kecil → tepi tidak rata seperti potongan aspal."""
    out = []
    for i in range(len(pts)):
        (ax, az), (bx, bz) = pts[i], pts[(i + 1) % len(pts)]
        n = max(2, int(math.hypot(bx - ax, bz - az) / .25))
        for k in range(n):
            t = k / n
            out.append((ax + (bx - ax) * t + rng.uniform(-amp, amp), az + (bz - az) * t + rng.uniform(-amp, amp)))
    return out

JENIS = [  # nama, bobot, warna (×), sumber belang, kuat belang, garis tepi, retak
    ("gelap", .30, (.80, .80, .81), "dasar", .3, None, 0),
    ("abu", .32, (1.22, 1.22, 1.23), "abu", .5, .86, 0),
    ("abumuda", .13, (1.42, 1.42, 1.42), "abumuda", .45, .84, 0),
    ("semen", .25, (1.30, 1.25, 1.12), "semen", .7, .82, 1),
]
def pilih():
    r = rng.random()
    for j in JENIS:
        r -= j[1]
        if r <= 0: return j
    return JENIS[0]

def tambal(cx, cz, ux, uz, L, Wd, jenis, rot=0.0):
    """tempel satu tambalan: pusat (cx,cz), arah jalan (ux,uz), panjang L sepanjang jalan, lebar Wd melintang."""
    global base
    a = math.atan2(uz, ux) + rot; ux, uz = math.cos(a), math.sin(a); nx, nz = -uz, ux
    c = [(cx + ux * su * L / 2 + nx * sv * Wd / 2, cz + uz * su * L / 2 + nz * sv * Wd / 2) for su, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    poly = [P(x, z) for x, z in jagged(c, .035)]
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    bx0, by0, bx1, by1 = int(min(xs)) - 3, int(min(ys)) - 3, int(max(xs)) + 4, int(max(ys)) + 4
    w, h = bx1 - bx0, by1 - by0
    lp = [(x - bx0, y - by0) for x, y in poly]
    nama, _, rgb, src_k, amt, tepi, retak = jenis
    # sedikit variasi warna per tambalan supaya tidak seragam
    v = rng.uniform(.95, 1.05)
    fill = tone_img(w, h, tuple(q * v for q in rgb))
    k = src_k if nama != "semen" else rng.choice(["semen", "semen2"])
    fill = mul(fill, Image.merge("RGB", [mottle(k, w, h, amt)] * 3))
    if retak:  # retak rambut gelap di tambalan semen
        d = ImageDraw.Draw(fill)
        for _ in range(rng.randint(1, 3)):
            x, y = rng.uniform(0, w), rng.uniform(0, h); ang = rng.uniform(0, 6.3)
            for _ in range(rng.randint(6, 14)):
                ang += rng.uniform(-.7, .7); nx2, ny2 = x + math.cos(ang) * 5, y + math.sin(ang) * 5
                d.line([(x, y), (nx2, ny2)], fill=(92, 88, 84), width=1); x, y = nx2, ny2
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).polygon(lp, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(.6))
    reg = base.crop((bx0, by0, bx1, by1))
    if tepi:  # garis sambungan tar di tepi tambalan
        e = Image.new("L", (w, h), 0); ImageDraw.Draw(e).polygon(lp, outline=255, width=2)
        e = e.filter(ImageFilter.GaussianBlur(.5))
        reg = Image.composite(mul(reg, tone_img(w, h, (tepi,) * 3)), reg, e)
    reg = Image.composite(fill, reg, m)
    # tepi tambalan ditempel ulang di atas isi supaya sambungan tetap terlihat
    if tepi:
        reg = Image.composite(mul(reg, tone_img(w, h, (tepi + .06,) * 3)), reg, e.point(lambda q: q // 2))
    base.paste(reg, (bx0, by0))

# ---- sebar tambalan di tiap ruas ----
n = 0
for (ax, az), (bx, bz) in RUAS:
    Lr = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / Lr, (bz - az) / Lr; nx, nz = -uz, ux
    s = rng.uniform(.5, 2.5)
    while s < Lr - .5:
        jenis = pilih()
        mode = rng.random()
        if mode < .45:   # satu lajur
            Wd = rng.uniform(.95, 1.2); lat = rng.choice([-1, 1]) * (HW - Wd / 2 - rng.uniform(0, .08))
        elif mode < .7:  # selebar jalan
            Wd = 2 * HW - rng.uniform(0, .15); lat = 0
        else:            # tambalan kecil
            Wd = rng.uniform(.45, .9); lat = rng.uniform(-(HW - Wd / 2 - .05), HW - Wd / 2 - .05)
        L = rng.uniform(.5, 1.2) if mode >= .7 else rng.uniform(.8, 3.2)
        cx, cz = ax + ux * (s + L / 2) + nx * lat, az + uz * (s + L / 2) + nz * lat
        tambal(cx, cz, ux, uz, L, Wd, jenis, rng.uniform(-.03, .03)); n += 1
        if rng.random() < .3:  # tambalan menumpuk di atas tambalan
            j2 = pilih(); W2 = min(Wd, rng.uniform(.5, 1.1)); L2 = rng.uniform(.5, min(1.6, L))
            lat2 = max(-(HW - W2 / 2), min(HW - W2 / 2, lat + rng.uniform(-.4, .4)))
            s2 = s + rng.uniform(0, L)
            tambal(ax + ux * s2 + nx * lat2, az + uz * s2 + nz * lat2, ux, uz, L2, W2, j2, rng.uniform(-.05, .05)); n += 1
        s += L + rng.uniform(1.2, 4.0)
# simpang: tambalan bujur sangkar besar di beberapa simpang
for (x, z) in SIMPANG:
    if rng.random() < .6:
        sz = rng.uniform(1.2, 2.2); tambal(x + rng.uniform(-.4, .4), z + rng.uniform(-.4, .4), 1, 0, sz, sz * rng.uniform(.8, 1.1), pilih(), rng.uniform(-.05, .05)); n += 1

base.save(OUT, "JPEG", quality=90, optimize=True)
print("ukuran", W, H, "tambalan", n)

# ---- pratinjau: hanya badan jalan, dikali warna jalan & butiran, latar hijau ----
road = Image.new("L", (W, H), 0); d = ImageDraw.Draw(road)
for (ax, az), (bx, bz) in RUAS:
    x0, y0 = P(min(ax, bx) - (HW if ax == bx else 0), min(az, bz) - (HW if az == bz else 0))
    x1, y1 = P(max(ax, bx) + (HW if ax == bx else 0), max(az, bz) + (HW if az == bz else 0))
    d.rectangle([x0, y0, x1, y1], fill=255)
col = mul(Image.new("RGB", (W, H), (0x7b, 0x76, 0x6f)), base)  # warna jalan × tata letak
bg = Image.new("RGB", (W, H), (150, 190, 110))
Image.composite(col, bg, road).save(PREV)
