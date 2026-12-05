"""Form ratios of reference or own STLs, read off the outline. Z up.

    ~/Projects/Assets/cad/.venv/bin/python -I ratios.py [--group] a.stl [b.stl ...]
    ~/Projects/Assets/cad/.venv/bin/python -I ratios.py --axis a.stl [b.stl ...]
    ~/Projects/Assets/cad/.venv/bin/python -I ratios.py --test

w d       width and depth over height, width is the larger of the two
solid     outline with its holes filled over its convex hull, 1.00 is a plain block
open      share of the filled outline that is see-through
profile   outer width at ten heights, foot first, 100 is the widest
breaks    length share of creases at 10-30, 30-60, 60-100 degrees and sharper
--group   one line per folder: median, quartiles of the single numbers. A mixed folder has
          no meaningful profile; sort it by looking first.
Outline is the view across the wider side. A texture cut-out reads as a solid card.

--axis    along the longest axis, for horns, spines, limbs, segmented bodies, any pose
slender   length over the widest section
taper     section radius at ten stations, wider end first, 100 is the widest
bend      degrees between the first and last fifth of the centreline
rings     swellings along the axis: count, median pitch over length, pitch growth from one to
          the next (1.00 even, under 1 closing up toward the narrow end), depth over the widest radius,
          read about 0.05 high on close rings
"""
import sys
from pathlib import Path

import numpy as np
import trimesh
from PIL import Image, ImageDraw
from scipy.ndimage import binary_fill_holes
from scipy.spatial import ConvexHull

PX = 400


def ratios(m):
    size = np.ptp(m.bounds, axis=0)
    if size.min() < 0 or size[2] <= 0 or max(size[:2]) <= 0:
        raise ValueError("flat or empty mesh")
    ax = 0 if size[0] >= size[1] else 1
    uv = m.triangles[:, :, [ax, 2]] - m.bounds[0][[ax, 2]]
    k = PX / max(size[ax], size[2])
    img = Image.new("1", (int(size[ax] * k) + 3, int(size[2] * k) + 3))
    draw = ImageDraw.Draw(img)
    for t in uv * k + 1:
        draw.polygon([tuple(p) for p in t], fill=1, outline=1)
    mask = np.array(img)
    full = binary_fill_holes(mask)
    ys, xs = np.nonzero(full)
    corners = np.concatenate([np.c_[xs + a, ys + b] for a in (0, 1) for b in (0, 1)])
    rows = [np.ptp(np.flatnonzero(r)) + 1 if r.any() else 0 for r in full[1:-1]]
    prof = np.array([np.median(b) for b in np.array_split(rows, 10)])
    ang, edge = np.degrees(m.face_adjacency_angles), m.face_adjacency_edges
    ln = np.linalg.norm(np.diff(m.vertices[edge], axis=1)[:, 0], axis=1)
    cut = [ln[(ang >= a) & (ang < b)].sum() for a, b in ((10, 30), (30, 60), (60, 100), (100, 181))]
    return {"w": size[ax] / size[2], "d": size[1 - ax] / size[2], "solid": full.sum() / ConvexHull(corners).volume,
                "open": 1 - mask.sum() / full.sum(), "profile": (100 * prof / prof.max()).round().astype(int).tolist(),
                "breaks": (100 * np.array(cut) / max(sum(cut), 1e-9)).round().astype(int).tolist()}


