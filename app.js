const routes = {
  home: "Home",
  news: "News",
  live: "Live match centre",
  fixtures: "Fixtures & Results",
  upcoming: "Fixtures",
  results: "Results",
  seasons: "Season Statistics",
  players: "Player Statistics",
  records: "Club Records",
  squad: "Squad",
  media: "Media & Highlights",
  about: "About Us",
  shop: "Shop",
};
const fields = {
  database: "season date format opponent",
  matches: "date season opponent for against",
  players: "date season player goals assists",
  squad: "player",
  media: "url",
};
const data = {},
  failed = new Set();
for (const key in fields) data[key] = [];
data.media = archive;
let format = "11-A-Side";
const selected = (r) => !r.format || r.format === format;
let metric = "Goals",
  season = "",
  year = "",
  matchSeason = "";
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (name) => `<img class="icon" alt="" src="${name}.svg">`;
const arrow = icon("arrow-right");
const row = (a, b) => `<div class="row">${a}${b}</div>`;
const empty = (t) => `<p class="empty">${t}</p>`;
const date = (d) =>
  new Date(d + "T00:00Z").toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const played = (m) => m.for !== "";
function parse(key, csv) {
  const result = Papa.parse(csv, {
    header: true,
    skipEmptyLines: "greedy",
    delimiter: ",",
    transform: (v) => v.trim(),
  });
  if (
    key === "database" &&
    result.meta.fields.join(",").replace(/,time$/, "") !==
      "season,date,venue,format,opponent,score,result,scorers,assists"
  )
    throw Error("Invalid Website Feed");
  if (key === "media" && !["title,url,section,featured,match_date,opponent","title,url,section,featured,match_date,opponent,published_at,thumbnail","title,url,section,featured,match_date,opponent,published_at,thumbnail,article"].includes(result.meta.fields.join(",")))
    throw Error("Invalid Media Feed");
  const required = fields[key].split(" ");
  if (
    result.errors.length ||
    required.some((f) => !result.meta.fields.includes(f))
  )
    throw Error("Invalid headers or CSV");
  if (key === "media") {
    result.data = result.data.filter(row => {
      let url;
      try { url = new URL(row.url); } catch { return false; }
      if (url.protocol !== "https:") return false;
      row.title ||= socialPost(row.url)?.label || (videoId(row.url) ? "YouTube video" : url.hostname);
      return true;
    });
  }
  for (const r of result.data) {
    for (const f of required) {
      if (
        key === "matches" &&
        !r.for &&
        !r.against &&
        ["for", "against"].includes(f)
      )
        continue;
      if (
        !r[f] ||
        (["for", "against", "goals", "assists"].includes(f) &&
          !/^\d+$/.test(r[f]))
      )
        throw Error("Missing or invalid field");
    }
    if (
      required.includes("date") &&
      new Date(r.date + "T00:00Z").toISOString().slice(0, 10) !== r.date
    )
      throw Error("Date");

  }
  return result.data;
}
async function refresh() {
  await Promise.all(
    Object.entries(feeds).map(async ([key, url]) => {
      if (!url || (feeds.database && ["matches", "players"].includes(key)))
        return;
      try {
        const res = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) throw Error(res.status);
        if (key === "database")
          Object.assign(data, readDatabase(await res.text()));
        else data[key] = parse(key, await res.text());
        failed.delete(key);
      } catch (e) {
        if (key === "media" && data.media === archive) {console.warn("Media Feed", e); return;}
        failed.add(key);
        console.warn(key, e);
        if (key === "squad" && !data.squad.length) {
          try {
            const backup = await fetch("squad.csv");
            if (backup.ok) data.squad = parse(key, await backup.text());
          } catch (error) {
            console.warn("Squad snapshot unavailable", error);
          }
        }
      }
    }),
  );
  if (!page.querySelector(".ig-story .ig-gallery")) render();
  setTimeout(refresh, 300000);
}
function match(m) {
  return `<article class="match" data-entry="${esc(m.opponent + "|" + m.date)}"><small>${date(m.date)} · ${esc(m.season)} ${esc(m.time)} ${esc(m.penalties)}</small><strong>Benchwarmers FC <b>${played(m) ? m.for + " – " + m.against : "vs"}</b> ${esc(m.opponent)}</strong>${esc(m.venue)}<a class="fixture-link" href="${matchURL(m)}">Match page →</a></article>`;
}
function card(title, symbol, m, msg) {
  return `<section class="card"><h3>${icon(symbol)}${title}</h3>${m ? match(m) : empty(msg)}</section>`;
}
const metrics = ["Goals", "Assists", "Goal Contributions"];
function buttons(items, active, id) {
  return (
    '<div class="tabs">' +
    items
      .map(
        (v) =>
          `<button data-control="${id}" aria-pressed="${active === v}">${v}</button>`,
      )
      .join("") +
    "</div>"
  );
}
function select(label, values, current) {
  return `<select aria-label="${label}"><option value="">All ${label}s</option>${[
    ...new Set(values),
  ]
    .sort()
    .reverse()
    .map((v) => `<option ${current === v ? "selected" : ""}>${esc(v)}</option>`)
    .join("")}</select>`;
}
function leaderboard(limit) {
  const more = limit ? '<a href="#players">Full leaderboard <span>→</span></a>' : "";
  return `<section class="leaderboard">${rankings(limit)}${more}</section>`;
}

