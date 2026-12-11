{
  // Datos de ejemplo: reemplázalos por tus proyectos y fechas reales.
  const projects = [
    { t: "Corrientes", d: "Instalación sonora · 2026", seed: 3 },
    { t: "Campo abierto", d: "Grabaciones de campo · 2026", seed: 7 },
    { t: "Lumen", d: "Video y luz · 2025", seed: 11 },
    { t: "Superficies", d: "Serie gráfica · 2025", seed: 5 },
    { t: "Eco de piedra", d: "Performance · 2024", seed: 13 },
    { t: "Archivo menor", d: "Publicación · 2024", seed: 2 },
  ];
  const events = [
    { date: "2027-02-14", kind: "concierto", text: "Presentación en vivo, sala por confirmar" },
    { date: "2027-01-20", kind: "taller", text: "Taller de escucha y grabación de campo" },
    { date: "2026-11-08", kind: "expo", text: "Muestra colectiva, galería de ejemplo" },
    { date: "2026-09-02", kind: "residencia", text: "Residencia de creación, dos semanas" },
  ];

  const probe = document.createElement("span");
  document.body.append(probe);
  const color = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
  let C = {};
  const readColors = () => { C = { ink: color("--ink"), dim: color("--dim"), acc: color("--acc"), line: color("--line"), bg: color("--bg") }; document.querySelectorAll(".card canvas").forEach(c => thumb && thumb(c)); };
  let thumb;
  readColors();
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readColors);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const fit = cv => {
    const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * r; cv.height = h * r;
    const x = cv.getContext("2d"); x.setTransform(r, 0, 0, r, 0, 0);
    return [x, w, h];
  };

  // Portada: campo de ondas
  const field = document.getElementById("field");
  let fx, fw, fh;
  const fieldRO = new ResizeObserver(() => { [fx, fw, fh] = fit(field); });
  fieldRO.observe(field);
  const drawField = t => {
    if (!fx) return;
    fx.clearRect(0, 0, fw, fh);
    const rows = Math.round(fh / 14), hot = Math.floor(rows * 0.38);
    for (let i = 0; i < rows; i++) {
      const y0 = (i + 0.5) * fh / rows;
      fx.beginPath();
      for (let x = 0; x <= fw; x += 6) {
        const u = x / fw;
        const env = Math.exp(-(((u - 0.62) / 0.22) ** 2));
        const y = y0 - env * 26 * Math.sin(u * 18 + i * 0.45 + t * 0.0009) * Math.sin(i * 0.3 + t * 0.0004);
        x ? fx.lineTo(x, y) : fx.moveTo(x, y);
      }
      fx.strokeStyle = i === hot ? C.acc : C.line;
      fx.lineWidth = i === hot ? 1.6 : 1;
      fx.stroke();
    }
  };
  const loop = t => { drawField(t); drawScope(t); if (!still) requestAnimationFrame(loop); };

  // Obra: miniaturas generativas
  const strip = document.getElementById("strip");
  strip.innerHTML = projects.map((p, i) => `
    <a class="card" href="#obra" aria-label="${p.t}">
      <canvas data-seed="${p.seed}"></canvas>
      <h3>${p.t}</h3><p>${p.d}</p>
    </a>`).join("");
  thumb = cv => {
    const [x, w, h] = fit(cv), r = rand(+cv.dataset.seed * 9973), mode = +cv.dataset.seed % 3;
    x.clearRect(0, 0, w, h);
    x.lineWidth = 1;
    if (mode === 0) {
      for (let i = 0; i < 70; i++) { x.strokeStyle = r() < .08 ? C.acc : C.dim; x.beginPath(); x.arc(w * (.3 + r() * .4), h * (.3 + r() * .4), r() * w * .45, 0, 7); x.stroke(); }
    } else if (mode === 1) {
      for (let y = 8; y < h; y += 5) { x.strokeStyle = r() < .05 ? C.acc : C.dim; x.beginPath(); for (let i = 0; i <= w; i += 4) { const v = y + (r() - .5) * 10 * Math.sin(i / w * Math.PI); i ? x.lineTo(i, v) : x.moveTo(i, v); } x.stroke(); }
    } else {
      const n = 14, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = r(); x.fillStyle = q > .93 ? C.acc : C.ink; x.globalAlpha = q > .93 ? 1 : q * .5; x.fillRect(i * s + 1, j * s + 1, s * q, s - 2); }
      x.globalAlpha = 1;
    }
  };
  const thumbs = [...strip.querySelectorAll("canvas")];
  const thumbRO = new ResizeObserver(es => es.forEach(e => thumb(e.target)));
  thumbs.forEach(c => thumbRO.observe(c));
  const step = d => strip.scrollBy({ left: d * (strip.firstElementChild.offsetWidth + 20), behavior: "smooth" });
  document.getElementById("prev").addEventListener("click", () => step(-1));
  document.getElementById("next").addEventListener("click", () => step(1));
  strip.addEventListener("keydown", e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });

  // Escuchar: pieza generativa del día
  const scope = document.getElementById("scope"), play = document.getElementById("play");
  let sx, sw, sh, ac, an, master, buf;
  const scopeRO = new ResizeObserver(() => { [sx, sw, sh] = fit(scope); });
  scopeRO.observe(scope);
  const seed = Math.floor(Math.random() * 900) + 100;
  document.getElementById("piece").textContent = `pieza n.º ${seed} · drone, ${(seed % 5) + 3} voces`;
  function drawScope(t) {
    if (!sx) return;
    sx.clearRect(0, 0, sw, sh);
    sx.strokeStyle = C.line; sx.beginPath(); sx.moveTo(0, sh / 2); sx.lineTo(sw, sh / 2); sx.stroke();
    sx.strokeStyle = C.acc; sx.lineWidth = 1.5; sx.beginPath();
    if (an) {
      an.getByteTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) { const x = i / buf.length * sw, y = buf[i] / 255 * sh; i ? sx.lineTo(x, y) : sx.moveTo(x, y); }
    } else {
      for (let x = 0; x <= sw; x += 3) { const y = sh / 2 + Math.sin(x / 40 + t * .002) * 6 * Math.sin(x / sw * Math.PI); x ? sx.lineTo(x, y) : sx.moveTo(x, y); }
    }
    sx.stroke();
  }
  const start = () => {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0;
    an = ac.createAnalyser(); an.fftSize = 2048; buf = new Uint8Array(an.fftSize);
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    master.connect(lp).connect(an).connect(ac.destination);
    const r = rand(seed), base = 55 * 2 ** (seed % 7 / 12), ratios = [1, 1.5, 2, 2.25, 3, 4, 5.04];
    for (let i = 0; i < (seed % 5) + 3; i++) {
      const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.type = i % 2 ? "sine" : "triangle";
      o.frequency.value = base * ratios[i % ratios.length] * (1 + (r() - .5) * .004);
      g.gain.value = .12 / (i + 1);
      l.frequency.value = .03 + r() * .12; lg.gain.value = .08 / (i + 1);
      l.connect(lg).connect(g.gain); o.connect(g).connect(master);
      o.start(); l.start();
    }
    master.gain.linearRampToValueAtTime(.5, ac.currentTime + 3);
  };
  play.addEventListener("click", async () => {
    try {
      const on = play.getAttribute("aria-pressed") === "true";
      if (!ac) start();
      if (on) { master.gain.linearRampToValueAtTime(0, ac.currentTime + 1); setTimeout(() => ac.suspend(), 1000); }
      else { await ac.resume(); master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(.5, ac.currentTime + 2); }
      play.setAttribute("aria-pressed", String(!on));
      play.textContent = on ? "▶ reproducir" : "■ detener";
      if (still) drawScope(0);
    } catch (e) { play.textContent = "audio no disponible"; }
  });

  // Agenda
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const fmt = new Intl.DateTimeFormat("es", { day: "2-digit", month: "short", year: "numeric" });
  document.getElementById("log").innerHTML = events.map(e => {
    const [y, m, d] = e.date.split("-").map(Number), dt = new Date(y, m - 1, d);
    return `<li class="${dt < today ? "past" : ""}"><time datetime="${e.date}">${fmt.format(dt)}</time><span class="k">${e.kind}</span><span>${e.text}</span></li>`;
  }).join("");

  // Reloj, año y menú activo
  const clock = document.getElementById("clock");
  const tick = () => { clock.textContent = new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }); };
  tick(); setInterval(tick, 30000);
  document.getElementById("year").textContent = new Date().getFullYear();
  const links = [...document.querySelectorAll(".top nav a")];
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section, footer").forEach(s => navIO.observe(s));

  requestAnimationFrame(loop);
  if (still) setTimeout(() => { drawField(0); drawScope(0); }, 50);
}
