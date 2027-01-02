// Only add approved portraits. Keys must match public display names.
// Flickr source, face centre (%) and frame width relative to the photo (%).
const matchPhotos = {
  Aart: "players/aart",
  Adib: "players/adib",
  Afsal: "players/afsal",
  Aiman: "players/aiman",
  Ammar: "players/ammar",
  Aniq: "players/aniq",
  Aqil: "players/aqil",
  Artem: "players/artem",
  Azhar: "players/azhar",
  Azimi: "players/azimi",
  Cayden: "players/cayden",
  Cleophas: "players/cleophas",
  Ernest: "players/ernest",
  Erwin: "players/erwin",
  Fian: "players/fian",
  Ilham: "players/ilham",
  Imran: "players/imran",
  Iryan: "players/iryan",
  Izz: "players/izz",
  Jonathan: "players/jonathan",
  Justuz: "players/justuz",
  Martin: "players/martin",
  Matthew: "players/matthew",
  Natesh: "players/natesh",
  Nazrul: "players/nazrul",
  Noah: "players/noah",
  Radhi: "players/radhi",
  Rayhan: "players/rayhan",
  Yasir: "players/yasir",
  "Jayden Ho": "players/jayden-ho",
};
const portraits = {
  Aart: ["players/aart/portrait.jpg", 49, 20, 30],
  Adib: ["players/adib/54061929862.jpg", 55, 42, 41.32],
  Afsal: ["players/afsal/portrait.jpg", 42, 31, 40],
  Aiman: ["players/aiman/portrait.jpg", 53, 32, 40],
  Ammar: ["players/ammar/portrait.jpg", 38, 24, 28],
  Radhi: ["players/radhi/portrait.jpg", 51, 30, 31],
  Ilham: ["players/ilham/portrait.jpg", 46, 30, 26],
  Imran: ["players/imran/portrait.jpg", 50, 26, 30],
  Iryan: ["players/iryan/portrait.jpg", 49, 26, 37],
  Izz: ["players/izz/portrait.jpg", 47, 19, 27],
  Fian: ["players/fian/portrait.jpg", 44, 30, 68],
  Rayhan: ["players/rayhan/portrait.jpg", 51, 22, 20],
  Jonathan: ["players/jonathan/portrait.jpg", 52, 36, 95],
  Justuz: ["players/justuz/portrait.jpg", 44, 30, 45],
  Martin: ["players/martin/portrait.jpg", 55, 27, 40],
  Aniq: ["players/aniq/portrait.jpg", 46, 25, 20],
  Aqil: ["players/aqil/portrait.jpg", 51, 32, 39],
  Artem: ["players/artem/portrait.jpg", 48, 20, 23],
  Asim: ["players/asim/portrait.jpg", 54, 25, 29],
  Azhar: ["players/azhar/portrait.jpg", 38, 36, 49],
  Azimi: ["players/azimi/portrait.jpg", 62, 38, 30],
  Cayden: ["players/cayden/portrait.jpg", 53, 31, 31],
  Cleophas: ["players/cleophas/portrait.jpg", 33, 23, 24],
  Declan: ["players/declan/portrait.jpg", 56, 21, 24],
  Jasper: ["players/jasper/portrait.jpg", 53, 19, 22],
  Rusyaidi: ["players/rusyaidi/portrait.jpg", 57, 31, 42],
  Umar: ["players/umar/portrait.jpg", 51, 43, 22],
  Yasir: ["players/yasir/portrait.jpg", 55, 25, 25],
  "Jayden Ho": ["players/jayden-ho/portrait.jpg", 50, 32, 48],
  Ernest: ["players/ernest/portrait.jpg", 47, 38, 43],
  Erwin: ["players/erwin/portrait.jpg", 50, 28, 22],
  Matthew: ["players/matthew/portrait.jpg", 61, 27, 34],
  Natesh: ["players/natesh/portrait.jpg", 49, 39, 23],
  Nazrul: ["players/nazrul/portrait.jpg", 36, 33, 50],
  Noah: ["players/noah/portrait.jpg", 51, 28, 69],
};
const albums = [
  ["BWM vs Blue Jay Team 89", "27 Dec 2026", "72177720337758104"],
  ["BWM vs Cobra Kai FC", "13 Dec 2026", "72177720337522004"],
  ["BWM vs Turtles FC", "1 Aug 2026", "72177720334941656"],
  ["BWM vs Dominatrix", "25 Jul 2026", "72177720334858573"],
  ["BWM vs Osveta United", "14 Jun 2026", "72177720334202826"],
];
const flickr = "https://www.flickr.com/photos/194965600@N06/";
const photos = [
  {
    id: "55704786187",
    src: "https://live.staticflickr.com/65535/55704786187_d0a63ae821_b.jpg",
    alt: "Two Benchwarmers players in purple walking together",
  },
  {
    id: "55704786262",
    src: "https://live.staticflickr.com/65535/55704786262_c4b58e0ab2_b.jpg",
    alt: "BWM player wearing sunglasses before the Cobra Kai match",
  },
  {
    id: "55730630710",
    src: "https://live.staticflickr.com/65535/55730630710_c22427cb48_b.jpg",
    alt: "A player in purple on the pitch against Blue Jay Team 89",
  },
  {
    id: "55729245272",
    src: "https://live.staticflickr.com/65535/55729245272_46752fb91c_b.jpg",
    alt: "Benchwarmers player smiling on the pitch",
  },
  {
    id: "55705965474",
    src: "https://live.staticflickr.com/65535/55705965474_c90a33b944_b.jpg",
    alt: "Player tying his boots before the match",
  },
  {
    id: "55730216676",
    src: "https://live.staticflickr.com/65535/55730216676_ac4ca3bcb8_b.jpg",
    alt: "Benchwarmers player standing near the centre circle",
  },
];
function photo(index, fallback, cls = "") {
  const item = photos[index];
  return item
    ? `<a class="photo ${cls}" href="${flickr}${item.id}/"><img data-fallback="${fallback || "pitch.webp"}" src="${item.src}" alt="${esc(item.alt)}"><small>© Izzat Razali · Flickr ↗</small></a>`
    : `<div class="photo ${cls}"><img src="${fallback}" alt=""></div>`;
}
function portrait(name) {
  const custom = data.squad.find((r) => r.player === name)?.photo;
  const entry = Object.hasOwn(portraits, name) && portraits[name];
  if (!custom && entry) {
    const [url, x, y, width] = entry;
    return `<span class="portrait frame" style="--zoom:${10000 / width}%;--x:-${x}%;--y:-${y}%"><img data-fallback="crest.svg" loading="lazy" src="${url}" alt=""></span>`;
  }
  const src = custom;
  if (!src || !/^(https:\/\/|players\/)/.test(src)) return "";
  return `<img class="portrait" data-fallback="crest.svg" loading="lazy" src="${esc(src)}" alt="${esc(name)}">`;
}
let squadQuery = "", squadOrder = "photos";
function playerCards() {
 const query=squadQuery.toLowerCase().trim().replace(/^#/,"");
 const players=data.squad.filter(r=>r.player.toLowerCase().includes(query)||r.number===query);
 const hasNumber=r=>/^\d{1,3}$/.test(r.number);
 const num=r=>hasNumber(r)?Number(r.number):Infinity;
 const image=r=>Boolean(r.photo||Object.hasOwn(portraits,r.player));
 players.sort((a,b)=>(squadOrder==="number"?num(a)-num(b):squadOrder==="photos"?Number(image(b))-Number(image(a)):0)||a.player.localeCompare(b.player));
 const today=dayIndex();
 const roles=["Goalkeeper","Defender","Midfielder","Forward"];
 const groups=roles.map(()=>[]);
 const pending=data.squad.filter(r=>!roles.includes(r.position))
   .sort((a,b)=>Number(image(b))-Number(image(a))||a.player.localeCompare(b.player));
 const provisional=new Map(pending.map((r,i)=>[r,i%4]));
 for(const r of players) groups[provisional.get(r)??roles.indexOf(r.position)].push(r);
 function card(r){
 const days=today-Date.parse(r.joined)/86400000;
 const bio=Number.isInteger(days)&&days>=0?`<small>Joined ${date(r.joined)}</small><small>${days.toLocaleString("en-SG")} ${days===1?"day":"days"} at BWM</small>`:"";
 const name=esc(r.player),number=hasNumber(r)?esc(r.number):"";
 const photos=Object.hasOwn(matchPhotos,r.player)&&matchPhotos[r.player];
 const link=`<a href="#squad/${encodeURIComponent(r.player)}" class="player-tile" data-entry="${name}">
 ${portrait(r.player)||`<div class="squad-kit" aria-hidden="true"><div>${number||'<img src="crest.svg" alt="">'}</div></div>`}
 ${photos?`<img class="pose-alt" src="${photos}/alternate.jpg" alt="" loading="lazy">`:""}
 <img class="tile-crest" src="crest.svg" alt="">
 ${number?`<b class="shirt-id" aria-label="Squad number ${number}">${number}</b>`:""}
 <div class="player-bio"><strong style="font-size:${Math.min(10,109/r.player.length)}cqw">${name}${pending.length!==data.squad.length&&provisional.has(r)?"*":""}</strong>${bio}</div></a>`;
 return photos?`<div class="poses">${link}<button type="button" aria-pressed="false" aria-label="Switch pose for ${name}">Switch pose</button></div>`:link;
 }
 const sections=groups.map((list,i)=>list.length?`<section class="unit"><h2>${roles[i]}s <small>${list.length}</small></h2>
 <div class="team-grid">${list.map(card).join("")}</div></section>`:"").join("");
 if(sections) return (pending.length?`<p class="position-note">${pending.length===data.squad.length?"Preview · All positions are provisional.":"* Provisional position"}</p>`:"")+sections;
 return empty(data.squad.length?"No matching players.":"Squad list unavailable.");
}
function squadView(){
 return `<section class="team-tools"><h2>11-A-Side <small>${data.squad.length} players</small></h2>
 <input type="search" id="squad-query" placeholder="Search name or number" aria-label="Search squad by name or number" value="${esc(squadQuery)}">
 <select id="squad-sort" aria-label="Sort squad">${[["photos","Photos first"],["name","Name A–Z"],["number","Shirt number"]].map(([v,l])=>`<option value="${v}" ${squadOrder===v?"selected":""}>${l}</option>`).join("")}</select></section>
 ${comparisonBox()}
 <div class="units">${playerCards()}</div>
 <h2>Matchday photos</h2><div class="gallery">${photos.map((_,i)=>photo(i)).join("")}</div>`;
}
document.addEventListener("input",e=>{
 if(e.target.id!=="squad-query")return;
 squadQuery=e.target.value;
 document.querySelector(".units").innerHTML=playerCards();
});
function albumView() {
  return (
    "<h2>Match galleries</h2><p>Flickr photography by Izzat Razali</p>" +
    albums
      .map(
        ([name, day, id]) =>
          `<a class="album row" href="${flickr}albums/${id}/"><strong>${esc(name)}</strong><small>${day} ↗</small></a>`,
      )
      .join("")
  );
}
function navigation(key) {
  const link = (k, label = routes[k]) =>
    `<a href="#${k}" ${k === key ? 'aria-current="page"' : ""}>${label}</a>`;
  return (
    link("home") + link("news") +
    `<details><summary>Fixtures ${icon("chevron-down")}</summary><div>${link("fixtures", "All matches")}${liveURL ? link("live") : ""}${link("upcoming")}${link("results")}</div></details>` +
    link("squad") +
    `<details><summary>Statistics ${icon("chevron-down")}</summary><div>${link("players")}${link("seasons")}${link("records")}</div></details>` +
    `<details><summary>Media ${icon("chevron-down")}</summary><div>${link("media")}<a href="${flickr}albums/">Flickr albums ↗</a></div></details>` +
    link("about") + link("shop")
  );
}
function searchSite() {
  const q = document.querySelector("#query").value.trim().toLowerCase();
  const matches = Object.entries(routes)
    .filter(([, v]) => v.toLowerCase().includes(q))
    .map(([k, v]) => [k, v]);
  if (q) {
    const names = new Map(data.players.map((r) => [r.player, r.format]));
    for (const [name, f] of names)
      if (name.toLowerCase().includes(q))
        matches.push(["players", name, f, name]);
    for (const r of data.squad)
      if (r.player.toLowerCase().includes(q))
        matches.push(["squad", r.player, "", r.player]);
    for (const m of data.matches)
      if (m.opponent.toLowerCase().includes(q))
        matches.push([
          "fixtures",
          m.opponent + " · " + date(m.date),
          m.format,
          m.opponent + "|" + m.date,
        ]);
  }
  document.querySelector("#hits").innerHTML =
    matches
      .map(
        ([key, name, f, target]) =>
          `<a href="#${key}" data-format="${esc(f)}" data-target="${esc(target)}">${esc(name)}</a>`,
      )
      .join("") || empty("No results found.");
}

page.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (!img.matches("img[data-fallback]")) return;
    const fallback = img.dataset.fallback;
    delete img.dataset.fallback;
    img.alt = "";
    if (img.parentElement.matches(".frame")) {
      img.className = "portrait placeholder";
      img.parentElement.replaceWith(img);
    }
    img.src = fallback;
    if (img.closest("a.photo")) {
      const box = document.createElement("div");
      box.className = img.parentElement.className;
      img.parentElement.replaceWith(box);
      box.append(img);
    }
  },
  true,
);

