// Calendar features use Singapore time regardless of the visitor's location.
const singaporeDay = () =>
  new Date(Date.now() + 28800000).toISOString().slice(0, 10);
const dayIndex = () => Date.parse(singaporeDay()) / 86400000;
const outcomeOf = (m) =>
  m.outcome ||
  (+m.for === +m.against ? "Draw" : +m.for > +m.against ? "Win" : "Loss");
const kickoff = (m) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time)
    ? Date.parse(m.date + "T" + m.time + ":00+08:00")
    : null;
let slide = 0,
  countdownTimer;

function stories(results) {
  const list = [
    [
      0,
      "Club photography",
      "Benchwarmers in 2026: Behind the scenes at December’s matches",
      "media",
      "2026",
      "In pictures",
    ],
    [
      3,
      "Meet the team",
      "Get to know the players behind the crest",
      "squad",
      "BWM",
      "Our squad",
    ],
  ];
  if (results.length) {
    const m = results[0];
    list.push([
      2,
      "Latest result · " + format,
      "Benchwarmers FC " + m.for + "–" + m.against + " " + m.opponent,
      "results",
      m.for + "–" + m.against,
      "Full time",
    ]);
  }
  slide = (slide + list.length) % list.length;
  const [i, label, title, href, art, caption] = list[slide];
  return `${photo(i, "kit.webp", "lead-photo")}<a class="lead-copy" href="#${href}"><div>${label}</div><h1>${esc(title)}</h1>
 <div class="year-art" aria-hidden="true"><img src="crest.svg" alt=""><b>${art}</b><em>${caption}</em></div></a>
 <div class="slide-nav"><button aria-label="Previous story" data-turn="-1">←</button><small aria-live="polite">${slide + 1} / ${list.length}</small><button aria-label="Next story" data-turn="1">→</button></div>`;
}
function leadStory(results) {
  return `<section class="wrap lead" aria-label="Featured stories">${stories(results)}</section>`;
}
function homeStats(rows) {
  const totals = new Map();
  for (const r of rows) {
    const p = totals.get(r.player) || { name: r.player, g: 0, a: 0 };
    p.g += +r.goals;
    p.a += +r.assists;
    totals.set(r.player, p);
  }
  return [...totals.values()].sort(
    (a, b) => b.g - a.g || a.name.localeCompare(b.name),
  );
}
function homePage(results, upcoming) {
  const today = singaporeDay(),
    m = results[0],
    next = upcoming.find((x) => x.date >= today);
  const start = next && kickoff(next);
  const games = results.filter((x) => x.season === m.season);
  const players = data.players.filter(selected);
  const table = homeStats(players.filter((x) => x.season === m?.season));
  const leaders = table.filter((p, i) => p.g && (i < 3 || p.g === table[2].g));
  const candidates = table.filter((p) => Object.hasOwn(portraits, p.name));
  const star = candidates.length ? candidates[dayIndex() % candidates.length] : null;
  const milestones = homeStats(players)
    .map((p) => ({ ...p, need: 10 - (p.g % 10) }))
    .filter((p) => p.need <= 3)
    .sort((a, b) => a.need - b.need)
    .slice(0, 3);
  const run = results.findIndex((x) => outcomeOf(x) === "Loss");
  const streak = run < 0 ? results.length : run;
  const form = results
    .slice(0, 5)
    .reverse()
    .map(
      (x) =>
        `<b class="outcome ${outcomeOf(x)}" title="${date(x.date)} · ${esc(x.opponent)} · ${x.for}–${x.against}">${outcomeOf(x)[0]}</b>`,
    )
    .join("");
  const numbers = {
    Played: games.length,
    Wins: games.filter((x) => outcomeOf(x) === "Win").length,
    Goals: games.reduce((n, x) => n + +x.for, 0),
    "Clean sheets": games.filter((x) => +x.against === 0).length,
  };
  const anniversary = results.find(
    (x) => x.date < today && x.date.slice(5) === today.slice(5),
  );
  const featured = Math.floor(dayIndex() / 7) % photos.length;
  const facts = results
    .map(
      (x) =>
        `On ${date(x.date)}, Benchwarmers scored ${x.for} against ${esc(x.opponent)}.`,
    )
    .filter((_, i) => +results[i].for >= 5 && results[i].opponent !== "N/A");
  if (results.length)
    facts.push(
      `Benchwarmers have kept ${results.filter((x) => +x.against === 0).length} clean sheets in ${results.length} recorded ${format} matches.`,
    );
  return `<div class="formats">${buttons(["11-A-Side", "5-A-Side"], format, "format")}</div>
 <div class="hub">
 <div class="pair">
 <section class="panel"><a href="#results">All results ↗</a><h2>Latest result</h2>
 ${m ? match(m) : "No results yet"}
 ${m?.scorers ? `<div><b>Goals</b> · ${esc(m.scorers)}</div>` : ""}
 ${m?.assists ? `<div><b>Assists</b> · ${esc(m.assists)}</div>` : ""}
 </section>
 <section class="panel"><a href="#upcoming">All fixtures ↗</a><h2>Next fixture</h2>
 ${next ? match(next) : "<p>Next fixture to be announced</p>"}
 ${start > Date.now() ? `<strong data-kick="${start}"></strong> · SGT` : ""}
 ${form ? `<div class="recent">Form ${form} ${streak ? `<small>${streak} unbeaten</small>` : ""}</div>` : ""}</section></div>
 ${
   m
     ? `<a class="season-band" href="#seasons"><h2>${esc(m.season)}<br> in numbers</h2>${Object.entries(
         numbers,
       )
         .map(([k, v]) => `<div><b data-count="${v}">${v}</b>${k}</div>`)
         .join("")}</a>`
     : ""
 }
 ${
   table.length
     ? `<div class="pair">
 ${star ? `<a class="spot" href="#squad">${portrait(star.name)}<div>Player spotlight<h3>${esc(star.name)}</h3>${star.g} goal${star.g === 1 ? "" : "s"} · ${star.a} assist${star.a === 1 ? "" : "s"}<br>${esc(m.season)}</div></a>` : ""}
 ${
   leaders.length
     ? `<section class="panel"><a href="#players">Player stats ↗</a><h2>Golden Boot</h2>${esc(m.season)} · Goals
 <ol>${leaders.map((p) => `<li><b>${leaders.findIndex((q) => q.g === p.g) + 1}</b>${portrait(p.name) || '<img class="portrait" alt="" src="crest.svg">'}${esc(p.name)}<strong>${p.g}</strong></li>`).join("")}</ol></section>`
     : ""
 }</div>`
     : ""
 }
 ${milestones.length ? `<section><h2>Upcoming milestones</h2><p>All seasons · ${format}</p><div class="targets">${milestones.map((p) => `<div><b>${esc(p.name)}</b> · ${p.need} away from ${p.g + p.need} goals<progress aria-label="${esc(p.name)} goals" value="${p.g}" max="${p.g + p.need}"></progress></div>`).join("")}</div></section>` : ""}
 ${anniversary ? `<section class="panel"><h2>On this day</h2>${match(anniversary)}</section>` : ""}
 <section><h2>Through the lens</h2><p>Photos of the week · From the club archive</p><div class="gallery">${[0, 1, 2].map((i) => photo((featured + i) % photos.length)).join("")}</div><a class="more" href="#media">All match photos ↗</a></section>
 <div class="pair"><section class="panel"><h2>26/27 kit colours</h2><div class="shirts"><div>Home</div><div>Away</div></div></section>
 ${facts.length ? `<section class="panel trivia"><h2>Did you know?</h2><p>${facts[dayIndex() % facts.length]}</p><a href="#records">Club records ↗</a></section>` : ""}</div>
 </div><hr>${leaderboard()}`;
}
function activateHome(results) {
  const lead = page.querySelector(".lead");
  lead.onclick = (e) => {
    const btn = e.target.closest("[data-turn]");
    if (!btn) return;
    slide += Number(btn.dataset.turn);
    lead.innerHTML = stories(results);
    lead
      .querySelector(`[data-turn="${btn.dataset.turn}"]`)
      .focus({ preventScroll: true });
  };
  const clock = page.querySelector("[data-kick]");
  if (clock) {
    const tick = () => {
      const s = Math.ceil((+clock.dataset.kick - Date.now()) / 1000);
      clock.textContent =
        s > 0
          ? `${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m ${s % 60}s to kick-off`
          : "Scheduled kick-off reached";
      if (s <= 0) clearInterval(countdownTimer);
    };
    countdownTimer = setInterval(tick, 1000);
    tick();
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const start = performance.now();
    function count(t) {
      if (!lead.isConnected) return;
      const fraction = Math.min(1, Math.max(0, (t - start) / 650));
      page
        .querySelectorAll("[data-count]")
        .forEach(
          (el) => (el.textContent = Math.round(+el.dataset.count * fraction)),
        );
      if (fraction < 1) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }
}
