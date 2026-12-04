"""Bake model "Lowpoly Siamese Cat" (Gwinna, CC-BY 3.0, blendswap 57118) → src/38-kucing-data.js
Input: JSON hasil ekstraksi .blend (V, LV, POLY, UV, W, G) + tekstur cat_tex512.png.
Output: satu file JS berisi base64 posisi per sudut segitiga (Int16), bagian tubuh per segitiga, warna asli per sudut.
Bagian: 0 badan, 1 kepala, 2 kaki depan kiri, 3 kaki depan kanan, 4 kaki belakang kiri, 5 kaki belakang kanan, 6 ekor.
argv: kucing.json cat_tex512.png out.js"""
import sys, json, math, base64, struct
from PIL import Image

J = json.load(open(sys.argv[1]))
img = Image.open(sys.argv[2]).convert('RGB'); IW, IH = img.size; px = img.load()
V, LV, POLY, UV, W, G = (J[k] for k in ('V', 'LV', 'POLY', 'UV', 'W', 'G'))

# grup tulang → bagian
def part_of(g):
    n = G[g] if g >= 0 else ''
    if n == 'Head': return 1
    if n.startswith('Tail') and n != 'Tail_Base': return 6
    side = 'L' if n.endswith('.L') else 'R' if n.endswith('.R') else None
    if side and not n.startswith('Shoulder') and any(n.startswith(k) for k in ('Arm', 'Hand', 'Frontpaw')): return 2 if side == 'L' else 3
    if side and any(n.startswith(k) for k in ('Leg', 'Foot', 'Backpaw')): return 4 if side == 'L' else 5
    return 0
VP = [part_of(g) for g in W]

# transform objek Blender (skala 0.772,2.02,0.772 lalu putar z 180°) + Z-up → Y-up three.js
S = (0.7720341086387634, 2.020524024963379, 0.7720341086387634)
def tf(v):
    x, y, z = v[0] * S[0], v[1] * S[1], v[2] * S[2]
    x, y = -x, -y            # rot z 180
    return [x, z, -y]        # three: (x, z_blender, -y_blender)
P = [tf(v) for v in V]
# kepala harus di +z (sama dengan kucing lama)
hz = sum(P[i][2] for i in range(len(P)) if VP[i] == 1) / max(1, sum(1 for p in VP if p == 1))
bz = sum(p[2] for p in P) / len(P)
if hz < bz: P = [[-p[0], p[1], -p[2]] for p in P]
# skala: panjang hidung→pantat (tanpa ekor) = 0.48, kaki di y=0, tengah x/z = 0
nt = [P[i] for i in range(len(P)) if VP[i] != 6]
zmin, zmax = min(p[2] for p in nt), max(p[2] for p in nt); ymin = min(p[1] for p in P)
k = 0.48 / (zmax - zmin); zc = (zmin + zmax) / 2
P = [[p[0] * k, (p[1] - ymin) * k, (p[2] - zc) * k] for p in P]
print('tinggi', round(max(p[1] for p in P), 3), 'panjang+ekor', round(max(p[2] for p in P) - min(p[2] for p in P), 3))

# titik putar tiap bagian: rata-rata vertex bagian itu yang bertetangga dengan bagian lain (sambungan)
nb = {i: set() for i in range(len(P))}
tris = []  # (i0,i1,i2, l0,l1,l2)
for ls, tot in POLY:
    vi = LV[ls:ls + tot]; li = list(range(ls, ls + tot))
    for a in range(len(vi)):
        nb[vi[a]].add(vi[(a + 1) % len(vi)]); nb[vi[(a + 1) % len(vi)]].add(vi[a])
    for t in range(1, tot - 1):
        tris.append((vi[0], vi[t], vi[t + 1], li[0], li[t], li[t + 1]))
piv = {}
for pt in range(1, 7):
    seam = [i for i in range(len(P)) if VP[i] == pt and any(VP[j] != pt for j in nb[i])]
    if not seam: seam = [i for i in range(len(P)) if VP[i] == pt]
    piv[pt] = [sum(P[i][c] for i in seam) / len(seam) for c in range(3)]
    print('pivot', pt, [round(c, 3) for c in piv[pt]], 'seam', len(seam))

# bagian segitiga: mayoritas vertex (kalau seri → bagian bukan-badan)
def tri_part(t):
    ps = [VP[t[0]], VP[t[1]], VP[t[2]]]
    for p in ps:
        if ps.count(p) >= 2: return p
    return next((p for p in ps if p), 0)

def samp(u, v):
    x = min(IW - 1, max(0, int(u % 1 * IW))); y = min(IH - 1, max(0, int((1 - v % 1) * IH)))
    # rata-rata 3x3 supaya bulu halus tidak berisik
    r = g = b = n = 0
    for dx in (-2, 0, 2):
        for dy in (-2, 0, 2):
            q = px[min(IW - 1, max(0, x + dx)), min(IH - 1, max(0, y + dy))]; r += q[0]; g += q[1]; b += q[2]; n += 1
    return (r // n, g // n, b // n)

pos = []; col = []; prt = []
# urutkan per bagian supaya JS cukup memotong rentang
tl = sorted(tris, key=tri_part)
for t in tl:
    pt = tri_part(t); prt.append(pt)
    for c in range(3):
        p = P[t[c]]; pos += [round(p[0] * 8000), round(p[1] * 8000), round(p[2] * 8000)]
        col += list(samp(*UV[t[3 + c]]))
cnt = [prt.count(i) for i in range(7)]
print('segitiga', len(tl), 'per bagian', cnt)

b64 = lambda b: base64.b64encode(b).decode()
out = ('/* DATA model kucing (dibuat scripts/bake-kucing.py, jangan diedit manual).\n'
       '   "Lowpoly Siamese Cat" oleh Gwinna — CC-BY 3.0 (blendswap.com/blends/view/57118).\n'
       '   pos: Int16 per sudut segitiga (/8000 = satuan dunia), col: RGB asli tekstur per sudut, n: jumlah segitiga per bagian\n'
       '   (0 badan, 1 kepala, 2 kaki depan kiri, 3 kaki depan kanan, 4 kaki belakang kiri, 5 kaki belakang kanan, 6 ekor),\n'
       '   piv: titik putar bagian 1..6 (sambungan ke badan). */\n'
       'const KUCING_DATA={pos:"%s",col:"%s",n:%s,piv:%s};\n') % (
    b64(struct.pack('<%dh' % len(pos), *pos)), b64(bytes(col)), json.dumps(cnt),
    json.dumps({str(k): [round(c, 4) for c in v] for k, v in piv.items()}))
open(sys.argv[3], 'w', encoding='utf-8', newline='\n').write(out)
print('ukuran file', len(out))