function contributionTotals(list) {
  const goals = list.reduce((s,p)=>s+Number(p.goals),0);
  const assists = list.reduce((s,p)=>s+Number(p.assists),0);
  return [goals,assists,goals+assists];
}
function playerProfile(slug) {
  const back = '<a class="back-team" href="#squad">Back to squad</a>';
  const recorded = data.players.find(p => encodeURIComponent(p.player) === slug)?.player ||
    [...appearanceCounts(data.matches).keys()].find(name => encodeURIComponent(name) === slug);
  const r = data.squad.find(p => encodeURIComponent(p.player) === slug) || (recorded && {player: recorded});
  if (!r) return back + empty(data.squad.length ? "Player unavailable." : "Loading squad…");
  document.title = r.player + " | Benchwarmers FC Singapore";
  const photos = Object.hasOwn(matchPhotos,r.player) && matchPhotos[r.player];
  const rows = data.players.filter(p => p.player === r.player);
  const days = dayIndex() - Date.parse(r.joined)/86400000;
  const info = Number.isInteger(days) && days >= 0 ?
    `Joined ${date(r.joined)} &nbsp; · &nbsp; ${days.toLocaleString("en-SG")} ${days===1?"day":"days"} at BWM` : "";
  const number = r.number ? "#" + esc(r.number) : "";
  const appearances = playerGames(r.player);
  const stats = rows.length || appearances.length ? `<div class="career with-apps"><div><b>${appearances.length || "—"}</b>Appearances</div>${contributionTotals(rows).map((v,i)=>`<div><b>${v}</b>${metrics[i]}</div>`).join("")}</div>
    <h2>By season</h2>${[...new Set([...appearances,...rows].map(p=>p.season))].sort().reverse().map(s=>{
      const [g,a]=contributionTotals(rows.filter(p=>p.season===s));
      const games=appearances.filter(m=>m.season===s);
      const defence=defensiveRecords(games).get(r.player);
      return `<div class="season-line with-apps"><b>${esc(s)}</b><span>${games.length||"—"} app${games.length===1?"":"s"}${defence ? " · "+defence.clean+" CS" : ""}</span><span>${g} goal${g===1?"":"s"}</span><span>${a} assist${a===1?"":"s"}</span></div>`;
    }).join("")}` : empty("No goal or assist records available.");
  return `<div class="profile">${back}
    <div class="player-art">${["Asim","Declan","Jasper","Rusyaidi","Umar"].includes(r.player)?`<img class="portrait match-hero" src="${portraits[r.player][0]}" alt="${esc(r.player)} on the pitch">`:photos?`<img class="portrait match-hero" src="${photos}/${r.player==="Ammar"?"alternate":r.player==="Afsal"?"action":"hero"}.jpg" alt="" data-fallback="crest.svg">`:portrait(r.player)||'<img class="profile-badge" src="crest.svg" alt="">'}</div>
    <div class="identity"><span>${number} &nbsp; ${esc(r.position||"Benchwarmers FC")}</span>
    <h1 style="font-size:min(${Math.min(10,64/r.player.length)}vw,160px)">${esc(r.player)}</h1>
    <div>${info}</div></div></div>
    <div class="profile-record"><h2>Club record</h2><p>All seasons · All formats · Appearances from recorded lineups</p>${comparisonBox(r.player)}${stats}${defensiveProfile(r.player, appearances)}${matchHistory(rows,appearances,r.player)}
    ${Object.hasOwn(playerGalleries,r.player)?playerGallery(r.player):r.player==="Ammar"?`<h2>In action</h2><img class="match-action" loading="lazy" src="players/ammar/portrait.jpg" alt="Ammar on the pitch">`:photos&&!["Aart","Izz","Jonathan","Matthew"].includes(r.player)?`<h2>In action</h2><img class="match-action" loading="lazy" src="${photos}/action.jpg" alt="${esc(r.player)} on the pitch">`:""}
    ${r.player!=="Jasper"&&Object.hasOwn(portraits,r.player)?'<p>Flickr photography by Izzat Razali</p>':""}</div>`;
}

