function matchHeader(key, matches) {
  const tabs = {
    fixtures: "All matches",
    upcoming: "Fixtures",
    results: "Results",
    seasons: "Season stats",
  };
  const links = Object.entries(tabs)
    .map(
      ([id, title]) =>
        `<a href="#${id}" ${id === key ? 'aria-current="page"' : ""}>${title}</a>`,
    )
    .join("");
  return `<div class="match-nav"><div class="wrap">${links}</div></div>
 <section class="match-heading"><div class="wrap">
 <div class="row"><h1><img src="titles/${key}.svg?v=edges1" alt="${routes[key]}"></h1>
 <label>Season ${select(
   "match season",
   matches.map((m) => m.season),
   matchSeason,
 ).replace("All match seasons", "All seasons")}</label></div>
 ${feeds.database ? buttons(["11-A-Side", "5-A-Side"], format, "format") : ""}
 </div></section>`;
}
function matchList(key, results, upcoming) {
  const groups = new Map();
  const games =
    key === "results"
      ? results
      : key === "upcoming"
        ? upcoming
        : [...upcoming, ...results];
  for (const m of games) {
    if (matchSeason && m.season !== matchSeason) continue;
    const month = new Date(m.date + "T00:00Z").toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(m);
  }
  if (!groups.size)
    return empty(
      key === "upcoming"
        ? 'No fixtures announced for this selection. <a href="#results">View results →</a>'
        : "No matches for this selection.",
    );
  return [...groups]
    .map(
      ([month, list]) =>
        `<section class="month"><h2>${month}</h2>${list.map(matchLine).join("")}</section>`,
    )
    .join("");
}
function matchLine(m) {
  const day = new Date(m.date + "T00:00Z").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const outcome = played(m)
    ? m.outcome ||
      (+m.for === +m.against ? "Draw" : +m.for > +m.against ? "Win" : "Loss")
    : "";
  const name = m.opponent === "N/A" ? "Opponent unlisted" : m.opponent;
  const letters =
    m.opponent === "N/A"
      ? "?"
      : name
          .split(/\s+/)
          .map((word) => word[0])
          .join("")
          .slice(0, 3)
          .toUpperCase();
  const album = albums.find(
    ([title, d]) =>
      title === "BWM vs " + name.replace(/ Utd$/, " United") &&
      Date.parse(d + " UTC") === Date.parse(m.date),
  );
  const credits = [
    ["Scorers", m.scorers],
    ["Assists", m.assists],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `<div><b>${k}</b>${esc(v)}</div>`)
    .join("");
  return `<details class="game" data-entry="${esc(m.opponent + "|" + m.date)}">
 <summary>
 <time datetime="${m.date}">${day}</time>
 <b class="outcome ${outcome}">${outcome || "–"}</b>
 <strong class="club-side">Benchwarmers FC<img src="crest.svg?v=2023" alt=""></strong>
 <div class="score">${played(m) ? `<b>${m.for}</b><i>–</i><b>${m.against}</b>` : "vs"}${m.penalties ? `<small>${esc(m.penalties)}</small>` : ""}</div>
 <strong class="opponent"><i aria-hidden="true">${esc(letters)}</i>${esc(name)}</strong>
 <div class="expand">Details</div>
 </summary>
 <div class="match-info"><div><b>${esc(m.season)} · ${esc(m.format || "Match")}</b>${esc(m.venue || "Venue to be confirmed")} ${esc(m.time)}</div>${credits}${album ? `<a href="${flickr}albums/${album[2]}/">Photos ↗</a>` : ""}</div></details>${played(m)?matchVideo(m):""}`;
}
