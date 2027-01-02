function wrappedGames() {
  return data.matches
    .filter((m) => m.date.startsWith("2026-") && played(m))
    .sort((a, b) => a.date.localeCompare(b.date));
}
function wrappedBanner() {
  return wrappedGames().length
    ? '<button class="wrap26-open"><span>BWM 2026<small>Wrapped</small></span><b>Play →</b></button>'
    : "";
}
function wrappedStats() {
  const games = wrappedGames(),
    people = new Map();
  const coverage = new Set();
  function player(name) {
    if (!people.has(name))
      people.set(name, {
        name,
        goals: 0,
        assists: 0,
        total: 0,
        log: new Map(),
        played: new Set(),
      });
    return people.get(name);
  }
  for (const g of games) {
    const squad = matchLineup(g);
    if (!squad) continue;
    coverage.add(g);
    for (const name of squad) player(name).played.add(g);
  }
  for (const row of data.players) {
    const game = data.matches[row.matchIndex];
    if (!games.includes(game) || !(+row.goals || +row.assists)) continue;
    const p = player(row.player);
    p.goals += +row.goals;
    p.assists += +row.assists;
    p.total = p.goals + p.assists;
    const stats = p.log.get(game) || { goals: 0, assists: 0 };
    stats.goals += +row.goals;
    stats.assists += +row.assists;
    p.log.set(game, stats);
  }
  const leaders = (field) => {
    const max = Math.max(...Array.from(people.values(), (p) => p[field]));
    return [...people.values()].filter((p) => p[field] === max && max > 0);
  };
  let run = 0,
    best = 0;
  for (const g of games) {
    run = outcomeOf(g) === "Loss" ? 0 : run + 1;
    best = Math.max(best, run);
  }
  const margin = (g) => g.for - g.against;
  const win = games
    .filter((g) => margin(g) > 0)
    .sort((a, b) => margin(b) - margin(a))[0];
  const shots = [
    "55705965589",
    "55419960448",
    "55435387348",
    "55333839352",
    "55704786187",
    "55730370633",
  ].map((id) => "news/" + id + ".jpg");
  const portrait = (p) =>
    Object.hasOwn(matchPhotos, p.name)
      ? matchPhotos[p.name] + "/portrait.jpg"
      : shots[0];
  // Each frame has a kicker, hero, headline, supporting line and photo.
  const club = [
    ["Benchwarmers FC", "2026", "Wrapped", "The year from the Bench", shots[0]],
    [
      "In the books",
      games.length,
      "Matches",
      "Results through " + date(games.at(-1).date),
      shots[1],
    ],
    [
      "On the scoresheet",
      games.reduce((s, g) => s + Number(g.for), 0),
      "Goals",
      "Across all recorded formats",
      shots[2],
    ],
    ...(win
      ? [
          [
            "Biggest win",
            win.for + "–" + win.against,
            "vs " + win.opponent,
            date(win.date),
            shots[3],
          ],
        ]
      : []),
    [
      "Holding the line",
      games.filter((g) => +g.against === 0).length,
      "Clean sheets",
      "A shift from the whole team",
      shots[4],
    ],
    [
      "Longest run",
      best,
      "Unbeaten",
      "Consecutive matches without defeat",
      shots[1],
    ],
  ];
  const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
  const pct = (a, b) => Math.round((100 * a) / b) + "%";
  const month = (g) =>
    new Date(g.date + "T00:00Z").toLocaleString("en-GB", {
      month: "long",
      timeZone: "UTC",
    });
  const venue = (g) =>
    g.venue
      .trim()
      .replace(/\s+/g, " ")
      .replace(/ Sec(?: Sch(?:ool)?)?$/i, " Sec");
  const won = (g) => outcomeOf(g) === "Win";
  const score = (g) => g.for + "–" + g.against;
  function group(list, key) {
    const by = new Map();
    for (const g of list) {
      const k = key(g);
      if (!k) continue;
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(g);
    }
    return [...by];
  }
  // Use the original feed index, so two fixtures on one date stay separate.
  const roster = [...people.values()];
  for (const p of roster) {
    const apps = [...p.played];
    p.apps = apps.length;
    p.wins = apps.filter(won).length;
    p.shutouts = apps.filter((g) => +g.against === 0).length;
    p.winRate = p.apps ? pct(p.wins, p.apps) : "—";
    const ratesKnown =
      p.apps &&
      ![...p.log.keys()].some((g) => coverage.has(g) && !p.played.has(g));
    p.goalsPerGame = ratesKnown
      ? (sum(apps, (g) => p.log.get(g)?.goals || 0) / p.apps).toFixed(2)
      : "—";
    p.assistsPerGame = ratesKnown
      ? (sum(apps, (g) => p.log.get(g)?.assists || 0) / p.apps).toFixed(2)
      : "—";
    p.appearanceRun = 0;
    p.unbeaten = 0;
    let consecutive = 0,
      undefeated = 0;
    for (const g of coverage) {
      consecutive = p.played.has(g) ? consecutive + 1 : 0;
      p.appearanceRun = Math.max(p.appearanceRun, consecutive);
      if (!p.played.has(g)) continue;
      undefeated = outcomeOf(g) === "Loss" ? 0 : undefeated + 1;
      p.unbeaten = Math.max(p.unbeaten, undefeated);
    }
    p.active = games.filter((g) => p.log.has(g));
    p.scored = p.active.filter((g) => p.log.get(g).goals);
    p.braces = p.scored.filter((g) => p.log.get(g).goals === 2).length;
    p.hats = p.scored.filter((g) => p.log.get(g).goals >= 3).length;
    p.both = p.scored.filter((g) => p.log.get(g).assists).length;
    p.matches = p.active.length;
    p.creation = Math.max(0, ...p.active.map((g) => p.log.get(g).assists));
    let streak = 0;
    p.streak = 0;
    for (const g of games) {
      streak = p.log.has(g) ? streak + 1 : 0;
      p.streak = Math.max(streak, p.streak);
    }
  }
  const peak = (list, fn) => [...list].sort((a, b) => fn(b) - fn(a))[0];
  const qty = (n, unit) =>
    n + " " + unit + (n === 1 ? "" : unit.endsWith("match") ? "es" : "s");
  function shared(list, fn) {
    const high = peak(list, fn);
    return list.filter((x) => fn(x) === fn(high)).map((x) => x[0]);
  }
  const most = peak(games, (g) => +g.for + +g.against);
  const hundred = games.find(
    (() => {
      let total = 0;
      return (g) => (total += +g.for) >= 100;
    })(),
  );
  const venues = group(games, venue).filter(([, gs]) => gs.length >= 2);
  const fortress = peak(venues, ([, gs]) => gs.filter(won).length / gs.length);
  const months = group(games, month),
    wins = ([, gs]) => gs.filter(won).length,
    purple = peak(months, wins);
  club[2][3] = (club[2][1] / games.length).toFixed(2) + " per match";
  club.push(
    [
      "Absolute cinema",
      +most.for + +most.against,
      "Goals in one match",
      score(most) + " vs " + most.opponent,
      shots[1],
    ],
    [
      "No room for error",
      games.filter((g) => Math.abs(margin(g)) === 1).length,
      "One-goal games",
      "Decided by the smallest margin",
      shots[4],
    ],
    [
      "Sharing the love",
      roster.filter((p) => p.goals).length,
      "Distinct scorers",
      "Across the year",
      shots[5],
    ],
  );
  if (hundred)
    club.push([
      "The century",
      100,
      "Goal milestone",
      "Reached vs " + hundred.opponent + " · " + date(hundred.date),
      shots[0],
    ]);
  if (fortress) {
    const gs = fortress[1],
      w = gs.filter(won).length;
    club.push([
      "The fortress",
      pct(w, gs.length),
      shared(venues, ([, v]) => v.filter(won).length / v.length).join(" & "),
      "Best win rate · At least two matches",
      shots[2],
    ]);
  }
  if (purple[1].some(won))
    club.push([
      "Purple patch",
      purple[1].filter(won).length,
      shared(months, wins)
        .map((m) => m.slice(0, 3))
        .join(" · "),
      "Most wins in a month",
      shots[3],
    ]);
  const opponents = group(games, (g) => g.opponent);
  for (const [result, kicker] of [
    ["Win", "Favourite opponent"],
    ["Loss", "A tough matchup"],
  ]) {
    const count = ([, gs]) => gs.filter((g) => outcomeOf(g) === result).length;
    const top = peak(opponents, count);
    if (count(top) > 1)
      club.push([
        kicker,
        count(top),
        shared(opponents, count).join(" & "),
        result === "Win"
          ? "Wins against the same side"
          : "Defeats against the same side",
        shots[1],
      ]);
  }
  if (coverage.size) {
    const regulars = leaders("apps");
    const most = regulars[0].apps;
    club.push(
      [
        "On the team sheet",
        roster.filter((p) => p.apps).length,
        "Players featured",
        sum(roster, (p) => p.apps) +
          " appearances · " +
          coverage.size +
          " lineups",
        shots[4],
      ],
      [
        "Always there",
        most,
        regulars.length > 2
          ? regulars.length + " players tied"
          : regulars.map((p) => p.name).join(" & "),
        "Most appearances in recorded lineups",
        shots[0],
      ],
    );
  }
  const pairs = [];
  roster.forEach((p, i) =>
    roster.slice(i + 1).forEach((q) => {
      pairs.push({
        names: p.name + " & " + q.name,
        n: [...p.played].filter((g) => q.played.has(g)).length,
      });
    }),
  );
  const pair = peak(pairs, (x) => x.n);
  for (const duo of pairs.filter((x) => x.n && x.n === pair?.n))
    club.push([
      "Better together",
      pair.n,
      duo.names,
      "Matches played together",
      shots[0],
    ]);
  const defence = defensiveRecords(games);
  for (const [role, award] of [["GK","Safest Hands"],["DEF","The Wall"]]) {
    const best = Math.max(0,...Array.from(defence.values(),r=>r[role]));
    for (const r of defence.values()) if (best && r[role] === best)
      club.push([award, best, r.name, "Clean sheets · Registered role where needed", portrait(r), "leader"]);
  }
  const partners = new Map();
  for (const game of games.filter(shutout)) {
    const names = (matchLineup(game)||[]).filter(n=>defensiveRole(game,n)).sort();
    names.forEach((a,i)=>names.slice(i+1).forEach(b=>{
      const label = a+" & "+b;
      partners.set(label,(partners.get(label)||0)+1);
    }));
  }
  const peakPair = Math.max(0,...partners.values());
  const strongest = [...partners].filter(([,n])=>n===peakPair);
  if (peakPair >= 2) club.push(["Fortress Duo", peakPair,
    strongest.length===1 ? strongest[0][0] : strongest.length+" pairs tied",
    "Shared clean sheets · Registered roles where needed", shots[0]]);
  for (const [field, label] of [
    ["goals", "Goals"],
    ["assists", "Assists"],
    ["total", "Goal contributions"],
  ]) {
    const top = leaders(field);
    for (const p of top)
      club.push([
        top.length > 1 ? "Joint leader" : "Club leader",
        p[field],
        p.name,
        label,
        portrait(p),
        "leader",
      ]);
  }
  club.push([
    "To everyone on the Bench",
    "Thank",
    "you!",
    "See you on the pitch in 2027.",
    shots[5],
  ]);
  function twin(p) {
    if (p.assists / p.total >= 0.6)
      return [
        "Kevin De Bruyne",
        "Creator",
        pct(p.assists, p.total) + " of your contributions came from assists",
      ];
    if (p.both && p.assists / p.total >= 0.25)
      return [
        "Harry Kane",
        "Forward",
        qty(p.both, "game") + " scoring and assisting",
      ];
    if (p.hats)
      return [
        "Erling Haaland",
        "Finisher",
        qty(p.hats, "game") + " with at least three goals",
      ];
    if (p.streak >= 3)
      return [
        "Mohamed Salah",
        "Consistent",
        p.streak + " team games in a row contributing",
      ];
    if (p.assists)
      return [
        "Antoine Griezmann",
        "All-rounder",
        qty(p.goals, "goal") + " and " + qty(p.assists, "assist"),
      ];
    return [
      "Filippo Inzaghi",
      "Poacher",
      qty(p.goals, "goal") + " · All finishing, no assists",
    ];
  }
  function personal(p) {
    const photo = portrait(p),
      log = (g) => p.log.get(g);
    const total = (g) => log(g).goals + log(g).assists;
    const attendance = [];
    if (p.apps) {
      const gamesPlayed = [...p.played];
      const teammates = roster
        .filter((q) => q !== p)
        .map((q) => ({
          name: q.name,
          count: gamesPlayed.filter((g) => q.played.has(g)).length,
        }))
        .sort((a, b) => b.count - a.count);
      attendance.push(
        [
          "On the team sheet",
          p.apps,
          p.apps === 1 ? "Appearance" : "Appearances",
          "Across " + coverage.size + " recorded lineups",
          photo,
        ],
        [
          "When you played",
          p.winRate,
          "Win rate",
          qty(p.wins, "win") + " in " + qty(p.apps, "match"),
          shots[1],
        ],
        [
          "Your longest run",
          p.appearanceRun,
          "In a row",
          "Consecutive recorded lineups",
          shots[2],
        ],
        [
          "Holding the line",
          p.shutouts,
          "Team clean sheets",
          "Team shutouts when you played",
          shots[4],
        ],
        [
          "Your unbeaten run",
          p.unbeaten,
          "Unbeaten",
          "Consecutive appearances without defeat",
          shots[3],
        ],
      );
      const max = teammates[0]?.count;
      if (max) {
        const tied = teammates.filter((q) => q.count === max);
        attendance.splice(2, 0, [
          "Side by side",
          max,
          tied.length > 2
            ? tied.length + " teammates tied"
            : tied.map((q) => q.name).join(" & "),
          "Matches played together",
          shots[5],
        ]);
      }
      attendance.push([
        "Your first outing",
        score(gamesPlayed[0]),
        gamesPlayed[0].opponent,
        date(gamesPlayed[0].date),
        shots[1],
      ]);
      if (p.total && p.goalsPerGame !== "—")
        attendance.splice(3, 0, [
          "Per appearance",
          p.goalsPerGame,
          "Goals per game",
          p.assistsPerGame + " assists per game · Recorded lineups only",
          shots[4],
        ]);
    }
    const record = defence.get(p.name);
    if (record) {
      attendance.splice(attendance.findIndex(card => card[0] === "Holding the line"), 1);
      attendance.unshift(["Clean sheets", record.clean, p.name,
      record.apps+" defensive appearances"+(record.estimated ? " · Registered role" : ""), photo]);
    }
    if (!p.total) {
      const stories = [
        ["Player edition", "2026", p.name, "Your year on the pitch", photo],
        ...attendance,
        [
          p.apps === 1 ? "Appearance" : "Appearances",
          p.apps,
          p.name,
          qty(p.wins, "win") + " with BWM",
          photo,
        ],
      ];
      return stories;
    }
    const best = peak(p.active, total);
    const first = p.scored[0] || p.active[0];
    const cards = [
      ["Player edition", "2026", p.name, "Your year on the pitch", photo],
      [
        p.scored.length
          ? "Your first goal came here"
          : "Your first assist came here",
        score(first),
        first.opponent,
        date(first.date),
        shots[1],
      ],
      [
        "Your biggest day",
        total(best),
        "vs " + best.opponent,
        qty(log(best).goals, "goal") +
          " · " +
          qty(log(best).assists, "assist") +
          " · " +
          date(best.date),
        shots[2],
      ],
      [
        "On the scoresheet",
        p.matches,
        "Matches",
        "With a goal or an assist",
        shots[3],
      ],
    ];
    const partners = roster
      .filter((q) => q !== p)
      .map((q) => ({
        name: q.name,
        n: p.active.filter((g) => q.log.has(g)).length,
      }))
      .sort((a, b) => b.n - a.n);
    const buddy = partners[0];
    if (buddy?.n) {
      const tied = partners.filter((q) => q.n === buddy.n);
      cards.push([
        "Better together",
        buddy.n,
        tied.length > 2
          ? tied.length + " teammates tied"
          : tied.map((q) => q.name).join(" & "),
        "Shared matches with goals or assists",
        shots[0],
      ]);
    }
    for (const [key, label] of [
      [month, "Peak form"],
      [venue, "Your favourite ground"],
    ]) {
      const top = peak(group(p.active, key), ([, gs]) => sum(gs, total));
      if (top) {
        const tied = shared(group(p.active, key), ([, gs]) => sum(gs, total));
        cards.push([
          label,
          sum(top[1], total),
          tied.length > 2
            ? tied.length + (key === month ? " months tied" : " venues tied")
            : tied.join(" & "),
          "Goals and assists combined",
          shots[4],
        ]);
      }
    }
    const extras = [];
    function add(k, v, h, s) {
      extras.push([k, v, h, s, shots[extras.length % shots.length]]);
    }
    if (p.scored.length) {
      const [opp, gs] = peak(
        group(p.scored, (g) => g.opponent),
        ([, list]) => sum(list, (g) => log(g).goals),
      );
      const goals = sum(gs, (g) => log(g).goals);
      add(
        "They might remember you",
        pct(goals, p.goals),
        "vs " + opp,
        goals + " of " + qty(p.goals, "goal"),
      );
      const w = p.scored.filter(won).length;
      add(
        "When you scored",
        pct(w, p.scored.length),
        "Team win rate",
        qty(w, "win") + " in " + qty(p.scored.length, "scoring match"),
      );
      const mates = roster.filter(
        (q) => q !== p && p.scored.some((g) => q.log.get(g)?.goals),
      );
      add(
        "Company on the scoresheet",
        mates.length,
        "Other scorers",
        "Different teammates scoring in those games",
      );
      const big = peak(p.scored, (g) => log(g).goals / +g.for);
      if (+big.for)
        add(
          "You took charge",
          pct(log(big).goals, +big.for),
          "Of our goals",
          score(big) + " vs " + big.opponent,
        );
      if (p.hats || p.braces)
        add(
          "When it rains, it pours",
          pct(
            sum(
              p.scored.filter((g) => log(g).goals >= 2),
              (g) => log(g).goals,
            ),
            p.goals,
          ),
          "Multi-goal share",
          p.braces + " braces · " + p.hats + " hat-trick games",
        );
    }
    if (p.assists)
      add(
        "The provider",
        pct(p.assists, p.total),
        "Assist share",
        p.assists + " of your " + p.total + " contributions",
      );
    if (p.creation > 1)
      add(
        "The architect",
        p.creation,
        "Assists in one game",
        "vs " + peak(p.active, (g) => log(g).assists).opponent,
      );
    if (p.both)
      add("The all-rounder", p.both, "Matches", "You scored and assisted");
    if (p.streak > 1)
      add(
        "Your longest streak",
        p.streak,
        "Team games in a row",
        "With a goal or assist",
      );
    const closing = [
      "Goal contributions",
      p.total,
      p.name,
      qty(p.goals, "goal") + "   /   " + qty(p.assists, "assist"),
      photo,
    ];
    const [pro, style, reason] = twin(p);
    const mix = [
      cards[0],
      ...attendance.slice(0, 3),
      ...cards.slice(1, 4),
      ...attendance.slice(3, 5),
      ...extras.slice(0, 1),
      ...cards.slice(4),
      ...attendance.slice(5),
      ...extras.slice(1),
    ];
    const stories = [
      ...mix.slice(0, 10),
      [p.name, style, pro, reason, photo, "twin"],
      closing,
    ];
    stories.bonus = mix.slice(10);
    return stories;
  }
  return { club, people, personal, coverage };
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".wrap26-open")) openWrapped();
});
function openWrapped() {
  const { club, people, personal, coverage } = wrappedStats();
  const box = document.createElement("dialog");
  box.id = "wrap26";
  box.setAttribute("aria-label", "BWM Wrapped 2026");
  box.innerHTML =
    '<div><select aria-label="Choose club or player"><option value="">Club · All formats</option></select><button aria-label="Close">✕</button></div><canvas width="1080" height="1920" role="img"></canvas><section><div></div><div style="margin-top:8px"><button aria-label="Previous">←</button><button>Pause</button><button aria-label="Next">→</button><button id="save26">Save PNG</button><button>Video</button></div></section>';
  const pick = box.querySelector("select"),
    canvas = box.querySelector("canvas"),
    ctx = canvas.getContext("2d"),
    bar = box.querySelector("section div");
  const [close, prev, pause, next, save, video] =
    box.querySelectorAll("button");
  for (const name of [...people.keys()].sort())
    pick.add(new Option(name, name));
  document.body.append(box);
  box.showModal();
  let dirty = true;
  const images = new Map();
  function image(src) {
    if (!images.has(src)) {
      const i = new Image();
      i.onload = () => {
        dirty = true;
      };
      i.src = src;
      images.set(src, i);
    }
    return images.get(src);
  }
  const crest = image("crest.svg"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let slides = club,
    index = 0,
    time = 0,
    paused = reduce,
    frame,
    previous = performance.now(),
    recording = null;
  const duration = 6200;
  function show(n) {
    dirty = true;
    index = (n + slides.length) % slides.length;
    time = 0;
    bar.innerHTML =
      '<i style="--done:1"></i>'.repeat(index) +
      '<i style="--done:0"></i>'.repeat(slides.length - index);
    canvas.setAttribute("aria-label", slides[index].slice(0, 4).join(" · "));
    image(slides[index][4]);
    image(slides[(index + 1) % slides.length][4]);
    pause.textContent = paused ? "Play" : "Pause";
  }
  // Render the moving pigment at low resolution; paper grain stays at print resolution.
  function layer(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c.getContext("2d");
  }
  const field = layer(144, 256),
    pixels = field.createImageData(144, 256);
  const paper = layer(256, 256),
    noise = paper.createImageData(256, 256);
  for (let i = 0; i < noise.data.length; i += 4) {
    noise.data.fill(Math.random() > 0.5 ? 255 : 0, i, i + 3);
    noise.data[i + 3] = Math.random() * 39;
  }
  paper.putImageData(noise, 0, 0);
  const grain = ctx.createPattern(paper.canvas, "repeat");
  const dots = layer(12, 12);
  dots.fillStyle = "#090513";
  dots.fillRect(0, 0, 12, 12);
  dots.globalCompositeOperation = "destination-out";
  dots.beginPath();
  dots.arc(6, 6, 4.6, 0, Math.PI * 2);
  dots.fill();
  const screen = ctx.createPattern(dots.canvas, "repeat");
  const palettes = [
    [
      "090711",
      "100a20",
      "271252",
      "7132ff",
      "d285ff",
      "ff5934",
      "ffce65",
      "fff2cf",
    ],
    [
      "10051b",
      "350a56",
      "8c174f",
      "f33c18",
      "ff7422",
      "ffb532",
      "ffe098",
      "fff2cf",
    ],
    [
      "080711",
      "100c22",
      "170c39",
      "361586",
      "7d43ff",
      "bc81ff",
      "efbcff",
      "ffffff",
    ],
  ].map((colors) => {
    const g = field.createLinearGradient(0, 0, 144, 0);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), "#" + v));
    field.fillStyle = g;
    field.fillRect(0, 0, 144, 1);
    return field.getImageData(0, 0, 144, 1).data;
  });
  function flow(t, variant) {
    const colors = palettes[variant];
    for (let y = 0; y < 256; y++) {
      const a = y * 0.033 + t * 0.81,
        bend = 1.6 * Math.sin(a) + 0.68 * Math.cos(a * 1.67 - t);
      for (let x = 0; x < 144; x++) {
        const u = x * 0.034 + bend;
        const d =
          Math.sin(u + t * 0.54) +
          0.66 * Math.cos(a * 0.82 + u * 0.56) +
          0.25 * Math.sin(2 * u - a - t);
        const k =
          Math.floor(
            143 * Math.exp(-Math.abs(d) * (variant === 1 ? 1.03 : 2.3)),
          ) * 4;
        const j = (y * 144 + x) * 4;
        pixels.data[j] = colors[k];
        pixels.data[j + 1] = colors[k + 1];
        pixels.data[j + 2] = colors[k + 2];
        pixels.data[j + 3] = 255;
      }
    }
    field.putImageData(pixels, 0, 0);
    ctx.drawImage(field.canvas, 0, 0, 1080, 1920);
  }
  function paint(ms) {
    const [label, value, title, sub, src] = slides[index],
      photo = image(src);
    const t = ms / 1000,
      ease = (d) => 1 - (1 - Math.min(1, Math.max(0, (t - d) / 0.95))) ** 4;
    const ink = "#140d20",
      cream = "#fff9ea",
      gold = "#ffda65";
    const personal = !!pick.value,
      cover = index === 0,
      final = index === slides.length - 1;
    const portrait = personal ? final || cover : slides[index][5] === "leader",
      fg = cream,
      accent = gold;
    function rect(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    }
    function shot(y, h, focus = 0.5) {
      if (!photo.naturalWidth) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y, 1080, h);
      ctx.clip();
      const scale =
        Math.max(1080 / photo.width, h / photo.height) *
        (1.01 + 0.08 * (1 - ease(0)) + t * 0.009);
      const w = scale * photo.width,
        height = scale * photo.height;
      ctx.drawImage(
        photo,
        (1080 - w) * focus,
        y + (h - height) * 0.36,
        w,
        height,
      );
      ctx.restore();
    }
    // Baseline masks uncover each line independently.
    function line(
      s,
      y,
      size,
      color = fg,
      type = "display",
      delay = 0.15,
      x = 60,
      width = 960,
      align = "left",
    ) {
      ctx.save();
      ctx.font =
        type === "serif"
          ? "italic 400 " + size + 'px "TeX Gyre Termes"'
          : type === "small"
            ? "600 " + size + "px Arial"
            : type === "number"
              ? "800 " + size + 'px "Integral Digits","Integral CF"'
              : "500 " + size + 'px "Integral CF"';
      ctx.fillStyle = color;
      ctx.fontKerning = "normal";
      const text = type === "display" ? String(s).toUpperCase() : String(s);
      const tracking = type === "serif" ? -0.025 : 0;
      ctx.letterSpacing = size * tracking + "px";
      // Fit long names and scores without stretching their letterforms.
      const measured = ctx.measureText(text).width;
      if (measured > width) {
        size *= width / measured;
        ctx.font = ctx.font.replace(/[0-9.]+px/, size + "px");
        ctx.letterSpacing = size * tracking + "px";
      }
      ctx.textAlign = align;
      ctx.beginPath();
      ctx.rect(0, y - size * 1.15, 1080, size * 1.42);
      ctx.clip();
      const p = ease(delay);
      ctx.globalAlpha = p;
      ctx.fillText(text, x, y + (1 - p) * size * 1.5);
      ctx.restore();
    }
    function fade(y, end, a, b) {
      const g = ctx.createLinearGradient(0, y, 0, end);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      rect(0, y, 1080, end - y, g);
    }
    const n =
      typeof value === "number" ? Math.round(value * ease(0.18)) : value;
    const violet = "#5a28cf",
      lilac = "#c5adff",
      orange = "#ff673e",
      mint = "#a5f9cd";
    const p = ease(0.08),
      phase = t + index;
    const bg = (c) => rect(0, 0, 1080, 1920, c);
    const center = (
      s,
      y,
      size,
      c = cream,
      font = "display",
      d = 0.2,
      w = 896,
    ) => line(s, y, size, c, font, d, 540, w, "center");
    const number = (y, size = 290, c = cream) =>
      center(n, y, size, c, "number", 0.12, 790);
    const kicker = (y, c = gold) => center(label, y, 75, c, "serif", 0.04);
    const caption = (y, c = cream) => {
      center(title, y, 98, c);
      center(sub, y + 105, 59, c, "serif", 0.41);
    };
    function ring(x, y, r, c, weight = 4, fraction = 1) {
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, Math.PI * 2 * fraction - Math.PI / 2);
      ctx.strokeStyle = c;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
    function burst(x, y, r, c, count = 26) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 0.18);
      ctx.beginPath();
      for (let j = 0; j < count * 2; j++) {
        const a = (Math.PI * j) / count,
          b = r * (j % 2 ? 0.76 : 1) * (0.55 + 0.45 * p);
        ctx.lineTo(Math.cos(a) * b, Math.sin(a) * b);
      }
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.fill();
      ctx.restore();
    }
    function crop(x, y, w, h, focus = 0.5) {
      if (w < 1) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.translate(x, y);
      ctx.scale(w / 1080, w / 1080);
      shot(0, (h * 1080) / w, focus);
      ctx.restore();
    }
    function film(y) {
      rect(0, y, 1080, 535, "#0b0912");
      for (let i = -1; i < 20; i++) {
        const x = i * 63 + ((t * 35) % 63);
        rect(x, y + 15, 35, 22, cream);
        rect(x, y + 498, 35, 22, cream);
      }
      for (let i = -1; i <= 1; i++)
        crop(
          166 + i * 772 + 70 * Math.sin(t * 0.7),
          y + 53,
          748,
          429,
          0.45 + i * 0.25,
        );
    }
    function ticket() {
      flow(phase, 2);
      ctx.save();
      ctx.translate(540, 960 + 250 * (1 - p));
      ctx.rotate(-0.055);
      ctx.translate(-540, -960);
      rect(125, 340, 830, 1240, cream);
      rect(125, 340, 830, 200, violet);
      center(label, 470, 64, cream, "serif", 0.12, 760);
      number(925, 265, ink);
      center(title, 1080, 92, ink, "display", 0.24, 750);
      for (let x = 125; x < 945; x += 32) rect(x, 1170, 19, 3, ink);
      for (const x of [125, 955]) ring(x, 1170, 18, ink, 36);
      center(sub, 1300, 56, ink, "serif", 0.4, 735);
      for (let j = 0; j < 79 * p; j++)
        rect(187 + 9 * j, 1375, 2 + ((j * j) % 7), 111, ink);
      ctx.restore();
    }
    function dial() {
      bg(ink);
      const c = index % 2 ? orange : mint;
      for (let j = 0; j < 100; j++) {
        ctx.save();
        ctx.translate(540, 900);
        ctx.rotate((j * Math.PI) / 50);
        rect(
          -6,
          -460,
          12,
          j % 5 ? 45 : 79,
          j < p * parseFloat(value) ? c : "#362754",
        );
        ctx.restore();
      }
      kicker(330, c);
      number(975, 216);
      caption(1530);
    }
    function playerPoster() {
      const mode = cover
        ? 0
        : final
          ? 4
          : 1 + ["Goals", "Assists", "Goal contributions"].indexOf(sub);
      const c = [lilac, gold, mint, orange, cream][mode];
      bg(mode === 2 ? "#023d35" : ink);
      if (mode === 0 || mode === 3) {
        flow(phase, mode === 0 ? 2 : 1);
        fade(850, 1520, "#140d2000", ink);
        rect(0, 1520, 1080, 400, ink);
        ctx.save();
        ctx.beginPath();
        ctx.arc(540, 790, 417 * p, 0, Math.PI * 2);
        ctx.clip();
        crop(120, 370, 840, 840);
        ctx.restore();
        ring(540, 790, 435, cream, 3, p);
      } else if (mode === 2) {
        for (let j = 0; j < 3; j++) {
          const y = 330 + j * 294;
          crop(80 + (j === 1 ? 120 : 0), y, 800 * ease(j * 0.12), 274, 0.5);
        }
      } else {
        shot(0, 1490);
        fade(0, 420, "#10091cef", "#10091c00");
        fade(820, 1490, "#140d2000", ink);
        if (mode === 1) {
          burst(850, 1050, 149, gold);
          if (crest.naturalWidth) ctx.drawImage(crest, 765, 965, 170, 170);
        }
      }
      line(
        cover ? "Player edition" : label,
        1270,
        66,
        c,
        "serif",
        0.12,
        84,
        910,
      );
      line(title, 1410, 126, cream, "display", 0.23, 84, 910);
      rect(84, 1470, 910 * p, 3, c);
      line(n, 1650, 158, c, "number", 0.3, 84, 395);
      line(
        cover ? "Wrapped" : sub,
        1635,
        62,
        cream,
        "serif",
        0.4,
        995,
        498,
        "right",
      );
    }
    function poster() {
      if (slides[index][5] === "twin") {
        flow(phase, 0);
        rect(0, 0, 1080, 1920, "#12051a62");
        for (let i = 0; i < 15; i++)
          ring(
            540,
            945,
            304 + 18 * i + 13 * Math.sin(t + i * 0.23),
            "#d8adff7a",
            3,
            p,
          );
        rect(0, 730, 1080, 452, ink);
        center(label + "’s pro twin", 314, 78, gold, "serif");
        center(title, 942, 122, cream, "display", 0.48);
        center(n, 1065, 78, gold, "serif", 0.73);
        center(sub, 1590, 59, cream, "serif", 0.72);
        center("Just for fun · BWM stats only", 1680, 36, lilac, "small");
        return;
      }
      if (portrait) return playerPoster();
      if (cover) {
        flow(t, 0);
        for (let i = 0; i < 5; i++)
          ring(
            540,
            961,
            453 + i * 28 + 12 * Math.sin(t + i * 0.5),
            "#fff9ea66",
            2,
            p,
          );
        ctx.shadowBlur = 24;
        ctx.shadowColor = ink;
        number(986);
        center("Wrapped", 1145, 155, gold, "serif", 0.31);
        ctx.shadowBlur = 0;
        return;
      }
      if (final) {
        bg(ink);
        shot(0, 1920);
        fade(0, 450, "#140d20ee", "#140d2000");
        fade(730, 1920, "#140d2000", ink);
        for (let j = 0; j < 44; j++) {
          ctx.save();
          ctx.translate(
            (j * 317 + 60 * Math.sin(j + t)) % 1080,
            (j * 143 + t * 108) % 1920,
          );
          ctx.rotate(t + j);
          rect(0, 0, 10, 27, [lilac, orange, gold][j % 3]);
          ctx.restore();
        }
        center("Thank you", 1430, 130);
        center(sub, 1550, 68, gold, "serif", 0.38);
        return;
      }
      switch (label) {
        case "Your first outing":
        case "In the books":
        case "Your first goal came here":
        case "Your first assist came here":
          return ticket();
        case "On the team sheet":
        case "On the scoresheet": {
          bg(personal ? "#173e30" : "#280d45");
          line(label, 365, 78, gold, "serif", 0.04, 85);
          line(n, 704, 290, cream, "number", 0.12, 85, 865);
          line(title, 839, 100, cream, "display", 0.22, 85, 860);
          const cols = Math.ceil(Math.sqrt(value * 1.6)),
            gap = Math.min(210, 860 / cols);
          for (let i = 0; i < value; i++) {
            const x = 540 + ((i % cols) - (cols - 1) / 2) * gap,
              y = 990 + Math.floor(i / cols) * gap;
            ring(x, y, gap * 0.17, i < n ? gold : "#664883", gap * 0.32);
          }
          line(sub, 1650, 64, cream, "serif", 0.35, 85, 885);
          return;
        }
        case "Biggest win":
        case "Always there":
        case "Your biggest day":
          bg(ink);
          shot(225, 713);
          rect(0, 938, 1080, 660, violet);
          rect(0, 938, 1080 * p, 15, gold);
          kicker(1090);
          number(1350, 236);
          caption(1470);
          return;
        case "Holding the line":
        case "Your favourite ground":
          bg("#073d35");
          for (let j = 0; j < 7; j++)
            rect(0, 240 + j * 207, 1080, 102, "#ffffff08");
          ctx.strokeStyle = "#b1ffddaa";
          ctx.lineWidth = 5;
          ctx.strokeRect(62, 238, 956, 1444);
          ctx.strokeRect(198, 238, 684, 224);
          ctx.strokeRect(198, 1458, 684, 224);
          rect(62, 960, 956 * p, 4, "#b1ffddaa");
          ring(540, 960, 245, mint, 5, p);
          kicker(630, mint);
          number(1040, 229);
          caption(1270);
          return;
        case "Your longest run":
        case "Longest run":
        case "Your unbeaten run":
        case "Your longest streak":
          bg("#210e34");
          for (let j = 0; j < value; j++) {
            const w = 970 / value;
            rect(
              54 + j * w,
              1560 - (240 + (630 * j) / value) * ease((j / value) * 0.58),
              w * 0.84,
              (240 + (630 * j) / value) * ease((j / value) * 0.58),
              j === value - 1 ? gold : "#966aff",
            );
          }
          line(label, 370, 72, lilac, "serif");
          line(n, 675, 280, gold, "number");
          line(title, 805, 95);
          center(sub, 1680, 61, cream, "serif");
          return;
        case "Per appearance":
        case "Absolute cinema":
        case "The architect":
          bg("#35131c");
          kicker(370);
          film(496);
          number(1340, 250, orange);
          caption(1480);
          return;
        case "No room for error":
        case "The all-rounder":
          bg(ink);
          rect(540, 0, 540 * p, 1920, violet);
          rect(537, 230, 6, 1360, cream);
          burst(540, 930, 380, orange, 38);
          kicker(405);
          number(1040, 287);
          caption(1450);
          return;
        case "Sharing the love":
        case "Company on the scoresheet":
          bg(violet);
          kicker(357);
          number(692, 280, gold);
          for (let j = 0; j < value; j++) {
            const scale = Math.min(1, 6 / Math.ceil(value / 8)),
              x = 540 + ((j % 8) - 3.5) * 115 * scale - 44 * scale,
              y = 800 + Math.floor(j / 8) * 100 * scale;
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(
              scale * ease((j / value) * 0.5),
              scale * ease((j / value) * 0.5),
            );
            ctx.fillStyle = j % 3 ? cream : gold;
            ctx.beginPath();
            for (const [u, v] of [
              [0, 14],
              [26, 0],
              [44, 13],
              [62, 0],
              [88, 14],
              [78, 38],
              [67, 34],
              [67, 79],
              [21, 79],
              [21, 34],
              [10, 38],
            ])
              ctx.lineTo(u, v);
            ctx.fill();
            ctx.restore();
          }
          caption(1500);
          return;
        case "The century":
        case "You took charge":
          flow(phase, 1);
          rect(0, 0, 1080, 1920, "#19082b75");
          burst(540, 906, 457, ink, 52);
          kicker(350);
          number(985, 213, gold);
          caption(1510);
          return;
        case "When you played":
        case "The fortress":
        case "When you scored":
        case "The provider":
          return dial();
        case "Purple patch":
        case "Peak form":
          bg("#251048");
          rect(76, 430, 928, 1020, cream);
          rect(76, 430, 928, 235, lilac);
          for (let j = 0; j < 8; j++) rect(150 + j * 110, 392, 17, 98, orange);
          kicker(592, ink);
          number(1060, 300, violet);
          center(title, 1270, 90, ink);
          center(sub, 1610, 68, cream, "serif");
          return;
        case "Side by side":
        case "Better together":
          bg("#171027");
          for (let j = 0; j < 2; j++)
            ring(
              540 + (j ? 1 : -1) * (410 - 227 * p),
              931,
              272,
              j ? orange : lilac,
              60,
            );
          kicker(410);
          ring(540, 931, 111, ink, 25);
          number(977, 115);
          caption(1460);
          return;
        case "They might remember you":
        case "Favourite opponent":
        case "A tough matchup":
          bg(ink);
          shot(300, 895);
          fade(600, 1195, "#140d2000", ink);
          rect(0, 1195, 1080 * p, 280, orange);
          line(label, 1122, 74, cream, "serif");
          center(n, 1410, 193, ink, "number");
          caption(1600);
          return;
        default:
          flow(phase, 2);
          rect(0, 0, 1080, 1920, "#140d2077");
          kicker(590);
          number(1030, 215);
          caption(1300);
      }
    }
    poster();
    rect(0, 0, 1080, 1920, grain);
    if (crest.naturalWidth) ctx.drawImage(crest, 58, 80, 113, 113);
    line("BENCHWARMERS FC", 150, 34, fg, "small", 0, 198, 490);
    line(
      cover ? "SINGAPORE" : "WRAPPED   /   2026",
      150,
      32,
      fg,
      "small",
      0,
      1020,
      340,
      "right",
    );
    rect(60, 1790, 960, 2, "#ffffff66");
    rect(60, 1789, (960 * (index + t / 6.2)) / slides.length, 5, accent);
    line("@benchwarmersfcsg", 1857, 36, fg, "small", 0.18);
    line(
      String(index + 1).padStart(2, "0") +
        "   /   " +
        String(slides.length).padStart(2, "0"),
      1857,
      36,
      fg,
      "small",
      0.18,
      1020,
      290,
      "right",
    );
  }
  function tick(now) {
    if (!box.open) return;
    if (!panel.hidden) {
      previous = now;
      frame = requestAnimationFrame(tick);
      return;
    }
    const delta = Math.min(100, now - previous);
    previous = now;
    if (!paused && !document.hidden) time += delta;
    if (time >= duration) {
      if (recording) {
        if (recording.state === "recording") recording.stop();
        paused = true;
        time = duration - 1;
      } else if (index === slides.length - 1) {
        paused = true;
        pause.textContent = "Replay";
      } else show(index + 1);
    }
    if (dirty || (!paused && (!reduce || recording)))
      paint((paused || reduce) && !recording ? 1600 : time);
    dirty = false;
    bar.children[index].style.setProperty(
      "--done",
      Math.min(1, time / duration),
    );
    frame = requestAnimationFrame(tick);
  }
  function move(n) {
    if (!recording) show(index + n);
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  pause.onclick = () => {
    if (recording) return;
    if (time >= duration) show(0);
    if (!paused && time < 1450) time = 1450;
    dirty = true;
    paused = !paused;
    pause.textContent = paused ? "Play" : "Pause";
  };
  pick.onchange = () => {
    slides = pick.value ? personal(people.get(pick.value)) : club;
    show(0);
    hub();
  };
  let start;
  canvas.onpointerdown = (e) => {
    start = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointerup = (e) =>
    move(
      Math.abs(e.clientX - start) > 30
        ? start > e.clientX
          ? 1
          : -1
        : e.clientX < innerWidth / 2
          ? -1
          : 1,
    );
  box.onkeydown = (e) => {
    if (!panel.hidden) return;
    if (e.target === pick && e.key.startsWith("Arrow")) return;
    if (e.key === "ArrowRight") move(1);
    if (e.key === "ArrowLeft") move(-1);
  };
  close.onclick = () => box.close();
  box.onclose = () => {
    cancelAnimationFrame(frame);
    if (recording?.state === "recording") recording.stop();
    box.remove();
  };
  function download(blob, ext) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download =
      "BWM-2026-" + (pick.value || "club") + "-" + (index + 1) + "." + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  save.onclick = () => {
    paint(1800);
    canvas.toBlob((b) => download(b, "png"));
    paint(reduce || paused ? 1600 : time);
  };
  const mime =
    window.MediaRecorder &&
    canvas.captureStream &&
    ["video/mp4;codecs=avc1.42E028", "video/mp4", "video/webm"].find((type) =>
      MediaRecorder.isTypeSupported(type),
    );
  video.hidden = !mime;
  video.title = "Save this slide as an animated clip";
  video.onclick = () => {
    const stream = canvas.captureStream(30),
      chunks = [];
    function finish() {
      stream.getTracks().forEach((t) => t.stop());
      recording = null;
      video.textContent = "Video";
      for (const c of [menu, pick, prev, next, pause, video, save])
        c.disabled = false;
      pause.textContent = "Play";
      time = 0;
      paused = true;
      paint(1800);
    }
    try {
      recording = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 6000000,
      });
      recording.ondataavailable = (e) => chunks.push(e.data);
      recording.onstop = () => {
        if (box.open && chunks.length)
          download(
            new Blob(chunks, { type: mime.split(";")[0] }),
            mime.includes("mp4") ? "mp4" : "webm",
          );
        finish();
      };
      time = 0;
      paused = false;
      paint(0);
      recording.start();
      for (const c of [menu, pick, prev, next, pause, video, save])
        c.disabled = true;
      video.textContent = "Saving…";
    } catch {
      finish();
      video.textContent = "Unavailable";
      video.disabled = true;
    }
  };
  // Explore, quiz and comparison views share the same match snapshot as the stories.
  let inHub = false;
  const menu = document.createElement("button");
  menu.textContent = "Explore";
  close.before(menu);
  const panel = document.createElement("article");
  panel.id = "explore26";
  box.append(panel);
  const names = [...people.keys()].sort();
  function control(tag, text, parent = panel) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }
  function action(text, fn, parent) {
    const b = control("button", text, parent);
    b.onclick = fn;
    return b;
  }
  function view(heading) {
    inHub = false;
    panel.hidden = false;
    panel.replaceChildren();
    control("small", "BWM   /   WRAPPED 2026");
    control("h2", heading);
    panel.scrollTop = 0;
    box.querySelector("section").inert = true;
    menu.textContent = "Back";
    menu.focus();
  }
  function watch(i = 0) {
    panel.hidden = true;
    menu.textContent = "Explore";
    box.querySelector("section").inert = false;
    paused = reduce;
    show(i);
  }
  function hub() {
    view(pick.value || "Your year on the pitch");
    inHub = true;
    menu.textContent = "Story";
    action("Play the story  →", () => watch());
    if (coverage.size) action("Explore appearances", appearanceExplorer);
    action("How well do you know BWM?", () => quiz());
    if (names.length) {
      if (names.some((n) => people.get(n).total))
        action("Who’s your pro twin?", () => twins());
      if (names.length > 1) action("Go head to head", compare);
      action("Explore the awards", awards);
    }
    control("h3", "Pick a moment");
    if (pick.value) {
      const previous = slides[index]?.[0];
      slides = personal(people.get(pick.value));
      index = Math.max(
        0,
        slides.findIndex((s) => s[0] === previous),
      );
    }
    slides.forEach((s, i) =>
      action(
        String(i + 1).padStart(2, "0") +
          "   /   " +
          (s[0] === "Better together" && !pick.value
            ? s[2]
            : s[5] === "leader"
              ? s[3]
              : s[0] === pick.value
                ? "Pro twin"
                : s[0]),
        () => watch(i),
      ),
    );
    if (slides.bonus?.length) {
      control("h3", "Extra stats");
      for (const extra of slides.bonus)
        action(extra[0], () => {
          slides.splice(slides.length - 2, 0, extra);
          watch(slides.length - 3);
        });
    }
  }
  function chooser(initial, change, label, options = names) {
    const select = control("select", "");
    select.setAttribute("aria-label", label);
    for (const name of options) select.add(new Option(name, name));
    select.value = initial;
    select.onchange = () => change(select.value);
    return select;
  }
  function appearanceExplorer() {
    view("Appearance tracker");
    const options = names
      .filter((name) => people.get(name).apps)
      .sort((a, b) => people.get(b).apps - people.get(a).apps);
    const input = chooser(
      options.includes(pick.value) ? pick.value : options[0],
      update,
      "Player appearances",
      options,
    );
    const result = control("article", "");
    result.className = "tracker-results";
    function update() {
      result.replaceChildren();
      const p = people.get(input.value);
      control(
        "h3",
        p.apps + " / " + coverage.size + " recorded lineups",
        result,
      );
      control(
        "p",
        p.wins +
          " wins · " +
          p.winRate +
          " win rate · " +
          p.shutouts +
          " team clean sheets",
        result,
      );
      action(
        "Watch " + p.name + "’s year →",
        () => {
          pick.value = p.name;
          slides = personal(p);
          watch(1);
        },
        result,
      );
      const table = control("table", "", result);
      for (const g of [...coverage].reverse()) {
        const row = table.insertRow();
        for (const v of [
          date(g.date).replace(/ 2026$/, ""),
          g.opponent,
          p.played.has(g) ? "Played" : "—",
        ])
          row.insertCell().textContent = v;
      }
    }
    update();
  }
  function twins() {
    view("Who’s your pro twin?");
    control(
      "p",
      "For players with a goal or assist. A playful match based on BWM stats only.",
    );
    const options = names.filter((n) => people.get(n).total);
    const player = chooser(
      options.includes(pick.value) ? pick.value : options[0],
      () => {},
      "Choose a player",
      options,
    );
    action("Reveal my match  →", () => {
      pick.value = player.value;
      slides = personal(people.get(player.value));
      watch(slides.length - 2);
    });
  }
  const metrics = [
    ["apps", "Appearances"],
    ["wins", "Wins when playing"],
    ["shutouts", "Team clean sheets"],
    ["appearanceRun", "Consecutive lineups"],
    ["unbeaten", "Unbeaten appearances"],
    ["goals", "Goals"],
    ["assists", "Assists"],
    ["total", "Contributions"],
    ["matches", "Games with a goal or assist"],
    ["hats", "Hat-trick games"],
    ["braces", "Braces"],
    ["both", "Scored and assisted"],
    ["creation", "Most assists in one game"],
    ["streak", "Longest contribution streak"],
  ];
  function compare() {
    view("Head to head");
    const a = chooser(pick.value || names[0], update, "First player");
    const b = chooser(
      names.find((n) => n !== a.value),
      update,
      "Second player",
    );
    control(
      "p",
      "Rates use only the " +
        coverage.size +
        " recorded lineups. Goals and assists include all formats.",
    );
    const table = control("table", "");
    const note = control("p", "");
    function update() {
      table.replaceChildren();
      const left = people.get(a.value),
        right = people.get(b.value);
      if (left === right) {
        note.textContent = "Choose two different players.";
        return;
      }
      for (const [key, label] of [
        ...metrics,
        ["winRate", "Win rate"],
        ["goalsPerGame", "Goals per appearance"],
        ["assistsPerGame", "Assists per appearance"],
      ]) {
        const row = table.insertRow();
        for (const val of [left[key], label, right[key]])
          row.insertCell().textContent = val;
      }
      const shared = left.active.filter((g) => right.log.has(g));
      note.textContent =
        "Played together " +
        [...left.played].filter((g) => right.played.has(g)).length +
        " times. Both contributed in " +
        shared.length +
        " matches.";
    }
    update();
  }
  function awards() {
    view("The awards");
    for (const [field, label] of metrics) {
      const top = Math.max(...[...people.values()].map((p) => p[field]));
      if (!top) continue;
      control("h3", label + " · " + top);
      for (const p of people.values())
        if (p[field] === top)
          action(p.name + " →", () => {
            pick.value = p.name;
            slides = personal(p);
            watch();
          });
    }
  }
  const questions = [
    ...(coverage.size
      ? [["Players featured", "How many players were in our recorded lineups?"]]
      : []),
    ["Matches", "How many matches did we play?"],
    ["Goals", "How many goals did we score?"],
    ["Clean sheets", "How often did we keep a clean sheet?"],
    ["Unbeaten", "How long was our best unbeaten run?"],
    ["Distinct scorers", "How many different players scored?"],
  ];
  function quiz(i = 0, points = 0) {
    if (i === questions.length) {
      view(points + " / " + i);
      control(
        "p",
        points === i
          ? "Perfect score. You know the Bench."
          : "Fancy another go?",
      );
      action("Try again", () => quiz());
      action("Explore more", hub);
      return;
    }
    const [key, title] = questions[i];
    const answer = club.find((s) => s[2] === key);
    const n = answer[1],
      step = Math.max(1, Math.round(n / 8));
    view(title);
    control(
      "p",
      "Question " +
        (i + 1) +
        " of " +
        questions.length +
        " · " +
        points +
        " correct",
    );
    const start =
      n -
      step * Math.floor(Math.random() * Math.min(3, 1 + Math.floor(n / step)));
    const choices = [start, start + step, start + 2 * step];

    for (const v of choices)
      action(v, () => {
        for (const b of panel.querySelectorAll("button")) b.disabled = true;
        const result = control(
          "p",
          (v === n ? "Spot on! " : "The answer was " + n + ". ") + answer[3],
        );
        result.setAttribute("role", "status");
        action(
          i === questions.length - 1 ? "See my score" : "Next question →",
          () => quiz(i + 1, points + Number(v === n)),
        ).focus();
      });
  }
  menu.onclick = () => {
    if (!recording) {
      if (panel.hidden || !inHub) hub();
      else watch(index);
    }
  };
  show(0);
  hub();
  Promise.all([
    document.fonts.load('500 48px "Integral CF"'),
    document.fonts.load('800 48px "Integral Digits"', "2026"),
    document.fonts.load('italic 400 48px "TeX Gyre Termes"'),
    image(slides[0][4]).decode(),
  ])
    .catch(() => {})
    .finally(() => tick(performance.now()));
}