document.addEventListener("click", event => {
  const toggle = event.target.closest(".poses button");
  if (toggle) toggle.setAttribute("aria-pressed", String(toggle.parentElement.classList.toggle("alternate")));
});

// Keep separate games on the same day distinct, including repeat opponents.
function contributionGames(rows) {
  const games = new Map();
  for (const row of rows) {
    const match = data.matches[row.matchIndex];
    if (!match || !(+row.goals || +row.assists)) continue;
    if (!games.has(match)) games.set(match, []);
    games.get(match).push(row);
  }
  return [...games].sort(([a],[b]) => b.date.localeCompare(a.date));
}

function matchHistory(rows,appearances,rName) {
  const all = new Map(contributionGames(rows));
  for(const m of appearances) if(!all.has(m)) all.set(m,[]);
  const games = [...all].sort(([a],[b])=>b.date.localeCompare(a.date));
  if (!games.length) return "";
  return `<h2>Match history</h2>
    <p>Latest first · BWM score shown first</p>
    ${games.map(([m, entries]) => {
      const [g,a] = contributionTotals(entries);
      return `<div class="contribution-game">
        <div><small>${date(m.date)} · ${esc(m.format)}</small>
        <a href="${matchURL(m)}">vs ${esc(m.opponent || "Unknown opponent")} →</a></div>
        <b>${m.for}–${m.against}${m.penalties ? " (" + esc(m.penalties) + ")" : ""}</b>
        <span>${defensiveRole(m, rName) && shutout(m) ? "Played · Clean sheet" : appearances.includes(m)?"Played":"Appearance unverified"}${entries.length?` · ${g} G · ${a} A`:""}</span>
      </div>`;
    }).join("")}`;
}

