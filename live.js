// The public version only returns the current football snapshot.
let snapshot,
  liveOffset = 0,
  stale = false,
  polling = false;
function liveTime(m, now) {
  const stamp = (s) =>
    [Math.floor(s / 60), s % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
  if (m.phase === "Upcoming")
    return now < m.kick
      ? "Kick-off in " + stamp(Math.ceil((m.kick - now) / 1000))
      : "Awaiting kick-off";
  if (["HT", "FT"].includes(m.phase)) return m.phase;
  const sec = m.base + Math.max(0, Math.floor((now - m.start) / 1000));
  const limit = (m.first + (m.phase === "Second half" ? m.second : 0)) * 60;
  return sec < limit ? stamp(sec) : stamp(limit) + " + " + stamp(sec - limit);
}
function tickLive() {
  const el = page.querySelector("[data-clock]");
  if (el && snapshot)
    el.textContent = stale
      ? "Updates delayed"
      : liveTime(snapshot, Date.now() + liveOffset);
}
function displayLive(goal = false) {
  const box = page.querySelector("#matchday");
  if (!box) return;
  const m = snapshot,
    full = location.hash === "#live";
  if (!m) {
    box.innerHTML = full
      ? empty(
          stale
            ? "Match feed unavailable. Retrying…"
            : "No match is live right now.",
        )
      : "";
    return;
  }
  const active = ["First half", "Second half"].includes(m.phase);
  const events = m.events.slice().reverse();
  const metrics = ["Goal", "Yellow card", "Red card", "Substitution"]
    .map((kind) => {
      const count = (team) =>
        events.filter((e) => e.kind === kind && e.team === team).length;
      return `<div>${count("home")} · ${kind}s · ${count("away")}</div>`;
    })
    .join("");
  box.innerHTML = `<section class="broadcast"><div class="${active && !stale ? "onair" : ""}">${active && !stale ? "LIVE · " : ""}${esc(m.phase)}　<b data-clock></b></div>
 <h2>Benchwarmers FC <strong>${m.phase === "Upcoming" ? "vs" : Number(m.home) + " – " + Number(m.away)}</strong> ${esc(m.opponent)}</h2>
 ${date(m.date)} · ${esc(m.venue)} · ${esc(m.format)}
 ${goal ? '<div class="goalflash" role="status">GOAL!</div>' : ""}
 ${full ? "" : '<a href="#live">Live match centre →</a>'}</section>
 ${full ? `<section class="live-events"><h2>Match stats</h2>${metrics}<h2>Timeline</h2>${events.map((e) => `<p><b>${esc(e.minute)}′ · ${esc(e.kind)}</b> · ${e.team === "home" ? "BWM" : esc(m.opponent)} ${esc(e.player)} ${e.other ? (e.kind === "Goal" ? " · Assist " : " → ") + esc(e.other) : ""}</p>`).join("") || "No events yet"}</section>` : ""}`;
  tickLive();
  if (goal) {
    const flash = box.querySelector(".goalflash");
    setTimeout(() => flash.remove(), 5500);
  }
  if (goal)
    move(box.querySelector(".goalflash"), {
      opacity: 0,
      transform: "scale(.8)",
    });
}
async function pollLive() {
  if (
    !liveURL ||
    document.hidden ||
    polling ||
    !page.querySelector("#matchday")
  )
    return;
  polling = true;
  try {
    const res = await fetch(liveURL, {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw Error();
    const { match, now } = await res.json();
    if (
      !Number.isFinite(now) ||
      (match !== null && !Array.isArray(match.events))
    )
      throw Error();
    const goal =
      snapshot &&
      match &&
      snapshot.date === match.date &&
      snapshot.opponent === match.opponent &&
      (match.home > snapshot.home || match.away > snapshot.away);
    const changed = stale || JSON.stringify(snapshot) !== JSON.stringify(match);
    liveOffset = now - Date.now();
    snapshot = match;
    stale = false;
    if (changed) displayLive(goal);
  } catch {
    stale = true;
    displayLive();
  } finally {
    polling = false;
  }
}
if (liveURL) {
  setInterval(tickLive, 1000);
  setInterval(pollLive, 15000);
  document.addEventListener("visibilitychange", pollLive);
  document.addEventListener("DOMContentLoaded", pollLive);
  window.addEventListener("hashchange", pollLive);
}
