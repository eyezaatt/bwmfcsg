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

function latestStories() {
  const items = benchItems();
  const next = data.matches.filter(m=>!played(m) && m.date>=singaporeDay())
    .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
  const picks = [
    items.find(i=>i.source==="Instagram"),
    items.find(i=>i.source==="Full time"),
    next && {label:"Next fixture · "+date(next.date),title:"Benchwarmers FC vs "+next.opponent,
      href:matchURL(next),format:next.format},
    items.find(i=>i.source==="BWM")
  ].filter(Boolean);
  const seen = new Set();
  return picks.reverse().filter(i=>{
    const key = i.title.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).reverse();
}

let previousLead;
function stories() {
  const list = latestStories();
  const first = list.length ? list[0].href + list[0].title : "";
  if (previousLead !== first) slide = 0;
  previousLead = first;
  if (!list.length) return "";
  slide = (slide + list.length) % list.length;
  const story = list[slide];
  const image = photos[slide % photos.length];
  const attrs = benchLinks(story);
  return `<div class="photo lead-photo"><img data-fallback="pitch.webp" src="${esc(story.image || image.src)}" alt="">
    ${story.image ? "" : `<small>Club archive · © Izzat Razali</small>`}</div>
    <a class="lead-copy" href="${esc(story.href)}" ${attrs}><div>${esc(story.label)}</div><h1>${esc(story.title)}</h1></a>
    ${list.length>1?`<div class="slide-nav"><button data-pause aria-label="Pause slideshow">Ⅱ</button><button aria-label="Previous story" data-turn="-1">←</button><small aria-live="off">${slide + 1} / ${list.length}</small><button aria-label="Next story" data-turn="1">→</button></div>`:""}`;
}
function leadStory() {
  const content = stories();
  return content ? `<section class="wrap lead" aria-label="Latest club updates">${content}</section>` : "";
}
page.addEventListener("click", event => {
  const link = event.target.closest("[data-match-format]");
  if (link) {
    format = link.dataset.matchFormat || "11-A-Side";
    matchSeason = "";
  }
});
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
function resultSummary(m) {
  const name = m.opponent === "N/A" ? "Opponent unlisted" : m.opponent;
  const initials = name.split(/\s+/).map(word => word[0]).join("").slice(0,3).toUpperCase();
  const credits = [["Goals", m.scorers], ["Assists", m.assists]]
    .filter(([, value]) => value)
    .map(([label, value]) => `<div><b>${label}</b><span>${esc(value.replace(/\bx(\d+)/gi,"×$1"))}</span></div>`).join("");
  const info = [date(m.date), m.season, m.time].filter(Boolean).join(" · ");
  return `<div data-entry="${esc(m.opponent + "|" + m.date)}">
    <div class="result-board">
      <div class="result-meta"><span>${esc(info)}</span><b>FT · ${esc(outcomeOf(m))}</b></div>
      <div class="result-team"><img src="crest.svg" alt=""><span>Benchwarmers FC</span><b>${esc(m.for)}</b></div>
      <div class="result-team"><i aria-hidden="true">${esc(initials)}</i><span>${esc(name)}</span><b>${esc(m.against)}</b></div>
      ${m.penalties ? `<div class="result-pens">${esc(m.penalties)}</div>` : ""}
    </div>
    ${credits ? `<div class="result-credits">${credits}</div>` : ""}
    <div class="result-foot"><span>${esc(m.venue)}</span><a href="${matchURL(m)}">Match page →</a></div>
  </div>`;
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
 <section class="panel latest-result">
   <div class="result-heading"><h2>Latest result</h2><a href="#results">All results →</a></div>
   ${m ? resultSummary(m) : "No results yet"}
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
 </div><section class="top-five">${leaderboard(5)}<a href="#players">Full leaderboard <span>→</span></a></section>`;
}
function activateHome() {
  const lead = page.querySelector(".lead");
  if (lead?.querySelector("[data-turn]")) carousel(lead);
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
}