function rankings(limit) {
  const fixtures = data.matches.filter(m=>selected(m) && played(m));
  const scope = fixtures.filter(m=>(!season || m.season===season) && (!year || m.date.startsWith(year)));
  const covered = scope.filter(matchLineup);
  const apps = appearanceCounts(covered);
  const attendance = metric==="Appearances";
  const clean = metric === "Clean Sheets";
  const totals = clean ? new Map([...defensiveRecords(covered)].map(([name,r])=>[name,r.clean]))
    : attendance ? apps : new Map();
  if (!attendance && !clean) for (const r of data.players.filter(selected)) {
    if ((season && r.season !== season) || (year && !r.date.startsWith(year)))
      continue;
    const value =
      metric === "Goals"
        ? +r.goals
        : metric === "Assists"
          ? +r.assists
          : +r.goals + +r.assists;
    totals.set(r.player, (totals.get(r.player) || 0) + value);
  }
  const sorted = [...totals]
    .filter(([, n]) => n > 0)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
  let rank;
  return (
    row(
      "<h2>Leaderboard</h2>",
      '<div class="filters">' +
        select(
          "season",
          fixtures.map((r) => r.season),
          season,
        ) +
        select(
          "calendar year",
          fixtures.map((r) => r.date.slice(0, 4)),
          year,
        ) +
        "</div>",
    ) +
    buttons([...metrics,"Appearances","Clean Sheets"], metric, "metric") +
    (clean ? '<p class="coverage">Goalkeepers &amp; Defenders</p>' : "") +
    (attendance && covered.length ? '<p class="coverage">Lineups recorded for '+covered.length+' of '+scope.length+' matches</p>' : "") +
    (sorted.length
      ? "<ol>" +
        sorted
          .slice(0, limit)
          .map(([name, n], i) => {
            if (i === 0 || sorted[i - 1][1] !== n) rank = i + 1;
            const avatar = portrait(name) || `<span class="portrait initial">${esc(name.charAt(0))}</span>`;
            return `<li data-entry="${esc(name)}"><b>${String(rank).padStart(2,"0")}</b>${avatar}
              <a class="comparison-name" href="#squad/${encodeURIComponent(name)}">${esc(name)}<span class="score-track" aria-hidden="true"><span style="width:${100*n/sorted[0][1]}%"></span></span></a>
              <strong>${n}</strong></li>`;
          })
          .join("") +
        "</ol>"
      : empty(clean ? (!covered.length ? "No lineups recorded for this selection." : totals.size ? "No clean sheets in this selection." : "No defensive positions recorded.") : attendance ? "No lineups recorded for this selection." : "No player statistics available for this period."))
  );
}
function summary(results) {
  if (!results.length) return empty("No season results published yet.");
  return [...new Set(results.map((m) => m.season))]
    .map((s) => {
      const games = results.filter((m) => m.season === s),
        w = games.filter((m) =>
          m.outcome ? m.outcome === "Win" : +m.for > +m.against,
        ).length,
        d = games.filter((m) =>
          m.outcome ? m.outcome === "Draw" : +m.for === +m.against,
        ).length;
      const apps = appearanceCounts(games);
      return `<h2>${esc(s)}</h2><dl class="season-stats">${Object.entries({
        "Matches played": games.length,
        "Clean sheets": games.filter(shutout).length,
        "Lineups recorded": games.filter(matchLineup).length+" / "+games.length,
        "Players used": apps.size || "—",
        "Appearances": apps.size ? [...apps.values()].reduce((a,b)=>a+b,0) : "—",
        Won: w,
        Drawn: d,
        Lost: games.length - w - d,
        "Goals for": games.reduce((n, m) => n + +m.for, 0),
        "Goals against": games.reduce((n, m) => n + +m.against, 0),
      })
        .map(([k, v]) => `<div><dt><button aria-expanded="false" data-season="${esc(s)}">${k}</button></dt><dd>${v}</dd></div>`)
        .join("")}</dl><section class="stat-detail" hidden></section>`;
    })
    .join("");
}
function render(animateRanks = false) {
  const oldRanks = animateRanks === true ? rankPositions() : null;
  const profile = location.hash.startsWith("#squad/");
  const story = clubNews.find(item => location.hash === "#news/" + item.slug);
  const igRoute = /^#news\/ig-[\w-]+$/.test(location.hash);
  const detail = location.hash.startsWith("#match/");
  const game = detail && data.matches.find(m => matchURL(m) === location.hash);
  const key = detail ? "match" : igRoute || story ? "news" : profile ? "squad" : Object.hasOwn(routes, location.hash.slice(1))
    ? location.hash.slice(1)
    : "home";
  document.title = (detail ? (game ? "BWM vs " + game.opponent + " · " + date(game.date) : "Match centre") : story?.title || (igRoute && instagramArchive().find(i=>i.href===location.hash)?.title) || routes[key]) + " | Benchwarmers FC Singapore";
  links.innerHTML = navigation(key);
  const matches = data.matches
      .filter(selected)
      .sort((a, b) => a.date.localeCompare(b.date)),
    results = matches.filter(played).reverse(),
    upcoming = matches.filter((m) => !played(m));
  let body = "";
  switch (key) {
    case "match": body = matchPage(game); break;
    case "news": body = igRoute ? instagramArticle(location.hash) : story ? newsArticle(story) : wrappedBanner() + newsIndex(false); break;
    case "shop": body = storeCards(); break;
    case "live": body = "<h1>Live match centre</h1><div id=matchday></div>"; break;
    case "home":
      body = (nyActive ? "" : wrappedBanner()) + benchHub() + homePage(results, upcoming) + kitShowcase();
      break;
    case "fixtures":
    case "results":
    case "upcoming":
      body = matchList(key, results, upcoming);
      break;
    case "players":
      body = leaderboard();
      break;
    case "seasons":
      body = summary(results);
      break;
    case "records": {
      const wins = results.filter((m) =>
        m.outcome ? m.outcome === "Win" : +m.for > +m.against,
      );
      const best = (list, score) => {
        const max = Math.max(...list.map(score));
        return (
          list
            .filter((m) => score(m) === max)
            .map(match)
            .join("") || empty("No qualifying results yet.")
        );
      };
      body =
        appearanceRecord(results) + "<h2>Biggest wins</h2>" +
        best(wins, (m) => m.for - m.against) +
        "<h2>Most goals in a match</h2>" +
        best(results, (m) => +m.for);
      break;
    }
    case "squad":
      body = profile ? playerProfile(location.hash.slice(7)) : squadView();
      break;
    case "media":
      body = tvLibrary() +
        `<h2>2026 in pictures</h2><div class="gallery">${photos.map((_, i) => photo(i)).join("")}</div>` +
        albumView();
      break;
    case "about":
      body = `<div class="club-story">
        <div class="club-origin">
          <div>
            <small>About us &nbsp; / &nbsp; Singapore &nbsp; · &nbsp; Est. 2023</small>
            <h1>It all started <br>from a <em>Discord call</em></h1>
            <p>In the wee hours of 1 June 2023, Radhi Hussaini and four friends founded Benchwarmers FC (a.k.a. BWM), an amateur football club in Singapore.</p>
            <p>Radhi was 17. He just wanted to play football as often as he had in secondary school. Fast-forward to today and the club has 38 players and 11 staff.</p>
          </div>
          <img src="news/celebration-2027.webp" alt="Rayhan lifts a teammate as the Bench celebrates together">
        </div>
        <div class="club-chapter">
          <h2>Longevity<br><em>Our greatest achievement</em></h2>
          <div><p>The Bench has won a match 15–2, scored nearly 200 goals across all seasons and even made a promotional video with local candy retailer The SGFR Store. You name it.</p>
          <p>But the Bench has something many clubs at this level don’t. Longevity.</p>
          <p>Some would call it a miracle that BWM has lasted this long. Plenty of us would agree. What’s easy to miss is the work behind the scenes that keeps the club going, season after season.</p></div>
        </div>
        <img class="club-wide" loading="lazy" src="news/55705965589.jpg" alt="The team gathers around the tactics board before kick-off">
        <div class="club-chapter">
          <h2>Club staff<br><em>A pillar of the Bench</em></h2>
          <div><p>Ever heard of an amateur football team with 11 staff? Now you have.</p>
          <p>Most of our staff work behind the camera. They photograph matches, shoot and edit videos, and run our social media accounts. The rest step in front of the camera for our marketing and promotional work.</p>
          <p>From the person filming a goal to the one posting it, everyone knows which part is theirs. That’s how the Bench keeps putting out so much content.</p></div>
        </div>
        <div class="club-future">
          <h2>So, where does Benchwarmers stand today?</h2>
          <p>We’re only a few years in and already finding our feet. We want to go far in Singapore football. But realistically, how far can we <em>really</em> go?</p>
          <p>The club is full of dreamers, and these same dreamers say…</p>
          <strong>Our journey’s just begun.</strong>
        </div>
        <div class="club-more"><a href="#squad">Meet the squad →</a><a href="#fixtures">Fixtures and results →</a><a href="#records">Club records →</a></div>
      </div>`;
  }
  const home = key === "home";
  if (feeds.database && ["players", "records", "seasons"].includes(key)) {
    body =
      '<div class="formats">' +
      buttons(["11-A-Side", "5-A-Side"], format, "format") +
      "</div>" +
      body;
  }
  const centre = ["fixtures", "results", "upcoming"].includes(key);
  document.body.classList.toggle("match-page", centre);
  const banner = detail || key === "about" ? "" : key === "news" ? "" : key === "shop" ? storeBanner : profile ? "" : key === "squad" ? '<div class="wrap team-heading"><h1><img src="titles/roster.svg" alt="Squad"></h1><a class="more" href="#players">Player stats</a></div>' : key === "live" ? "" : centre
    ? matchHeader(key, matches)
    : home
      ? (nyActive ? newYear() : leadStory())
      : `<div class="hero"><div class="wrap"><div class="label">Benchwarmers FC Singapore</div><h1><img src="titles/${key}.svg?v=edges1" alt="${routes[key]}"></h1></div></div>`;
  page.innerHTML = `${home ? '<div class="wrap" id="matchday"></div>' : ""}${banner}<div class="wrap content">${key !== "shop" && failed.size ? `<p role="alert">Could not refresh ${[...failed].join(", ")}. Data may be missing or outdated.</p>` : ""}${body}</div>`;
  displayLive();
  clearInterval(countdownTimer);
  animatePage(key, oldRanks);
  if (home) activateHome();
}
page.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.season) {
    const grid = b.closest("dl"), panel = grid.nextElementSibling;
    const open = b.getAttribute("aria-expanded") !== "true";
    grid.querySelectorAll("button").forEach(el => el.setAttribute("aria-expanded", String(open && el === b)));
    panel.hidden = !open;
    if (!open) return;
    const stat = b.textContent;
    const games = data.matches.filter(selected).filter(played).filter(m => m.season === b.dataset.season);
    const outcome = {Won:"Win", Drawn:"Draw", Lost:"Loss"}[stat];
    const filtered = games.filter(m => {
      if (stat === "Clean sheets") return shutout(m);
      if (stat === "Lineups recorded") return matchLineup(m);
      if (!outcome) return true;
      const result = m.outcome || (+m.for > +m.against ? "Win" : +m.for === +m.against ? "Draw" : "Loss");
      return result === outcome || (outcome === "Loss" && result === "Lost");
    });
    const list = ["Players used", "Appearances"].includes(stat)
      ? [...appearanceCounts(games)].sort((a,b)=>b[1]-a[1]).map(([name,n]) =>
          `<p><a href="#squad/${encodeURIComponent(name)}">${esc(name)} · ${n}</a></p>`).join("")
      : filtered.map(match).join("");
    panel.innerHTML = `<h3>${esc(b.dataset.season)} · ${esc(stat)}</h3>` + (list || empty("No records available."));
    panel.scrollIntoView({block:"start"});
    return;
  }
  if (b.dataset.control === "metric") metric = b.textContent;
  else if (b.dataset.control === "format") {
    format = b.textContent;
    season = year = "";
    matchSeason = "";
  } else return;
  render(true);
  page
    .querySelector(`[data-control="${b.dataset.control}"][aria-pressed=true]`)
    .focus({ preventScroll: true });
};
page.onchange = (e) => {
  if (e.target.closest(".compare-box")) return updateComparison(e.target);
  if (e.target.id === "kit-artwork") return;
  if(e.target.id==="squad-query")return;
  if(e.target.id==="squad-sort"){
    squadOrder=e.target.value;
    page.querySelector(".units").innerHTML=playerCards();
    return;
  }
  const label = e.target.getAttribute("aria-label");
  if (label === "match season") matchSeason = e.target.value;
  else if (label === "season") season = e.target.value;
  else year = e.target.value;
  render(true);
  page.querySelector(`[aria-label="${label}"]`).focus({ preventScroll: true });
};
menu.onclick = () =>
  menu.setAttribute("aria-expanded", links.classList.toggle("open"));
