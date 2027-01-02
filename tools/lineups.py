"""Convert a private Match Attendance CSV on stdin into the public lineup snapshot."""
import csv
import datetime
import json
import sys
import re

fixtures = {}
for row in csv.DictReader(sys.stdin):
    if row["Status"].strip() != "Played":
        continue
    raw = row["Match date"].strip()
    day = (datetime.date.fromisoformat(raw) if "-" in raw else
           datetime.datetime.strptime(raw, "%d %b %Y").date())
    key = day.isoformat()
    name, opponent, fmt = (row[k].strip() for k in ("Player", "Opponent", "Format"))
    if not all((name, opponent, fmt)) or fmt not in ("11-A-Side", "5-A-Side"):
        raise ValueError(f"Check player, opponent or format for {key}")
    fixture = fixtures.setdefault(key, {"opponent": opponent, "format": fmt, "names": []})
    if (fixture["opponent"], fixture["format"]) != (opponent, fmt):
        raise ValueError(f"Multiple fixtures on {key} need separate identifiers")
    if name in fixture["names"]:
        raise ValueError(f"Duplicate player on {key}: {name}")
    fixture["names"].append(name)
    # Publish only a role category. Any explicit non-defensive role stops fallback.
    roles = [row.get(k, "").strip().upper() for k in ("Position", "Other positions")]
    if any(roles):
        tokens = set(re.split(r"[,;/|+\s]+", " ".join(roles)))
        role = "OTHER"
        if tokens & {"GK", "GOALKEEPER", "KEEPER"}:
            role = "GK"
        elif tokens & {"DEF", "DF", "DEFENDER", "CB", "RB", "LB", "RWB", "LWB", "LCB", "RCB", "WB"}:
            role = "DEF"
        fixture.setdefault("positions", {})[name] = role
if not fixtures:
    raise ValueError("No confirmed appearances")
print("// Confirmed Match Attendance entries. Keep exact player names and fixture identities.")
print("const clubLineups = {")
for key, fixture in sorted(fixtures.items()):
    print(f'  "{key}": ' + json.dumps(fixture, separators=(",", ":"), ensure_ascii=False) + ",")
print("};")
