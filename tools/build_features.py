#!/usr/bin/env python3
"""Assembles features.json from the three part files and reports duplicates."""
import io, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from features_part1 import GROUPS
import features_part2  # noqa: F401  (registers G13-G24)
import features_part3  # noqa: F401  (registers G25-G35)

seen_ar, seen_en = {}, {}
items = []
n = 0
dups = []
for g in GROUPS:
    for ar, en, test in g["items"]:
        if ar in seen_ar or en in seen_en:
            dups.append((ar, en, seen_ar.get(ar) or seen_en.get(en)))
            continue
        n += 1
        fid = "F%03d" % n
        seen_ar[ar] = fid
        seen_en[en] = fid
        items.append({"id": fid, "g": g["id"], "ar": ar, "en": en, "t": test})

out = {
    "product": {"ar": "ابني", "en": "Ebni"},
    "groups": [{"id": g["id"], "ar": g["ar"], "en": g["en"],
                "count": len([i for i in items if i["g"] == g["id"]])} for g in GROUPS],
    "count": len(items),
    "items": items,
}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'features.json')
io.open(path, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
print("items:", len(items), "duplicates dropped:", len(dups))
for d in dups:
    print("  DUP:", d[0][:50], "->", d[2])
kinds = {}
for it in items:
    kinds[it["t"]["k"]] = kinds.get(it["t"]["k"], 0) + 1
print("kinds:", kinds)
for g in out["groups"]:
    print(" ", g["id"], g["count"], g["ar"])
