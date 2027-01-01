// Website Feed is a curated public CSV, never a link to the source workbook.
function readDatabase(csv) {
  const matches = [],
    players = [];
  for (const r of parse("database", csv)) {
    const { season, date, venue, format, opponent, score, result } = r;
    if (!["11-A-Side", "5-A-Side"].includes(format))
      throw Error("Unknown match format");
    // Keep confirmed identities consistent even when Sheets serves an older CSV.
    if (date==="2026-07-07" && opponent==="Pasir Ris Utd") {
      for (const key of ["scorers","assists"])
        r[key]=r[key].replace(/\bDylan\b(?! Christopher Liang)/g,"Dylan Christopher Liang");
    }
    if (date==="2026-12-13" && opponent==="Cobra Kai FC")
      r.scorers=r.scorers.replace(/\bHafiz\b/g,"Hariz");
    if ((date==="2024-10-13" && opponent==="Wariseen Warriors FC") ||
        (date==="2026-01-04" && opponent==="Imperium FC"))
      r.scorers=r.scorers.replace(/(^|[,;\n])(\s*)Javier(?=\s*(?:[x×]\d+\b|[,;\n]|$))/g,"$1$2Javier Chew");
    if (date==="2023-09-24" && opponent==="N/A")
      r.assists=r.assists.replace(/(^|[,;\n])(\s*)Yu Kit(?=\s*[,;\n]|\s*$)/g,"$1$2Yukit");
    if (date==="2026-01-04" && opponent==="Imperium FC")
      r.assists=r.assists.replace(/(^|[,;\n])(\s*)Jayden(?=\s*[,;\n]|\s*$)/g,"$1$2Jayden Ho");
    if (date==="2026-09-19" && opponent==="Osveta Utd")
      r.scorers=r.scorers.replace(/(^|[,;\n])(\s*)Ray(?=\s*[,;\n]|\s*$)/g,"$1$2Rayhan");
    const parts = score.match(
      /^(\d+)\s*[-–]\s*(\d+)(?:\s*\((\d+)-(\d+)\s*P\))?$/i,
    );
    if (score && !parts) throw Error("Invalid score");
    const [, gf = "", ga = "", pf, pa] = parts || [];
    const outcome = score
      ? +(pf ?? gf) > +(pa ?? ga)
        ? "Win"
        : +(pf ?? gf) < +(pa ?? ga)
          ? "Loss"
          : "Draw"
      : "";
    if (score && result && result !== outcome)
      throw Error("Score and result disagree");
    matches.push({
      scorers: r.scorers,
      assists: r.assists,
      date,
      season,
      venue,
      time: r.time || "",
      format,
      opponent,
      for: gf,
      against: ga,
      outcome,
      penalties: pf ? pf + "–" + pa + " pens" : "",
    });
    if (!score) continue;
    for (const [field, list] of [
      ["goals", r.scorers],
      ["assists", r.assists],
    ]) {
      // Accept a missing comma after an explicit multiplier.
      for (const token of list
        .replace(/(\s[x×]\d+)\s+(?=[A-Za-z])/gi, "$1,")
        .split(/[,;\n]/)) {
        const entry = token.trim().replace(/\s+/g, " ");
        if (!entry || /\bO\.?G\.?($|\))|own goal|^(N\/A|NIL|-)$/i.test(entry))
          continue;
        const [, player, count] = entry.match(/^(.+?)(?:\s+[x×](\d+))?$/i);
        players.push({
          matchIndex: matches.length - 1,
          season,
          date,
          format,
          player,
          goals: 0,
          assists: 0,
          [field]: Number(count || 1),
        });
      }
    }
  }
  return { matches, players };
}
