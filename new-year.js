function newYear(){
 const sparks=Array.from({length:115},(_,i)=>`<i style="left:${i*37.71%100}%;top:${i*i*3.12%100}%;animation-delay:-${i%7}s;width:${1+i%3}px"></i>`).join("")
 return `<section class="ny" aria-label="Happy New Year 2027"><div class="mates"></div><div class="light"></div>
 <svg class="orbit" viewBox="0 0 1440 660" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="metal"><stop stop-color="#efb45c"/><stop offset=".48" stop-color="#ffffd6"/><stop offset="1" stop-color="#efb45c" stop-opacity=".2"/></linearGradient></defs>
 ${Array.from({length:7},(_,i)=>`<path d="M-40 ${630-i*12} Q850 ${800+i*6} 1490 ${70+i*32}" fill="none" stroke="url(#metal)" opacity="${i===2?.95:.26}"/>`).join("")}
 </svg>${sparks}<div class="nytext"><div class="kicker">BENCHWARMERS FC  &nbsp; / &nbsp; SINGAPORE</div><div class="greeting">Happy New Year</div><div class="year">2027</div>
 <a href="#news/happy-new-year-2027">A message from the club <span>↗︎</span></a></div>
 <div aria-hidden="true" class="glint">✦</div></section>
 ${wrappedGames().length ? `<button class="replay" type="button"><em>✦</em> <strong>2026 Wrapped</strong><small>Relive our year on the pitch</small><b>Play now &nbsp; ▶︎</b></button>` : ""}`
}

document.addEventListener("click", event => {
  if (event.target.closest("button.replay")) openWrapped();
});

// Recheck after sleep, page restoration and both Singapore midnight boundaries.
let themeTimer;
function syncNewYear() {
  clearTimeout(themeTimer);
  const now = Date.now();
  const active = now >= nyStart && now < nyEnd;
  if (active !== nyActive) {
    nyActive = active;
    document.getElementById("ny-style").media = active ? "all" : "not all";
    if (!location.hash || location.hash === "#home") render();
  }
  const next = now < nyStart ? nyStart : nyEnd;
  if (next > now) themeTimer = setTimeout(syncNewYear, Math.min(next - now, 2147483647));
}
window.addEventListener("pageshow", syncNewYear);
document.addEventListener("visibilitychange", syncNewYear);
