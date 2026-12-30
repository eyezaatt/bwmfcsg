// REPLACE Reader.gs with this file for the second, Only myself deployment.
const BOOK = "YOUR_PRIVATE_SHEET_ID";
function owner_() {
  const email = Session.getActiveUser().getEmail();
  if (!email || email !== Session.getEffectiveUser().getEmail())
    throw Error("Owner access required");
}
function doGet() {
  owner_();
  return HtmlService.createHtmlOutputFromFile("Panel")
    .addMetaTag("viewport", "width=device-width, initial-scale=1")
    .setTitle("BWM Matchday");
}
function check_(ok, msg) {
  if (!ok) throw Error(msg || "Invalid action for this phase");
}
function label_(v, required = false) {
  const s = String(v || "").trim();
  check_(
    (!required || s) &&
      s.length <= 70 &&
      !/^[=+@-]|[,;\r\n]|\s[x×]\d+$/i.test(s),
    "Check the name or venue. Use one display name per field.",
  );
  return s;
}
function duration_(v) {
  check_(
    Number.isInteger(+v) && +v >= 1 && +v <= 120,
    "Each half must be 1–120 minutes",
  );
  return +v;
}
function elapsed_(m, now) {
  return m.base + Math.max(0, Math.floor((now - m.start) / 1000));
}
function change_(m, a, now) {
  const op = a.op;
  if (op === "setup") {
    check_(!m, "Close the current match first");
    check_(
      /^\d{4}\/\d{2}$/.test(a.season) &&
        ["11-A-Side", "5-A-Side"].includes(a.format),
      "Check season and format",
    );
    const kick = Date.parse(a.kick + ":00+08:00");
    check_(
      Number.isFinite(kick) && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a.kick),
      "Enter scheduled kickoff in Singapore time",
    );
    return {
      season: a.season,
      date: a.kick.slice(0, 10),
      kick,
      venue: label_(a.venue),
      opponent: label_(a.opponent, true),
      format: a.format,
      first: duration_(a.first),
      second: duration_(a.second),
      phase: "Upcoming",
      events: [],
      home: 0,
      away: 0,
    };
  }
  check_(m);
  if (op === "close") {
    check_(m.published || m.phase === "Upcoming");
    return null;
  }
  check_(!m.published, "Result already published");
  if (op === "advance") {
    const next = {
      Upcoming: "First half",
      "First half": "HT",
      HT: "Second half",
      "Second half": "FT",
    }[m.phase];
    check_(next);
    m.phase = next;
    m.start = now;
    m.base = next === "Second half" ? m.first * 60 : 0;
  } else if (op === "duration") {
    check_(m.phase !== "FT");
    m.second = duration_(a.second);
  } else if (op === "publish") {
    check_(m.phase === "FT");
    publish_(m);
    m.published = true;
  } else {
    check_(["First half", "Second half"].includes(m.phase));
    const second = m.phase === "Second half",
      limit = (m.first + (second ? m.second : 0)) * 60;
    if (op === "adjust") {
      check_(
        /^\d{1,3}:[0-5]\d$/.test(a.clock),
        "Use match minutes and seconds, e.g. 42:15",
      );
      const [min, sec] = a.clock.split(":").map(Number);
      check_(!second || min >= m.first, "Enter total match time");
      m.start = now;
      m.base = min * 60 + sec;
    } else {
      check_(
        ["Goal", "Yellow card", "Red card", "Substitution"].includes(op) &&
          ["home", "away"].includes(a.team),
      );
      const seconds = elapsed_(m, now);
      const minute =
        seconds >= limit
          ? limit / 60 + "+" + (1 + Math.floor((seconds - limit) / 60))
          : 1 + Math.floor(seconds / 60);
      const player = label_(a.player, op === "Substitution"),
        other = label_(a.other, op === "Substitution");
      if (op === "Goal") m[a.team]++;
      m.events.push({
        kind: op,
        team: a.team,
        player,
        other: ["Goal", "Substitution"].includes(op) ? other : "",
        minute: String(minute),
      });
    }
  }
  return m;
}
function command(a) {
  owner_();
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const store = PropertiesService.getScriptProperties();
    const rev = Number(store.getProperty("revision") || 0);
    let m = JSON.parse(store.getProperty("publicMatch") || "null");
    const now = Date.now();
    if (a.op === "read") return { rev, m, now };
    check_(
      a.rev === rev,
      "Another update was saved. Reload before continuing.",
    );
    const before = JSON.stringify(m);
    if (a.op === "undo") {
      check_(
        m && !m.published && store.getProperty("previous"),
        "Nothing to undo",
      );
      m = JSON.parse(store.getProperty("previous"));
    } else m = change_(m, a, now);
    const value = JSON.stringify(m);
    check_(
      Utilities.newBlob(value).getBytes().length < 8900,
      "Match log full. Undo the last entry or shorten names.",
    );
    const privateData = {};
    if (a.op === "setup" || a.op === "close") {
      const picked = a.op === "setup" ? [...new Set(a.picked || [])] : [];
      if (picked.length) {
        const names = squadNames_();
        check_(
          picked.every((name) => names.includes(name)),
          "Roster changed. Reload the page.",
        );
      }
      privateData.matchdayNames = JSON.stringify(picked);
    }
    store.setProperties({
      ...privateData,
      revision: String(rev + 1),
      publicMatch: value,
      previous: ["undo", "setup", "publish", "close"].includes(a.op)
        ? ""
        : before,
    });
    return { rev: rev + 1, m, now };
  } finally {
    lock.releaseLock();
  }
}
function publish_(m) {
  const book = SpreadsheetApp.openById(BOOK),
    sheet = book.getSheetByName("Overall Matches");
  const rows = sheet.getRange(4, 2, sheet.getLastRow() - 3, 10).getValues();
  check_(
    rows[0]
      .slice(2)
      .map((x) => String(x).split("\n")[0])
      .join("|") ===
      "Date|Venue|Type|Opponent|Score|Result|Goalscorers|Assisters",
    "Sheet columns changed",
  );
  let season = "",
    last = 0,
    targets = [];
  rows.forEach((r, i) => {
    const header = String(r[0]).match(/Season\s+(\d{4}\/\d{2})/);
    if (header) season = header[1];
    if (header || r.slice(2).some((v) => v !== "")) last = i + 4;
    const date =
      r[2] instanceof Date
        ? Utilities.formatDate(
            r[2],
            book.getSpreadsheetTimeZone(),
            "yyyy-MM-dd",
          )
        : r[2];
    if (
      date === m.date &&
      r[4] === m.format &&
      String(r[5]).trim().toLowerCase() === m.opponent.toLowerCase()
    ) {
      check_(season === m.season, "Check fixture season");
      targets.push(i + 4);
    }
  });
  check_(targets.length <= 1, "Multiple matching fixtures");
  check_(
    targets.length || season === m.season,
    "Add the season heading to Overall Matches first",
  );
  const row = targets[0] || last + 1;
  const goals = m.events.filter((e) => e.kind === "Goal" && e.team === "home");
  const result = [
    m.home + "-" + m.away,
    m.home === m.away ? "Draw" : m.home > m.away ? "Win" : "Loss",
    ...["player", "other"].map((k) =>
      goals
        .map((e) => e[k])
        .filter(Boolean)
        .join(", "),
    ),
  ];
  const range = sheet.getRange(
    row,
    targets.length ? 8 : 4,
    1,
    targets.length ? 4 : 8,
  );
  if (
    targets.length &&
    JSON.stringify(range.getDisplayValues()[0]) === JSON.stringify(result)
  )
    return;
  check_(
    range.isBlank(),
    "Result or formulas already present. No changes made.",
  );
  if (targets.length) range.setNumberFormat("@").setValues([result]);
  else {
    const serial = Date.parse(m.date + "T00:00Z") / 86400000 + 25569;
    range.setNumberFormats([["yyyy-mm-dd", "@", "@", "@", "@", "@", "@", "@"]]);
    range.setValues([[serial, m.venue, m.format, m.opponent, ...result]]);
  }
  SpreadsheetApp.flush();
}

// The matchday shortlist stays in owner-only properties, outside publicMatch.
function squadNames_() {
  const sheet = SpreadsheetApp.openById(BOOK).getSheetByName("Squad Feed");
  check_(
    sheet && sheet.getRange("A1").getValue() === "player",
    "Check Squad Feed",
  );
  const names = sheet
    .getRange(2, 1, Math.max(1, sheet.getLastRow() - 1), 1)
    .getDisplayValues()
    .flat()
    .map((s) => s.trim())
    .filter(Boolean);
  check_(
    names.length && !names.some((s) => s.startsWith("#")),
    "Squad Feed unavailable",
  );
  return names;
}
function readSquad() {
  owner_();
  const store = PropertiesService.getScriptProperties();
  return {
    names: squadNames_(),
    picked: JSON.parse(store.getProperty("matchdayNames") || "[]"),
  };
}
