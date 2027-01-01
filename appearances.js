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
