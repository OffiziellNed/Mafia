import sys
from PIL import Image, ImageStat

src, dst, size = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert("RGB")
W, H = im.size
# kolom garis marka bawaan (hasil analisis kecerahan kolom), digabung jadi pita
bands = [(144, 171), (993, 1054), (1876, 1904)]
MG, FE = 6, 10  # margin ekstra & lebar feather
for a, b in bands:
    a -= MG; b += MG
    wd = b - a + 1
    # tambal pita dengan potongan aspal tepat di sebelah kirinya, tepi dibaurkan
    patch = im.crop((a - wd - FE, 0, b - wd + FE + 1, H))
    base = im.crop((a - FE, 0, b + FE + 1, H))
    mask = Image.new("L", patch.size, 255)
    mp = mask.load()
    for x in range(patch.size[0]):
        v = min(1.0, x / FE, (patch.size[0] - 1 - x) / FE)
        for y in range(H):
            mp[x, y] = int(255 * max(0.0, v))
    im.paste(Image.composite(patch, base, mask), (a - FE, 0))
im = im.resize((size, size), Image.LANCZOS)
mean = ImageStat.Stat(im).mean
out = Image.merge("RGB", [b.point(lambda v, m=m: max(0, min(255, round(v * 128.0 / m)))) for b, m in zip(im.split(), mean)])
out.save(dst, "JPEG", quality=88, optimize=True)
print("mean", [round(m, 1) for m in mean], "->", [round(m, 1) for m in ImageStat.Stat(out).mean])
