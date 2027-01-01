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
      ease = (d) => 1 - (1 - Math.min(1, Math.max(0, (t - d) / 0.95))) ** 4;
    const ink = "#140d20",
      cream = "#fff9ea",
      gold = "#ffda65",
      purple = "#49208f";
    const personal = !!pick.value,
      cover = index === 0,
      final = index === slides.length - 1;
    const portrait = personal ? final || cover : index >= 6 && !final;
    const score = !personal && label === "Biggest win";
    const light = !cover && !portrait && !final && !score && index % 2 === 1;
    const fg = light ? ink : cream,
      accent = light ? purple : gold;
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
      ctx.textAlign = align;
      ctx.beginPath();
      ctx.rect(0, y - size * 1.15, 1080, size * 1.42);
      ctx.clip();
      const p = ease(delay);
      ctx.globalAlpha = p;
      ctx.fillText(
        type === "display" ? String(s).toUpperCase() : s,
        x,
        y + (1 - p) * size * 1.5,
        width,
      );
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
    rect(0, 0, 1080, 1920, light ? cream : ink);
    if (cover || portrait || final) {
      shot(0, 1920, cover && !personal ? 0.65 : 0.5);
      fade(0, 530, "#10091bd9", "#10091b00");
      fade(750, 1920, "#13071d00", "#10051cff");
      fade(1140, 1920, "#200b4000", "#140923f2");
      if (cover && !personal) {
        line("2026", 1410, 420, cream, "number", 0.12);
        line("Wrapped", 1630, 245, gold, "serif", 0.44, 540, 960, "center");
      } else if (final && !personal) {
        line("Thank", 1400, 242, cream);
        line("you.", 1610, 320, gold, "serif", 0.37);
        line(sub, 1710, 60, cream, "serif", 0.54);
      } else {
        line(cover ? "Player edition" : label, 1230, 63, gold, "serif");
        line(title, 1400, 170, cream, "display", 0.26);
        rect(60, 1450, 960 * ease(0.34), 3, cream);
        line(n, 1680, 230, gold, "number", 0.4, 60, 420);
        line(
          cover ? "Wrapped" : sub,
          1650,
          70,
          cream,
          "serif",
          0.51,
          1020,
          520,
          "right",
        );
      }
    } else if (score) {
      rect(0, 0, 1080, 1920, purple);
      // A goal frame draws on behind the final score.
      ctx.strokeStyle = "#ffffff38";
      ctx.lineWidth = 5;
      ctx.strokeRect(60, 360, 960, 1200 * ease(0));
      for (let j = 0; j < 16; j++)
        rect(60 + j * 64, 360, 2, 1200 * ease(0.015 * j), "#ffffff16");
      for (let j = 0; j < 19; j++)
        rect(60, 360 + j * 64, 960 * ease(0.015 * j), 2, "#ffffff16");
      line(label, 630, 110, gold, "serif", 0.1, 540, 900, "center");
      line(n, 1110, 470, cream, "number", 0.24, 540, 925, "center");
      line(title, 1300, 87, cream, "display", 0.38, 540, 890, "center");
      line(sub, 1440, 62, gold, "serif", 0.5, 540, 900, "center");
    } else {
      const top = light ? 350 : 0;
      shot(top, light ? 700 : 980);
      if (!light) fade(0, 480, "#12061cce", "#12061c00");
      rect(
        0,
        top,
        1080,
        (light ? 700 : 980) * (1 - ease(0)),
        light ? cream : ink,
      );
      if (light) line(label, 302, 86, accent, "serif");
      else line(label, 1100, 80, accent, "serif");
      line(n, 1490, 430, accent, "number", 0.15);
      line(title, 1625, 115, fg, "display", 0.34);
      line(sub, 1725, 65, fg, "serif", 0.48);
    }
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
    rect(60, 1790, 960, 2, light ? "#140d2044" : "#ffffff66");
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
    document.fonts.load('italic 400 48px "TeX Gyre Termes"'),
    image(slides[0][4]).decode(),
  ])
    .catch(() => {})
    .finally(() => tick(performance.now()));
}
