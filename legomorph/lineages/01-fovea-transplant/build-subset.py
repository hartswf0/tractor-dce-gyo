#!/usr/bin/env python3
"""Build parts-subset.json for lineage 01-fovea-transplant.

Reads the two registries (nabugo-parts.json, nabugo-ports.json), LDConfig.ldr and
compatibility.json, and writes only the rows the starter pile uses.

Second method (SCION section 8, correlated blind spot): every part is also read
from ldraw/parts/*.dat by walking sub-file references. Stud primitives and the
bounding box found that way are compared with the registry rows. A part that the
registries lack (the contract names one) takes its row from the .dat walk and is
marked src "ldraw-dat".

Run from anywhere:  python3 build-subset.py
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
LDRAW = os.path.join(ROOT, "ldraw")

PILE = [["3001", 4], ["3003", 4], ["3004", 4], ["3005", 4], ["3020", 4], ["3022", 4],
        ["3023", 2], ["3024", 2], ["3039", 2], ["3068b", 2]]
COLOURS = [4, 1, 14, 2, 15, 25, 27, 71]
AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]

# Stud primitives by file name. Male studs protrude; the rest are underside tubes.
MALE = re.compile(r"^(stud|stud2|stud2a|studp01|studel|stud10|stud15|stud17a?)\.dat$")
TUBE = re.compile(r"^(stud3a?|stud4a?|stud4s|stud4f\d*[a-z]*|stud16)\.dat$")

_cache = {}


def find(name):
    name = name.replace("\\", "/").lower()
    for sub in ("parts", "p", "models"):
        p = os.path.join(LDRAW, sub, name)
        if os.path.exists(p):
            return p
    return None


def load(name):
    if name in _cache:
        return _cache[name]
    path = find(name)
    rows = []
    if path:
        with open(path, encoding="utf-8", errors="replace") as fh:
            for line in fh:
                tok = line.split()
                if tok and tok[0] in ("1", "2", "3", "4"):
                    rows.append(tok)
    _cache[name] = rows
    return rows


def mul(A, B):  # 3x4 affine compose: A after B
    Ra, ta, Rb, tb = A[0], A[1], B[0], B[1]
    R = [[sum(Ra[i][k] * Rb[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    t = [sum(Ra[i][k] * tb[k] for k in range(3)) + ta[i] for i in range(3)]
    return (R, t)


def app(A, p):
    return [sum(A[0][i][k] * p[k] for k in range(3)) + A[1][i] for i in range(3)]


def walk(name, M, out):
    for tok in load(name):
        if tok[0] == "1":
            v = list(map(float, tok[2:14]))
            child = " ".join(tok[14:]).lower().replace("\\", "/")
            C = ([v[3:6], v[6:9], v[9:12]], v[0:3])
            W = mul(M, C)
            base = child.split("/")[-1]
            if MALE.match(base) or TUBE.match(base):
                o = app(W, [0, 0, 0])
                tip = app(W, [0, -1, 0])  # a stud primitive rises along its own -Y
                n = [tip[i] - o[i] for i in range(3)]
                ln = sum(x * x for x in n) ** 0.5 or 1
                out["studs" if MALE.match(base) else "tubes"].append(
                    {"p": [round(x, 3) for x in o], "n": [round(x / ln, 3) for x in n]})
            walk(child, W, out)
        else:
            k = {"2": 2, "3": 3, "4": 4}[tok[0]]
            v = list(map(float, tok[2:2 + 3 * k]))
            for i in range(k):
                q = app(M, v[3 * i:3 * i + 3])
                for a in range(3):
                    out["lo"][a] = min(out["lo"][a], q[a])
                    out["hi"][a] = max(out["hi"][a], q[a])


def read_dat(pid):
    out = {"studs": [], "tubes": [], "lo": [1e9] * 3, "hi": [-1e9] * 3}
    walk(pid + ".dat", ([[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0, 0, 0]), out)
    return out


def axis_index(n):
    best = max(range(6), key=lambda i: sum(AXES[i][k] * n[k] for k in range(3)))
    return best


def main():
    parts_reg = {p["id"]: p for p in json.load(open(os.path.join(ROOT, "nabugo-parts.json")))["parts"]}
    ports_reg = json.load(open(os.path.join(ROOT, "nabugo-ports.json")))
    ports_map = ports_reg["map"]
    rules = json.load(open(os.path.join(ROOT, "ldraw-affordance", "library", "compatibility.json")))

    colours = {}
    for line in open(os.path.join(LDRAW, "LDConfig.ldr"), encoding="utf-8", errors="replace"):
        m = re.match(r"0 !COLOUR (\S+)\s+CODE\s+(\d+)\s+VALUE (#\w+)\s+EDGE (#\w+)", line)
        if m and int(m.group(2)) in COLOURS:
            colours[m.group(2)] = {"name": m.group(1), "value": m.group(3), "edge": m.group(4)}

    parts, audit = {}, []
    for pid, _n in PILE:
        dat = read_dat(pid)
        dat_b = [round(dat["lo"][0], 2), round(dat["lo"][1], 2), round(dat["lo"][2], 2),
                 round(dat["hi"][0], 2), round(dat["hi"][1], 2), round(dat["hi"][2], 2)]
        dat_ports = [[0] + [int(round(x)) if abs(x - round(x)) < 1e-6 else x for x in s["p"]] + [axis_index(s["n"])]
                     for s in dat["studs"]]
        dat_ports += [[1] + [int(round(x)) if abs(x - round(x)) < 1e-6 else x for x in s["p"]] + [axis_index([-c for c in s["n"]])]
                      for s in dat["tubes"]]
        reg = parts_reg.get(pid)
        reg_ports = ports_map.get(pid)
        row = {"file": pid + ".dat"}
        if reg:
            row.update({"d": reg["d"], "b": reg["b"], "s": reg["s"], "src": "registry"})
        else:
            ext = [dat_b[3] - dat_b[0], dat_b[5] - dat_b[2]]
            row.update({"d": None, "b": dat_b, "s": [int(round(ext[0] / 20)), int(round(ext[1] / 20))], "src": "ldraw-dat"})
        if reg_ports is not None:
            row["ports"], row["portsSrc"] = reg_ports, "registry"
        else:
            row["ports"], row["portsSrc"] = dat_ports, "ldraw-dat"
        parts[pid] = row

        def studset(rows):
            return sorted(tuple(r[1:5]) for r in rows if r[0] == 0)
        a = {"part": pid, "partRow": "registry" if reg else "absent", "portRow": "registry" if reg_ports is not None else "absent",
             "datStuds": len(dat["studs"]), "datTubes": len(dat["tubes"]), "datBox": dat_b}
        if reg_ports is not None:
            a["studsAgree"] = studset(reg_ports) == studset(dat_ports)
            a["regStuds"] = len([r for r in reg_ports if r[0] == 0])
        if reg:
            a["boxAgree"] = all(abs(reg["b"][i] - dat_b[i]) < 0.51 for i in range(6))
            a["footprintAgree"] = (reg["s"][0] * 20 == reg["b"][3] - reg["b"][0]) and (reg["s"][1] * 20 == reg["b"][5] - reg["b"][2])
        audit.append(a)
        print(json.dumps(a))

    out = {
        "generated": "build-subset.py",
        "source": {"parts": "nabugo-parts.json", "ports": "nabugo-ports.json", "colours": "ldraw/LDConfig.ldr",
                   "rules": "ldraw-affordance/library/compatibility.json", "fallback": "ldraw/parts/*.dat"},
        "material": {
            "unit": "LDU", "pitch": 20,
            "axes": AXES,
            "portKinds": {
                "0": {"type": "stud", "gender": "male", "protrude": 4, "radius": 6},
                "1": {"type": "tube", "gender": "female", "protrude": 0, "radius": 0}
            },
            "receptor": {"type": "stud", "gender": "female", "axis": 2,
                         "note": "derived, not in the registry: an s[0] x s[1] lattice at pitch, centred on the box, on the box face along this axis"},
            "floor": {"y": 0, "studded": False},
            "up": [0, -1, 0],
            "layout": {"stage": 170, "r0": 230, "r1": 420, "margin": 8, "grid": 10}
        },
        "rules": rules,
        "colours": colours,
        "parts": parts,
        "pile": PILE,
        "audit": audit,
    }
    dst = os.path.join(HERE, "parts-subset.json")
    json.dump(out, open(dst, "w"), indent=1)
    print("wrote", dst, os.path.getsize(dst), "bytes")


if __name__ == "__main__":
    main()
