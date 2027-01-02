// Never infer attendance from goals, or from a different game on the same date.
function matchLineup(game) {
  const row = clubLineups[game.date];
  return row &&
    played(game) &&
    row.format === game.format &&
    row.opponent === game.opponent.trim()
    ? row.names
    : null;
}

function appearanceCounts(games) {
  const totals = new Map();
  for (const game of games)
    for (const name of matchLineup(game) || [])
      totals.set(name, (totals.get(name) || 0) + 1);
  return totals;
}

function playerGames(name) {
  return data.matches.filter((m) => matchLineup(m)?.includes(name));
}

function appearanceRecord(results) {
  const counts = appearanceCounts(results);
  if (!counts.size) return "";
  const best = Math.max(...counts.values());
  const names = [...counts]
    .filter(([, n]) => n === best)
    .map(([name]) => `<a href="#squad/${encodeURIComponent(name)}">${esc(name)}</a>`);
  return (
    '<h2>Most appearances</h2><p class="appearance-record"><strong>' +
    best +
    "</strong> " +
    names.join(" · ") +
    "</p>"
  );
}

function lineupSection(m) {
  const names = matchLineup(m);
  if (!names) return "";
  return (
    "<section><h2>Match squad · " +
    names.length +
    '</h2><ul class="match-roster">' +
    names
      .map(
        (name) =>
          "<li>" +
          (data.squad.some((p) => p.player === name)
            ? '<a href="#squad/' +
              encodeURIComponent(name) +
              '">' +
              esc(name) +
              "</a>"
            : esc(name)) +
          "</li>",
      )
      .join("") +
    "</ul></section>"
  );
}

// The original attendance archive ends on 13 Dec 2026. New games need explicit roles.
function defensiveRole(m, name) {
  if (!matchLineup(m)?.includes(name)) return "";
  const recorded = clubLineups[m.date].positions?.[name];
  const role = recorded ?? (m.date <= "2026-12-13"
    ? data.squad.find(p => p.player === name)?.position : "");
  if (role === "Goalkeeper" || role === "GK") return "GK";
  return role === "Defender" || role === "DEF" ? "DEF" : "";
}

function shutout(m) {
  return played(m) && (m.against === "0" || m.against === 0);
}

function defensiveRecords(games) {
  const records = new Map();
  for (const m of [...games].sort((a,b)=>a.date.localeCompare(b.date))) {
    for (const name of matchLineup(m) || []) {
      const role = defensiveRole(m, name);
      if (!role) continue;
      if (!records.has(name)) records.set(name, {
        name, apps:0, clean:0, GK:0, DEF:0, conceded:0, run:0, best:0, estimated:0
      });
      const r = records.get(name);
      r.apps++;
      if (!clubLineups[m.date].positions?.[name]) r.estimated++;
      r.conceded += Number(m.against);
      if (shutout(m)) {
        r.clean++;
        r[role]++;
        r.best = Math.max(r.best, ++r.run);
      } else r.run = 0;
    }
  }
  return records;
}

function defensiveProfile(name, games) {
  const r = defensiveRecords(games).get(name);
  if (!r) return "";
  return `<h2>Defensive record</h2>
    <p>${r.apps} appearances in goal or defence · Full team scores
    ${r.estimated ? " · Registered position used for " + r.estimated : ""}</p>
    <div class="career with-apps">
      <div><b>${r.clean}</b>Clean sheets</div>
      <div><b>${Math.round(100*r.clean/r.apps)}%</b>Clean sheet rate</div>
      <div><b>${(r.conceded/r.apps).toFixed(2)}</b>Team goals conceded per game</div>
      <div><b>${r.best}</b>Best clean sheet streak</div>
    </div>`;
}
