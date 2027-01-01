const benchTopics = ["All", "Club News", "Matchday", "Highlights", "Inside BWM"];
let benchTopic = "All", benchLimit = 6;

function benchCategory(title, video) {
  if (/\b(welcome|signings?|joins?|announc\w+|kit launch|milestone)\b/i.test(title)) return "Club News";
  if (/\b(highlights?|goals?|saves?)\b/i.test(title)) return "Highlights";
  if (/\b(full[ -]?time|ft|match[ -]?day|match report|result|kick[ -]?off|fixture)\b/i.test(title)) return "Matchday";
  if (/\b(training|behind the scenes|inside bwm)\b/i.test(title)) return "Inside BWM";
  return video ? "Highlights" : "Inside BWM";
}

function benchImage(row) {
  try {
    const url = new URL(row.thumbnail);
    if (url.protocol === "https:" && /\.(cdninstagram\.com|fbcdn\.net)$/.test(url.hostname))
      return url.href;
  } catch {}
  return "";
}

// Old six-column feeds have no publish dates. Use media creation time
// for ordering only, never present it as a verified publication date.
function mediaTime(post, row) {
  if (Date.parse(row.published_at)) return Date.parse(row.published_at);
  if (post?.platform === "Instagram") {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const code = post.src.split("/")[4];
    if (code.length === 11) {
      let id = 0;
      for (const c of code) id = id * 64 + alphabet.indexOf(c);
      return Math.floor(id / 8388608) + 1314220021721;
    }
  }
  if (post?.platform === "TikTok") return Math.floor(Number(post.src.split("/").pop()) / 4294967296)*1000;
  return Date.parse(row.match_date) || 0;
}

function benchItems() {
  const items = clubNews.map(n => ({
    title:n.title, href:"#news/"+n.slug, image:n.cover, topic:"Club News",
    source:"BWM", label:n.category, time:Date.parse(n.published) || 0, day:n.published
  }));
  const seen = new Set();
  for (const row of [...data.media].reverse()) {
    const post = socialPost(row.url), video = videoId(row.url);
    const key = post?.platform === "Instagram" ? "ig:"+post.src.split("/")[4] : post?.src || video || row.url;
    if (seen.has(key)) continue;
    seen.add(key);
    const time = mediaTime(post,row);
    const day = Date.parse(row.published_at) ? new Date(time+28800000).toISOString().slice(0,10) : "";
    const source = post?.platform || (video ? "YouTube" : "Media");
    items.push({ title:row.title, href:instagramRoute(post) || row.url, original:row.url, article:row.article, external:!instagramRoute(post), source, time, day,
      label:post?.label || source, topic:benchCategory(row.title,video),
      image:video ? "https://i.ytimg.com/vi/"+video+"/hqdefault.jpg" : benchImage(row) });
  }
  for (const m of data.matches.filter(played)) {
    const title = `Benchwarmers FC ${m.for}–${m.against} ${m.opponent}`;
    const key = [m.date,m.format,title].join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ title, href:matchURL(m), format:m.format, topic:"Matchday",
      source:"Full time", day:m.date, time:Date.parse(m.date), art:m.for+"–"+m.against,
      label:"Latest result · "+date(m.date), caption:"Full time" });
  }
  return items.sort((a,b)=>b.time-a.time);
}

function benchLinks(item) {
  if (item.external) return 'data-film="" target="_blank" rel="noopener"';
  return item.format ? `data-match-format="${esc(item.format)}"` : "";
}

function benchCards() {
  const all = benchItems();
  // Collapse identical headlines shared across platforms, preferring the official story.
  const headlines = new Set(all.filter(i=>i.source==="BWM").map(i=>i.title.toLowerCase()));
  let results = 0;
  const items = all.filter(i=>{
    if (benchTopic==="All" && i.source==="Full time" && ++results>3) return false;
    if (!i.original || i.title === i.label) return true;
    const key = i.title.toLowerCase();
    if (headlines.has(key)) return false;
    headlines.add(key);
    return true;
  }).filter(i=>benchTopic==="All" || i.topic===benchTopic);
  if (!items.length) return empty("No updates in this category yet.");
  return `<div class="bench-grid">${items.slice(0,benchLimit).map((i,index)=>`
    <a href="${esc(i.href)}" ${benchLinks(i)}>
      <div class="bench-cover">
        <img loading="lazy" referrerpolicy="no-referrer" src="${esc(i.image || (i.art ? 'pitch.webp' : photos[index%photos.length].src))}" data-fallback="pitch.webp" alt="">
        ${i.art ? `<b>${esc(i.art)}</b>` : ""}
        <span>${esc(i.external ? i.label : i.source)}</span>
        ${!i.image && !i.art ? '<small>Archive · © Izzat Razali</small>' : ""}
      </div>
      <div class="bench-meta">${i.topic}${i.day ? ' · '+date(i.day) : ''}</div>
      <strong>${esc(i.title)}</strong>
    </a>`).join("")}</div>
    ${items.length>benchLimit ? '<button data-more-bench>Show more ↓</button>' : ""}`;
}

function benchHub() {
  return `<section class="bench-hub"><h2>Latest from The Bench</h2>
    ${buttons(benchTopics,benchTopic,"topic")}
    <div class="bench-items">${benchCards()}</div></section>`;
}

document.addEventListener("click",event=>{
  const button = event.target.closest('[data-control="topic"],[data-more-bench]');
  if (!button) return;
  const hub = button.closest(".bench-hub");
  const more = button.hasAttribute("data-more-bench");
  const oldLimit = benchLimit;
  if (more) benchLimit += 6;
  else {
    benchTopic = button.textContent;
    benchLimit = 6;
    hub.querySelectorAll(".tabs button").forEach(b=>b.setAttribute("aria-pressed",b===button));
  }
  hub.querySelector(".bench-items").innerHTML = benchCards();
  if (more) {
    const next = hub.querySelectorAll(".bench-grid a")[oldLimit];
    next?.focus({preventScroll:true});
    next?.scrollIntoView({block:"nearest",inline:"start"});
  }
});
