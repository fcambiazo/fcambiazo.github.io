{
  const K = "#100f0d";
  const fit = cv => {
    const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * r; cv.height = h * r;
    const x = cv.getContext("2d"); x.setTransform(r, 0, 0, r, 0, 0);
    return [x, w, h];
  };
  const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Escuchar: pieza generativa
  const scope = document.getElementById("scope"), play = document.getElementById("play");
  let sx, sw, sh, ac, an, master, buf;
  const scopeRO = new ResizeObserver(() => { [sx, sw, sh] = fit(scope); draw(0); });
  scopeRO.observe(scope);
  const seed = Math.floor(Math.random() * 900) + 100;
  document.getElementById("piece").textContent = `pieza n.º ${seed}, ${(seed % 5) + 3} voces`;
  function draw(t) {
    if (!sx) return;
    sx.clearRect(0, 0, sw, sh);
    sx.strokeStyle = K; sx.lineWidth = 2; sx.beginPath();
    if (an) {
      an.getByteTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) { const x = i / buf.length * sw, y = buf[i] / 255 * sh; i ? sx.lineTo(x, y) : sx.moveTo(x, y); }
    } else {
      for (let x = 0; x <= sw; x += 3) { const y = sh / 2 + Math.sin(x / 40 + t * .002) * 10 * Math.sin(x / sw * Math.PI); x ? sx.lineTo(x, y) : sx.moveTo(x, y); }
    }
    sx.stroke();
  }
  const loop = t => { draw(t); requestAnimationFrame(loop); };
  if (!still) requestAnimationFrame(loop);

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
  };
  play.addEventListener("click", async () => {
    try {
      const on = play.getAttribute("aria-pressed") === "true";
      if (!ac) start();
      if (on) { master.gain.linearRampToValueAtTime(0, ac.currentTime + 1); setTimeout(() => ac.suspend(), 1000); }
      else { await ac.resume(); master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(.5, ac.currentTime + 2); }
      play.setAttribute("aria-pressed", String(!on));
      play.textContent = on ? "Reproducir" : "Detener";
    } catch (e) { play.textContent = "Audio no disponible"; }
  });

  document.getElementById("year").textContent = new Date().getFullYear();
}