def axis(m, n=160, seed=0):
    pts = m.sample(60000, seed=seed)
    c = pts - pts.mean(axis=0)
    a = np.linalg.svd(c, full_matrices=False)[2][0]
    t = c @ a
    edges = np.linspace(t.min(), t.max(), n + 1)
    idx = np.clip(np.digitize(t, edges) - 1, 0, n - 1)
    rad, mid = np.zeros(n), np.zeros((n, 3))
    for i in range(n):
        q = c[idx == i]
        if len(q) < 8:
            rad[i], mid[i] = np.nan, np.nan
            continue
        mid[i] = q.mean(axis=0)
        off = q - mid[i] - np.outer((q - mid[i]) @ a, a)
        rad[i] = np.percentile(np.linalg.norm(off, axis=1), 90)
    ok = ~np.isnan(rad)
    rad, mid = np.interp(np.arange(n), np.flatnonzero(ok), rad[ok]), mid[ok]
    if rad[: n // 2].mean() < rad[n // 2:].mean():
        rad, mid = rad[::-1], mid[::-1]
    f = max(len(mid) // 5, 2)
    d0, d1 = mid[f] - mid[0], mid[-1] - mid[-f - 1]
    bend = np.degrees(np.arccos(np.clip(d0 @ d1 / (np.linalg.norm(d0) * np.linalg.norm(d1) + 1e-12), -1, 1)))
    from scipy.ndimage import uniform_filter1d
    from scipy.signal import find_peaks
    rel = rad - uniform_filter1d(rad, n // 6, mode="nearest")
    pk, pr = find_peaks(rel, prominence=0.08 * rad.max(), distance=3)
    pitch = np.diff(pk)
    grow = float(np.exp(np.median(np.log(pitch[1:] / pitch[:-1])))) if len(pitch) > 1 else float("nan")
    length = np.ptp(t)
    return {"slender": length / (2 * rad.max()), "taper": (100 * np.array([b.mean() for b in np.array_split(rad, 10)]) / rad.max()).round().astype(int).tolist(),
                "bend": bend, "rings": len(pk), "pitch": float(np.median(pitch)) / n if len(pitch) else float("nan"), "grow": grow,
                "depth": float(np.median(pr["prominences"])) / rad.max() if len(pk) else 0.0}


def aline(r):
    return (f"slender {r['slender']:.1f} | taper {r['taper']} | bend {r['bend']:.0f} | rings {r['rings']} "
            f"pitch {r['pitch']:.3f} grow {r['grow']:.2f} depth {r['depth']:.2f}")


def line(r):
    return (f"w {r['w']:.2f} d {r['d']:.2f} | solid {r['solid']:.2f} | open {r['open']:.2f} | "
            f"profile {r['profile']} | breaks {r['breaks']}")


def test():
    r = ratios(trimesh.creation.box((20, 10, 40)))
    assert abs(r["w"] - 0.5) < 1e-6 and r["solid"] > 0.97 and r["open"] < 0.01 and r["breaks"][2] == 100, r
    foot = trimesh.creation.box(bounds=((-20, -5, 0), (20, 5, 20)))
    r = ratios(trimesh.util.concatenate([foot, trimesh.creation.box(bounds=((-10, -5, 20), (10, 5, 40)))]))
    assert r["profile"][0] == 100 and 48 <= r["profile"][-1] <= 52 and 0.83 < r["solid"] < 0.89, r
    bars = [trimesh.creation.box(bounds=b) for b in (((0, 0, 0), (40, 2, 10)), ((0, 0, 30), (40, 2, 40)),
                                                     ((0, 0, 10), (10, 2, 30)), ((30, 0, 10), (40, 2, 30)))]
    assert abs(ratios(trimesh.util.concatenate(bars))["open"] - 0.25) < 0.02
    r = axis(trimesh.creation.cone(5, 60, sections=48))
    assert 5.5 < r["slender"] < 6.5 and r["taper"][0] >= 90 and r["taper"][-1] < 12 and r["bend"] < 3 and r["rings"] == 0, r
    rings = trimesh.util.concatenate([trimesh.creation.cylinder(3, 100)] +
                                     [trimesh.creation.cylinder(5, 3).apply_translation((0, 0, z)) for z in range(-40, 41, 10)])
    r = axis(rings)
    assert r["rings"] in (8, 9) and 0.95 < r["grow"] < 1.05 and 0.35 < r["depth"] < 0.5, r
    print("ok")


def main(argv):
    if argv == ["--test"]:
        return test()
    if argv[:1] == ["--axis"]:
        for f in argv[1:]:
            print(f"{Path(f).parent.name}/{Path(f).stem} | {aline(axis(trimesh.load(f, force='mesh')))}")
        return None
    group = argv[:1] == ["--group"]
    files = argv[group:]
    if not files:
        raise SystemExit(__doc__)
    kinds = {}
    for f in files:
        try:
            r = ratios(trimesh.load(f, force="mesh"))
        except (ValueError, OSError) as e:   # flat, empty or unreadable mesh
            print(f"{f} | skipped: {e}", file=sys.stderr)
            continue
        kinds.setdefault(Path(f).parent.name, []).append(r)
        if not group:
            print(f"{Path(f).parent.name}/{Path(f).stem} | {line(r)}")
    for k, rs in kinds.items() if group else ():
        q = {n: np.percentile([r[n] for r in rs], (25, 50, 75)) for n in ("w", "d", "solid", "open")}
        print(f"{k} n={len(rs)} | " + " | ".join(f"{n} {b:.2f} ({a:.2f}-{c:.2f})" for n, (a, b, c) in q.items())
              + f" | breaks {np.median([r['breaks'] for r in rs], axis=0).round().astype(int).tolist()}")


if __name__ == "__main__":
    main(sys.argv[1:])
