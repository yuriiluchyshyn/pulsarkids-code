"""
Аватари дитини: три квадратні аркуші з Kling у raw_avatars/ (сітка 2×2, клітинки розділені тонкими чорними лініями,
на кожній — мультяшна дитина ≈8 років по груди, типажі — README.md):
  sheet_a.png — дівчатка 1 2 / 3 4,  sheet_b.png — хлопчики 1 2 / 3 4,  sheet_c.png — дівчатка 5 6 / хлопчики 5 6
→ 12 прозорих WebP 512×512: game/public/assets/avatars/<boy|girl>_0<1..6>.webp

Клітинки — за чорними лініями посередині аркуша. Фон прибирається заливанням від верхнього й
бічних країв клітинки; фігура обрізана нижньою лінією сітки. Скрипт попереджає, якщо фігура торкається верху чи боку
клітинки — тоді волосся обрізане й аркуш треба перегенерувати.

Запуск (з цієї папки): python3.14 -m venv .venv && .venv/bin/pip install pillow; .venv/bin/python slice.py
"""
from collections import deque
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = HERE / '../../../../game/public/assets/avatars'
SIZE = 512
# Lighter than this, and nearly grey, is background.
LIGHT = 232
GREY = 24
DARK = 90
# Which child sits in each cell, reading top-left, top-right, bottom-left, bottom-right.
SHEETS = {
    'sheet_a.png': ('girl_01', 'girl_02', 'girl_03', 'girl_04'),
    'sheet_b.png': ('boy_01', 'boy_02', 'boy_03', 'boy_04'),
    'sheet_c.png': ('girl_05', 'girl_06', 'boy_05', 'boy_06'),
}


def is_bg(p):
    r, g, b = p[:3]
    return min(r, g, b) >= LIGHT and max(r, g, b) - min(r, g, b) <= GREY


def lines(img, vertical):
    """Positions of the thin dark lines that run along most of the sheet (vertical: x of columns, else y of rows)."""
    w, h = img.size
    px = img.load()
    n, m = (w, h) if vertical else (h, w)
    at = (lambda i, j: px[i, j]) if vertical else (lambda i, j: px[j, i])
    hits = [i for i in range(n) if sum(1 for j in range(0, m, 4) if max(at(i, j)[:3]) < DARK) > 0.7 * (m / 4)]
    groups = []
    for i in hits:
        if groups and i - groups[-1][-1] <= 3:
            groups[-1].append(i)
        else:
            groups.append([i])
    return [(g[0], g[-1]) for g in groups]


def spans(img, vertical):
    """The two columns (vertical) or rows of the 2×2 grid: split at the dark line nearest the middle of the sheet."""
    size = img.size[0 if vertical else 1]
    found = [g for g in lines(img, vertical) if abs((g[0] + g[1]) / 2 - size / 2) < size / 10]
    if not found:
        raise SystemExit(f'no {"vertical" if vertical else "horizontal"} grid line near the middle')
    a, b = min(found, key=lambda g: abs((g[0] + g[1]) / 2 - size / 2))
    # The sheet may also have a thin frame round its edge: stay a few pixels inside.
    return [(6, a - 4), (b + 5, size - 6)]


def clear_holes(cell: Image.Image):
    """Background shut inside the figure (between braids and neck, between curls) is cleared too. Kept: the whites
    of the eyes (a band across the middle of the face) and white clothes (a patch that reaches the bottom edge or sits low in the middle, under the neck)."""
    w, h = cell.size
    px = cell.load()
    left, top, right, bottom = cell.getbbox()
    fw, fh = right - left, bottom - top
    seen = bytearray(w * h)
    for y0 in range(top, bottom):
        for x0 in range(left, right):
            if seen[y0 * w + x0] or not px[x0, y0][3] or not is_bg(px[x0, y0]):
                continue
            seen[y0 * w + x0] = 1
            q, pts = deque([(x0, y0)]), []
            while q:
                x, y = q.popleft()
                pts.append((x, y))
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and px[nx, ny][3] and is_bg(px[nx, ny]):
                        seen[ny * w + nx] = 1
                        q.append((nx, ny))
            cx = (sum(p[0] for p in pts) / len(pts) - left) / fw
            cy = (sum(p[1] for p in pts) / len(pts) - top) / fh
            eye = 0.25 <= cx <= 0.78 and 0.30 <= cy <= 0.50
            clothes = max(p[1] for p in pts) >= bottom - 3 or (cy >= 0.64 and 0.3 <= cx <= 0.7)
            if len(pts) >= 20 and not eye and not clothes:
                for x, y in pts:
                    px[x, y] = (255, 255, 255, 0)


def cut(cell: Image.Image) -> Image.Image:
    cell = cell.convert('RGBA')
    w, h = cell.size
    px = cell.load()
    seen = bytearray(w * h)
    q = deque([(x, 0) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)])
    floor = h  # the body is cut by the bottom grid line; its clothes are coloured, so the flood stops at them
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= floor or seen[y * w + x] or not is_bg(px[x, y]):
            continue
        seen[y * w + x] = 1
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    for y in range(h):
        for x in range(w):
            if seen[y * w + x]:
                px[x, y] = (255, 255, 255, 0)
    clear_holes(cell)
    # The white fringe left round the hair: light pixels touching the cleared background go too (two passes).
    for _ in range(2):
        edge = [(x, y) for y in range(1, h - 1) for x in range(1, w - 1)
                if px[x, y][3] and min(px[x, y][:3]) >= 200
                and any(px[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in edge:
            px[x, y] = (255, 255, 255, 0)
    box = cell.getbbox()
    # Hair cut by the cell border shows as a figure reaching the top or a side of its cell.
    clipped = box[0] <= 1 or box[1] <= 1 or box[2] >= w - 1
    return cell.crop(box), clipped


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for sheet, names in SHEETS.items():
        img = Image.open(HERE / 'raw_avatars' / sheet).convert('RGBA')
        cols, rows = spans(img, True), spans(img, False)
        cells = [(l, t, r, b) for t, b in rows for l, r in cols]
        for name, box in zip(names, cells):
            f, clipped = cut(img.crop(box))
            if clipped:
                print(f'  ! {name}: the figure touches the top or a side of its cell — hair may be cut')
            scale = min(SIZE / f.width, SIZE / f.height)
            f = f.resize((round(f.width * scale), round(f.height * scale)), Image.LANCZOS)
            square = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
            square.paste(f, ((SIZE - f.width) // 2, SIZE - f.height), f)
            square.save(OUT / f'{name}.webp', 'WEBP', quality=88, method=6)
            print(name, f.size)


if __name__ == '__main__':
    main()
