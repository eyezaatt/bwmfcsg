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
  const album = matchAlbum(m);
  const credits = matchCredits(m);
  return `<details class="game" data-entry="${esc(m.opponent + "|" + m.date)}">
 <summary>
 <time datetime="${m.date}">${day}</time>
 <b class="outcome ${outcome}">${outcome || "–"}</b>
 <strong class="club-side">Benchwarmers FC<img src="crest.svg?v=2023" alt=""></strong>
 <div class="score">${played(m) ? `<b>${m.for}</b><i>–</i><b>${m.against}</b>` : "vs"}${m.penalties ? `<small>${esc(m.penalties)}</small>` : ""}</div>
 <strong class="opponent"><i aria-hidden="true">${esc(letters)}</i>${esc(name)}</strong>
 <div class="expand">Details</div>
 </summary>
 <div class="match-info"><a href="${matchURL(m)}">Match page →</a><div><b>${esc(m.season)} · ${esc(m.format || "Match")}</b>${esc(m.venue || "Venue to be confirmed")} ${esc(m.time)}</div>${credits}${album ? `<a href="${flickr}albums/${album[2]}/">Photos ↗</a>` : ""}</div></details>${played(m)?matchVideo(m):""}`;
}

function matchAlbum(m) {
  const name = m.opponent;
  return albums.find(
    ([title, d]) =>
      title === "BWM vs " + name.replace(/ Utd$/, " United") &&
      Date.parse(d + " UTC") === Date.parse(m.date),
  );
}
function matchCredits(m) {
  return [
    ["Scorers", m.scorers],
    ["Assists", m.assists],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `<div><b>${k}</b>${esc(v)}</div>`)
    .join("");
}

// Keep the same link when a fixture gets a score. Double-headers use feed order.
let indexedMatches;
const matchLinks = new WeakMap();
function matchURL(m) {
  if (indexedMatches !== data.matches) {
    indexedMatches = data.matches;
    const counts = new Map();
    for (const row of indexedMatches) {
      const base = "#match/" + [row.date, row.format, row.opponent].map(encodeURIComponent).join("/");
      const n = (counts.get(base) || 0) + 1;
      counts.set(base, n);
      matchLinks.set(row, base + (n > 1 ? "/" + n : ""));
    }
  }
  return matchLinks.get(m);
}

// Untagged Instagram reports must name a single recent opponent.
function belongsToGame(row, m) {
  const instagram = instagramRoute(socialPost(row.url));
  if (!instagram && !videoId(row.url)) return false;
  if (row.match_date && row.opponent)
    return row.match_date === m.date && row.opponent === m.opponent;
  if (!instagram || !played(m) || !Date.parse(row.published_at)) return false;
  const name = s => s.toLowerCase().replace(/\bfc\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const title = name(row.title);
  if (!/\b(match report|highlights|full time|vs)\b/.test(title)) return false;
  const day = Date.parse(new Date(Date.parse(row.published_at)+28800000).toISOString().slice(0,10));
  const candidates = data.matches.filter(r => {
    const gap = day - Date.parse(r.date);
    const opponent = name(r.opponent);
    return played(r) && gap >= 0 && gap <= 7*86400000 &&
      (!row.match_date || row.match_date === r.date) &&
      (!row.opponent || row.opponent === r.opponent) &&
      opponent.length >= 3 && (" "+title+" ").includes(" "+opponent+" ");
  });
  return candidates.length === 1 && candidates[0] === m;
}

function matchPage(m) {
  if (!m) return '<p>Match unavailable. <a href="#fixtures">Browse fixtures and results →</a></p>';
  const done = played(m);
  const known = m.opponent && !/^(N\/A|TBC|TBD)$/i.test(m.opponent);
  const opponent = known ? esc(m.opponent) : "Opponent unlisted";
  const venue = m.venue && !/^(TBC|TBD|N\/A)$/i.test(m.venue) ? m.venue : "";
  const credits = matchCredits(m);
  const meetings = known ? data.matches.filter(r => r !== m && played(r) &&
    r.format === m.format && r.opponent === m.opponent && r.date < m.date)
    .sort((a,b) => b.date.localeCompare(a.date)) : [];
  const record = ["Win","Draw","Loss"].map((v,i) =>
    `<span><b>${meetings.filter(r => outcomeOf(r) === v).length}</b> ${["W","D","L"][i]}</span>`).join("");
  const album = known && matchAlbum(m);
  const media = known ? data.media.filter(row => belongsToGame(row, m)) : [];
  return `<article class="game-day">
    <div class="game-tools"><a data-match-format="${esc(m.format)}" href="#${done?"results":"upcoming"}">← All ${done?"results":"fixtures"}</a>
      <button type="button" id="share-game" aria-live="polite">Copy match link</button></div>
    <div class="game-hero">
      <small>${esc(m.season)} · ${esc(m.format)} · ${date(m.date)}</small>
      <h1><span>Benchwarmers FC</span><b>${done ? esc(m.for)+"–"+esc(m.against) : "VS"}</b><span>${opponent}</span></h1>
      <strong>${done ? "Full time · "+esc(outcomeOf(m)) : "Kick-off "+(m.time ? esc(m.time)+" SGT" : "TBC")}${m.penalties ? " · "+esc(m.penalties) : ""}</strong>
      ${venue ? `<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue+", Singapore")}">${esc(venue)} ↗</a>` : done ? "" : "<span>Venue TBC</span>"}
    </div>
    ${credits ? `<section class="game-credits">${credits}</section>` : ""}
    ${lineupSection(m)}
    ${album || media.length ? `<section><h2>From the match</h2>
      ${album ? `<a class="fixture-link" href="${flickr}albums/${album[2]}/">View match photos ↗</a>` : ""}
      <div class="game-media">${media.map(mediaCard).join("")}</div></section>` : ""}
    ${meetings.length ? `<section><h2>Previous meetings</h2>
      <div class="game-record">${record}</div>
      ${meetings.map(r => `<a class="game-past" href="${matchURL(r)}"><span>${date(r.date)}</span><b>BWM ${esc(r.for)}–${esc(r.against)} ${esc(r.penalties)}</b><span>${esc(outcomeOf(r))} →</span></a>`).join("")}</section>` : ""}
  </article>`;
}

document.addEventListener("click", async event => {
  if (event.target.id !== "share-game") return;
  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    event.target.textContent = "Link copied ✓";
  } catch {
    window.prompt("Copy match link", url);
  }
});