document.querySelector("#find").onclick = () => {
  links.onclick();
  query.value = "";
  searchSite();
  finder.showModal();
};
query.oninput = searchSite;
document.querySelector("#hits").onclick = (e) => {
  const a = e.target.closest("a");
  if (!a) return;
  if (a.hash === "#squad") squadQuery = "";
  if (a.dataset.format) {
    format = a.dataset.format;
    matchSeason = "";
  }
  if (a.hash === "#players") {
    season = year = "";
    metric = "Goal Contributions";
  }
  e.preventDefault();
  finder.close();
  const focusResult = () => {
    const target = [...page.querySelectorAll("[data-entry]")].find(
      (el) => el.dataset.entry === a.dataset.target,
    );
    if (target) {
      target.scrollIntoView({ block: "center" });
      target.classList.add("found");
    }
  };
  if (a.hash === location.hash) {
    render();
    focusResult();
  } else {
    window.addEventListener("hashchange", focusResult, { once: true });
    location.hash = a.hash;
  }
};
document.addEventListener("click", (e) => {
  links.querySelectorAll("details").forEach((d) => {
    if (!d.contains(e.target)) d.open = false;
  });
});
links.onclick = (e) => {
  if (e && !e.target.closest("a")) return;
  links.querySelectorAll("details").forEach((d) => (d.open = false));
  links.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
};
window.onhashchange = () => {
  links.onclick();
  render();
  scrollTo(0, 0);
};
render();
refresh();

// Keep the mast independent of page navigation and slideshow controls.
const ticker = document.querySelector(".ticker");
const track = ticker.querySelector(".ticker-track");
const tickerButton = ticker.querySelector("button");
const tickerMotion = matchMedia("(prefers-reduced-motion: reduce)");
function pauseTicker(stopped) {
  ticker.classList.toggle("stopped", stopped);
  tickerButton.setAttribute("aria-label", stopped ? "Play BWM animation" : "Pause BWM animation");
}
pauseTicker(tickerMotion.matches);
tickerButton.onclick = () => pauseTicker(!ticker.classList.contains("stopped"));
tickerMotion.addEventListener("change", e => pauseTicker(e.matches));

const markGroup = track.firstElementChild;
for (let i = 0; i < 3; i++) {
  const copy = markGroup.firstElementChild.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  markGroup.append(copy);
}
const repeatGroup = markGroup.cloneNode(true);
repeatGroup.setAttribute("aria-hidden", "true");
track.append(repeatGroup);

document.getElementById("club-top").onclick = () => {
  document.querySelector("header .brand").focus({preventScroll:true});
  window.scrollTo({top:0, behavior:tickerMotion.matches ? "instant" : "smooth"});
};
