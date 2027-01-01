"""Convert a private Match Attendance CSV on stdin into the public lineup snapshot."""
import csv
import datetime
import json
import sys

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
if not fixtures:
    raise ValueError("No confirmed appearances")
print("// Confirmed Match Attendance entries. Keep exact player names and fixture identities.")
print("const clubLineups = {")
for key, fixture in sorted(fixtures.items()):
    print(f'  "{key}": ' + json.dumps(fixture, separators=(",", ":"), ensure_ascii=False) + ",")
print("};")