function comparisonBox(first = "") {
  const names = [...new Set(data.squad.map(p => p.player).concat(first || []))].sort((a,b)=>a.localeCompare(b));
  if (names.length < 2) return "";
  return `<details class="compare-box"><summary>Compare players</summary>
    <p>All seasons · All formats · Appearances from recorded lineups</p>
    <div class="compare-pair">${[0,1].map(i => `<select aria-label="Player ${i+1}">
      <option value="">Player ${i+1}</option>
      ${names.map(n => `<option ${n===first ? (i ? "disabled" : "selected") : ""}>${esc(n)}</option>`).join("")}
    </select>`).join("")}</div>
    <div class="compare-output" aria-live="polite"></div></details>`;
}

function updateComparison(input) {
  const box = input.closest(".compare-box");
  const picks = [...box.querySelectorAll("select")];
  const names = picks.map(p=>p.value);
  picks.forEach((pick,i)=>{
    for (const option of pick.options)
      option.disabled = !!option.value && option.value === names[1-i];
  });
  const output = box.querySelector(".compare-output");
  if (!names.every(Boolean)) {
    output.innerHTML = "";
    return;
  }
  const stats = names.map(name=>{
    const rows = data.players.filter(p=>p.player===name);
    const apps=playerGames(name);
    return [apps.length||"—", defensiveRecords(apps).get(name)?.clean ?? "—", ...contributionTotals(rows), contributionGames(rows).length,apps.length?apps.filter(m=>outcomeOf(m)==="Win").length:"—"];
  });
  output.innerHTML = `<div class="compare-pair">${names.map(n=>
    `<a href="#squad/${encodeURIComponent(n)}">${portrait(n)}${esc(n)}</a>`).join("")}</div>
    ${["Appearances","Clean sheets",...metrics,"Matches with contributions","Wins when playing"].map((label,i)=>
      `<div class="compare-stat"><b>${stats[0][i]}</b>${label}<b>${stats[1][i]}</b></div>`).join("")}
    <p>A match counts once even if a player scores and assists.</p>`;
}

