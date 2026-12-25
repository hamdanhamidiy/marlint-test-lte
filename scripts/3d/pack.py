"""Memadatkan hasil render PNG menjadi WebP di public/images/3d.

Pakai: python scripts/3d/pack.py <folder render berisi obj/, ship/, seq/>
"""
import glob
import os
import sys

import numpy as np
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'images', '3d')


def save(im, name, quality=86):
    path = os.path.join(OUT, name + '.webp')
    im.save(path, quality=quality, method=6, alpha_quality=90)
    return os.path.getsize(path)


def soft_edge(im, margin=0.065):
    """Pudarkan bayangan di tepi pangkasan; objeknya sendiri selalu berada di dalam margin ini."""
    a = np.asarray(im).astype(float)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / (margin * w)
    a[..., 3] *= np.clip(edge, 0, 1)
    return Image.fromarray(a.round().astype('uint8'), 'RGBA')


total = 0
for f in sorted(glob.glob(os.path.join(SRC, 'obj', '*.png'))) + [os.path.join(SRC, 'ship', 'kapal.png')]:
    if not os.path.exists(f):
        continue
    im = Image.open(f).convert('RGBA')
    # Rapatkan ke isinya lalu beri bingkai persegi, supaya semua objek tampil sama besar.
    box = im.getchannel('A').point(lambda v: 255 if v > 70 else 0).getbbox()
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    side = max(box[2] - box[0], box[3] - box[1]) * 1.16
    crop = im.crop(tuple(round(v) for v in (cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)))
    total += save(soft_edge(crop.resize((760, 760), Image.LANCZOS)), os.path.basename(f)[:-4])
for name in ('depan', 'sisi', 'belakang'):
    f = os.path.join(SRC, 'ship', name + '.png')
    if os.path.exists(f):
        total += save(Image.open(f).convert('RGBA'), 'kapal-' + name, 88)
seq = sorted(glob.glob(os.path.join(SRC, 'seq', '*.png')))
for f in seq:
    total += save(Image.open(f).convert('RGBA'), 'putar/' + os.path.basename(f)[:-4], 74)
print(f'{total / 1024:.0f} KB, {len(seq)} frame putaran')
