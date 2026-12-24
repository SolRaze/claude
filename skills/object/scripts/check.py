"""Print check on exported STLs, each read as it stands: Z up, lowest point on the bed.

    ~/Projects/Assets/cad/.venv/bin/python -I check.py [--nozzle 0.4] out/a.stl [out/b.stl ...]
    ~/Projects/Assets/cad/.venv/bin/python -I check.py --test

bed       contact area, and height over the narrow side of the contact's box
overhang  down-facing area past 45 degrees, flat part apart: flat is a bridge or needs support
wall      thinnest of SAMPLES rays shot inward, and the share under two lines, or two layers
          for a ray that runs up or down through a skin lying in the layer plane. Sampled: a
          clean result misses places smaller than the ray spacing, a thin one is real
Exit 1 when any line is marked LOOK. A LOOK is a place to judge, not a verdict.
"""
import sys

import numpy as np
import trimesh

LINE = {0.4: 0.45, 0.8: 0.85}  # extrusion width per nozzle, two lines is the least wall
LAYER = {0.4: 0.20, 0.8: 0.30}  # layer per nozzle, two layers is the least skin lying in the layer plane
SAMPLES = 600
BED_MIN, SLENDER = 100.0, 4.0  # mm2, height over narrow side
FLAT_MIN = 25.0                # mm2 of flat ceiling worth a look
EPS = 0.02


def walls(m, rng):
    """(thickness, point) per ray that leaves through a face looking back at it."""
    idx = rng.choice(len(m.faces), SAMPLES, p=m.area_faces / m.area)
    r = np.sqrt(rng.random((SAMPLES, 1)))
    s = rng.random((SAMPLES, 1))
    tri = m.triangles[idx]
    pts = (1 - r) * tri[:, 0] + r * (1 - s) * tri[:, 1] + r * s * tri[:, 2]
    a, e1, e2 = m.triangles[:, 0], m.triangles[:, 1] - m.triangles[:, 0], m.triangles[:, 2] - m.triangles[:, 0]
    out = []
    for p, n in zip(pts, m.face_normals[idx]):  # Moller-Trumbore, one ray against every face
        d = -n
        h = np.cross(d, e2)
        det = np.einsum("ij,ij->i", e1, h)
        with np.errstate(divide="ignore", invalid="ignore"):
            f = 1 / det
            t0 = p - a
            u = f * np.einsum("ij,ij->i", t0, h)
            q = np.cross(t0, e1)
            v = f * (q @ d)
            t = f * np.einsum("ij,ij->i", e2, q)
            hit = (np.abs(det) > 1e-12) & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > EPS)
        if not hit.any():
            continue
        k = np.flatnonzero(hit)[np.argmin(t[hit])]
        if m.face_normals[k] @ n < -0.7:  # a glancing exit is a corner, not a wall
            out.append((t[k], p, abs(n[2]) > 0.9))
    return out


def check(m, nozzle):
    lo, hi = m.bounds
    n, area, top = m.face_normals[:, 2], m.area_faces, m.triangles[:, :, 2].max(axis=1)
    bed = (top < lo[2] + EPS) & (n < -0.99)
    down = (n < -0.7072) & ~bed
    flat = down & (n < -0.99)
    contact = area[bed].sum()
    foot = m.triangles[bed].reshape(-1, 3)[:, :2]
    slender = (hi[2] - lo[2]) / max(np.ptp(foot, axis=0).min(), EPS) if bed.any() else np.inf
    w = walls(m, np.random.default_rng(0))
    least = lambda flat: 2 * (LAYER if flat else LINE)[nozzle]
    res = [(contact < BED_MIN or slender > SLENDER, f"bed {contact:.0f} mm2, height {slender:.1f}x the narrow side"),
           (area[flat].sum() > FLAT_MIN or area[down & ~flat].sum() > FLAT_MIN,
            f"overhang {area[down & ~flat].sum():.0f} mm2 sloped, {area[flat].sum():.0f} mm2 flat")]
    if w:
        t, p, sk = min(w, key=lambda x: x[0] / least(x[2]))
        under = sum(x[0] < least(x[2]) - 0.01 for x in w) / len(w)
        kind = "skin" if sk else "wall"
        res.append((under > 0, f"{kind} {t:.2f} at {p.round(1).tolist()}, {under:.0%} of rays under their least, {kind} {least(sk):.2f}"))
    if not m.is_watertight:
        res.append((True, "mesh open"))
    return res


def test():
    box = trimesh.creation.box((20, 20, 10))
    assert not any(bad for bad, _ in check(box, 0.8)), check(box, 0.8)
    thin = check(trimesh.creation.box((40, 1.0, 10)), 0.8)
    assert thin[0][0] and thin[2][0] and "wall 1.00" in thin[2][1], thin
    assert not check(trimesh.creation.box((40, 40, 0.8)), 0.8)[2][0], "0.8 skin is two 0.3 layers"
    assert check(trimesh.creation.box((40, 40, 0.5)), 0.8)[2][0]
    assert not check(trimesh.creation.box((40, 1.0, 10)), 0.4)[2][0]
    table = trimesh.boolean.union([trimesh.creation.box(bounds=((-5, -5, 0), (5, 5, 10))),
                                   trimesh.creation.box(bounds=((-20, -20, 8), (20, 20, 12)))], engine="manifold")
    r = check(table, 0.8)
    assert r[1][0] and "1500 mm2 flat" in r[1][1], r
    print("ok")


def main(argv):
    if argv == ["--test"]:
        return test()
    nozzle = 0.8
    if argv[:1] == ["--nozzle"]:
        nozzle, argv = float(argv[1]), argv[2:]
    if nozzle not in LINE or not argv:
        raise SystemExit(__doc__)
    bad = False
    for f in argv:
        print(f"{f} | nozzle {nozzle}")
        for look, line in check(trimesh.load(f, force="mesh"), nozzle):
            bad |= bool(look)
            print(f"  {'LOOK' if look else 'ok  '} {line}")
    return int(bad)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
