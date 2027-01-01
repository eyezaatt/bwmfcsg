function wrappedGames() {
  return data.matches
    .filter((m) => m.date.startsWith("2026-") && played(m))
    .sort((a, b) => a.date.localeCompare(b.date));
}
function wrappedBanner() {
  return wrappedGames().length
    ? '<button class="wrap26-open"><span>BWM Wrapped 2026<small>Your year on the pitch</small></span><b>Play →</b></button>'
    : "";
}
function wrappedStats() {
  const games = wrappedGames(),
    people = new Map();
  for (const row of data.players.filter((r) => r.date.startsWith("2026-"))) {
    const p = people.get(row.player) || {
      name: row.player,
      goals: 0,
      assists: 0,
      total: 0,
      days: new Set(),
    };
    p.goals += +row.goals;
    p.assists += +row.assists;
    p.total = p.goals + p.assists;
    if (+row.goals || +row.assists) p.days.add(row.date);
    if (p.total) people.set(p.name, p);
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
      ]);
  }
  club.push([
    "To everyone on the Bench",
    "Thank",
    "you!",
    "See you on the pitch in 2027.",
    shots[5],
  ]);
  function personal(p) {
    const photo = portrait(p);
    return [
      ["Player edition", "2026", p.name, "Your year on the pitch", photo],
      [p.name, p.goals, "Goals", "Your finishing touch", shots[1]],
      [p.name, p.assists, "Assists", "Setting up the next goal", shots[2]],
      [p.name, p.days.size, "Matchdays", "With a goal or an assist", shots[4]],
      [
        "Goal contributions",
        p.total,
        p.name,
        p.goals + " goals   /   " + p.assists + " assists",
        photo,
      ],
    ];
  }
  return { club, people, personal };
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".wrap26-open")) openWrapped();
});
function openWrapped() {
  const { club, people, personal } = wrappedStats();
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
  function paint(ms) {
    const [label, value, title, sub, src] = slides[index],
      photo = image(src);
    const t = ms / 1000,
      ease = (delay) =>
        1 - Math.pow(1 - Math.min(1, Math.max(0, (t - delay) / 0.78)), 4);
    const [bg, ink, accent] = [
      ["#401381", "#fff7ee", "#ffe282"],
      ["#ffe282", "#261047", "#6228b9"],
      ["#17092e", "#ffe282", "#bc99ff"],
    ][index % 3];
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1080, 0);
    ctx.lineTo(1080, 955);
    ctx.lineTo(0, 1140);
    ctx.closePath();
    ctx.clip();
    if (photo.naturalWidth) {
      const scale =
        Math.max(1080 / photo.width, 1140 / photo.height) *
        (1.12 - 0.12 * ease(0) + t * 0.008);
      ctx.drawImage(
        photo,
        (1080 - photo.width * scale) / 2,
        (1140 - photo.height * scale) / 2,
        photo.width * scale,
        photo.height * scale,
      );
    }
    const shade = ctx.createLinearGradient(0, 0, 0, 1100);
    shade.addColorStop(0, "#140523cf");
    shade.addColorStop(0.45, "#24095d08");
    shade.addColorStop(1, "#210546e6");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1080, 1140);
    ctx.restore();
    ctx.save();
    ctx.translate(index % 2 ? 30 : 1030, 1280);
    ctx.rotate(t * 0.24);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 48;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 130 + i * 90, i * 0.5, i * 0.5 + 4.7);
      ctx.stroke();
    }
    ctx.restore();
    function text(
      str,
      y,
      size,
      color,
      delay = 0,
      italic = false,
      width = 950,
      x = 540,
    ) {
      const progress = ease(delay);
      ctx.save();
      ctx.globalAlpha = progress;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.font = italic
        ? "italic 700 " + size + 'px "TeX Gyre Termes"'
        : "number" === typeof str
          ? "800 " + size + 'px "Integral Digits"'
          : "500 " + size + 'px "Integral CF",sans-serif';
      ctx.fillText(
        italic ? str : String(str).toUpperCase(),
        x,
        y + 95 * (1 - progress),
        width,
      );
      ctx.restore();
    }
    if (crest.naturalWidth) ctx.drawImage(crest, 58, 60, 124, 124);
    text("BWM   /   WRAPPED   2026", 142, 47, "white", 0, false, 760, 605);
    ctx.save();
    ctx.translate(540, 1048);
    ctx.rotate(-0.17);
    ctx.fillStyle = accent;
    ctx.fillRect(-600, -74, 1200, 148);
    text(label, 22, 66, bg, 0.08, false, 945, 0);
    ctx.restore();
    text(
      typeof value === "number" ? Math.round(value * ease(0.23)) : value,
      1440,
      365,
      ink,
      0.17,
    );
    text(title, 1610, 140, ink, 0.34);
    text(sub, 1735, 74, ink, 0.48, true);
    text("@benchwarmersfcsg", 1850, 36, accent, 0.56);
  }
  function tick(now) {
    if (!box.open) return;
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
      for (const c of [pick, prev, next, pause, video, save])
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
      for (const c of [pick, prev, next, pause, video, save]) c.disabled = true;
      video.textContent = "Saving…";
    } catch {
      finish();
      video.textContent = "Unavailable";
      video.disabled = true;
    }
  };
  show(0);
  Promise.all([
    document.fonts.load('500 48px "Integral CF"'),
    document.fonts.load('800 48px "Integral Digits"', "2026"),
    document.fonts.load('italic 700 48px "TeX Gyre Termes"'),
    image(slides[0][4]).decode(),
  ])
    .catch(() => {})
    .finally(() => tick(performance.now()));
}