const playerGalleries = {
  Rayhan: [
    ["54095726122","Challenging for possession in white"],
    ["54287380022","Wearing red on the pitch"],
  ],
  Radhi: [
    ["55510043957","Striking the ball in purple"],
    ["53799769849","Celebrating with arms outstretched"],
    ["54062811881","Waving near the touchline"],
    ["54160038297","Wearing blue beside the pitch"],
    ["54817617145","Moving forward in black and gold"],
    ["54817616400","Standing beside a teammate in purple"],
    ["54888381754","Close-up in a red shirt"],
    ["54888432170","Jogging in red"],
    ["55023308276","Carrying the ball past the basketball court"],
    ["53491791207","Holding the ball at the touchline"],
  ],
  Noah: [
    ["53341277291","Wearing number 9 in black"],
    ["53715369691","Jogging in pink boots"],
    ["53715366836","Gesturing across the pitch"],
    ["53715575003","Watching play near the halfway line"],
    ["54062811866","Pointing to his shirt by the touchline"],
    ["54096588706","In white near the fence"],
    ["54161183318","Looking back beside a player in white"],
    ["54495658385","Walking down the pitch in black"],
    ["55023557794","Preparing to strike the ball"],
    ["55049179935","Running onto the ball in red and white stripes"],
    ["55048839451","Dribbling away from goal"],
    ["55049023693","Controlling the ball alongside an opponent in blue"],
  ],
  Nazrul: [
    ["53715559003","Walking across the pitch in blue shorts"],
    ["54096846473","Pointing towards the camera with a teammate"],
    ["54604351799","Kicking the ball near the goal"],
    ["55420005834","Watching play in black and gold"],
  ],
  Natesh: [
    ["55705888833","Watching play in purple"],
    ["55049100479","Standing on the pitch in red with hands on hips"],
  ],
  "Jayden Ho": [
    ["53799784594","Running near the touchline"],
    ["53799447916","In white and gold beside the referee"],
    ["53993285077","Watching play on the pitch"],
  ],
  Imran: [
    ["55566382944","Walking in purple near the penalty area"],
    ["55434298917","Smiling with hands on hips"],
    ["55435447239","Looking across the pitch in white"],
    ["55418863802","Holding the ball at the touchline"],
    ["55305133696","Running alongside teammates"],
    ["54888395184","Evading a sliding tackle"],
    ["54817281406","Challenging for possession near the fence"],
    ["54636707391","Stretching beside teammates"],
    ["54288253251","Walking near the centre circle"],
    ["54096597611","In white alongside a player in red"],
    ["54096934339","Looking over his shoulder"],
    ["53994413248","Crossing his arms at the stadium"],
    ["53715685869","Controlling the ball on the line"],
    ["53715355046","Racing an opponent to the ball"],
    ["53565074783","In black with yellow shoulder stripes"],
    ["53565203239","Smiling on the training pitch"],
    ["53565328295","Posing in a cap with arms crossed"],
    ["53492689856","Turning towards the camera"],
    ["53308557891","Wearing number 99 under the lights"],
    ["53264816669","Posing with a teammate by the goal"],
  ],
  Ilham: [
    ["55706179440","Taking possession near goal"],
    ["55566624440","Controlling a bouncing ball"],
    ["54849117008","Waiting in front of goal"],
    ["54848861001","Challenging for a high ball"],
    ["54739336170","Alongside teammates in white"],
    ["54738136137","Smiling in white and gold"],
    ["54097049195","Posing with a teammate"],
    ["53994490029","Standing in front of goal"],
    ["53993299382","Moving forward with the ball"],
    ["53715793360","Running after a pass"],
    ["53715800440","Gesturing in black"],
    ["53564036112","Beside the goal net"],
    ["53565328435","Waving in a white jacket"],
    ["53492838093","Walking in red"],
    ["53429869482","Shielding the ball"],
    ["53341495033","Standing on the pitch in black"],
    ["53492680551","Smiling in pink with a backpack"],
  ],
  Fian: [
    ["55566224866","In purple holding the ball"],
    ["55304235557","Walking across the pitch in white and navy"],
  ],
  Erwin: [
    ["53492835433","Holding the ball by the fence"],
    ["53994602180","In yellow and white at the stadium"],
    ["54097049195","Posing with a teammate"],
  ],
  Azimi: [
    ["54604170641","Walking across the pitch"],
    ["55334901373","Wearing a white shirt with a teammate"],
    ["55511213419","In purple alongside Artem"],
    ["az1","Dribbling in purple"],
    ["az2","On the pitch in black"],
  ],
  Azhar: [
    ["54637012180","In a white and red jersey"],
    ["54095723107","Watching the ball overhead"],
    ["54097049720","Laughing with a teammate"],
    ["54097048360","Contesting the ball"],
    ["54495566203","With teammates by the goal"],
  ],
  Artem: [
    ["55511213419","Walking with a teammate"],
    ["55511165258","Facing a teammate in purple"],
    ["55511165168","Watching play in purple"],
    ["55334751811","Close-up in white"],
    ["55334903938","Running towards the ball"],
  ],
  Aqil: [
    ["53714457642","Standing on the pitch in black"],
    ["54063128359","Watching play in midfield"],
    ["54738125967","In white during a match"],
    ["54887269612","On the pitch in red"],
    ["54738969981","Running in a white shirt"],
    ["53565327865","Wearing number 11 in black and gold"],
  ],
  Aiman: [
    ["55565196342","Smiling in the purple kit"],
    ["55434279722","On the pitch in white"],
    ["55418862687","In red alongside a teammate"],
    ["55023555764","Following through on a kick"],
    ["54637012825","In blue and black stripes"],
  ],
  Aniq: [
    ["54603293572","Standing by the touchline"],
    ["55049180490","Challenging for the ball in purple"],
    ["55419950803","Dribbling in black"],
    ["54604461095","Controlling the ball by the fence"],
    ["55419991244","Beside the training cones"],
  ],
};
function playerGallery(name) {
  const shots = playerGalleries[name];
  return `<h2>In action</h2><div class="player-gallery${shots.length===4?" four":shots.length > 6?" extended":["Aniq","Artem","Azhar"].includes(name)?" landscape":shots.length===6?" six":""}">${shots.map(([id,caption]) =>
    `<a href="${/^\d+$/.test(id) ? flickr + id + "/" : matchPhotos[name] + "/" + id + ".jpg"}"><img loading="lazy" src="${matchPhotos[name]}/${id}.jpg" alt="${esc(name)} — ${caption}"></a>`
  ).join("")}</div>`;
}
