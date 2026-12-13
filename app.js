(() => {
  "use strict";

  const canvas = document.querySelector("#world");
  const ctx = canvas.getContext("2d", { alpha: false });
  const targetCanvas = document.createElement("canvas");
  const targetCtx = targetCanvas.getContext("2d");
  const word = document.querySelector("#sense-word");
  const index = document.querySelector("#sense-index");
  const intro = document.querySelector(".intro-panel");
  const bodyPanel = document.querySelector(".body-panel");
  const bodyWord = document.querySelector("#body-word");
  const stageTarget = document.querySelector("#stage-target");
  const nav = document.querySelector(".sense-nav");
  const navButtons = [...document.querySelectorAll(".sense-nav button")];
  const cursor = document.querySelector(".cursor");
  const cursorLabel = document.querySelector(".cursor-label");
  const flash = document.querySelector(".screen-flash");
  const soundToggle = document.querySelector(".sound-toggle");
  const soundLabel = document.querySelector(".sound-label");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SENSES = ["SEE", "HEAR", "TOUCH", "MOVE"];
  const OUTLINE_SOURCES = {
    SEE: "./assets/see-full.webp",
    HEAR: "./assets/hear-full.webp",
    TOUCH: "./assets/touch-full.webp",
    MOVE: "./assets/move-full.webp",
    BODY: "./assets/body-full.webp"
  };
  const outlineImages = {};
  const colors = ["#d9f8ff", "#75dfff", "#359bc0"];
  const pointer = { x: innerWidth * .7, y: innerHeight * .5, tx: innerWidth * .7, ty: innerHeight * .5, active: false };
  let dpr = 1;
  let width = innerWidth;
  let height = innerHeight;
  let currentSense = 0;
  let scene = "senses";
  let transition = 1;
  let burst = 0;
  let lastTime = performance.now();
  let wheelDelta = 0;
  let lastWheelSwitch = 0;
  let touchStartY = null;
  let hoveredHotspot = null;
  let ambient = null;
  let imageRect = null;
  let activeShape = "SEE";
  let shapeTimer;

  const particles = [];
  const stars = [];
  const bodyHotspots = [
    { name: "SEE", x: .60, y: .30, radius: .075, part: "EYES" },
    { name: "HEAR", x: .28, y: .34, radius: .065, part: "EAR" },
    { name: "TOUCH", x: .53, y: .80, radius: .09, part: "FINGERTIPS" },
    { name: "MOVE", x: .62, y: .92, radius: .075, part: "WRIST" }
  ];

  class Particle {
    constructor(i) {
      this.i = i;
      this.x = width * .68 + (Math.random() - .5) * 400;
      this.y = height * .5 + (Math.random() - .5) * 400;
      this.tx = this.x;
      this.ty = this.y;
      this.ox = this.x;
      this.oy = this.y;
      this.vx = 0;
      this.vy = 0;
      this.depth = .35 + Math.random() * .9;
      this.size = .7 + Math.random() * .45;
      this.color = "#9dc9d8";
      this.luminance = .6;
      this.alpha = .35 + Math.random() * .65;
      this.seed = Math.random() * Math.PI * 2;
    }

    step(time, dt) {
      const drift = reducedMotion ? 0 : Math.sin(time * .00065 + this.seed) * .5;
      const dxp = this.x - pointer.x;
      const dyp = this.y - pointer.y;
      const dist2 = dxp * dxp + dyp * dyp;
      if (!reducedMotion && pointer.active && dist2 < 2500 && dist2 > 1) {
        const force = (1 - Math.sqrt(dist2) / 50) * .10;
        this.vx += (dxp / Math.sqrt(dist2)) * force;
        this.vy += (dyp / Math.sqrt(dist2)) * force;
      }
      if (burst > 0) {
        const bx = this.x - width * .67;
        const by = this.y - height * .5;
        const bl = Math.max(1, Math.hypot(bx, by));
        this.vx += (bx / bl) * burst * (2.2 + this.depth * 3);
        this.vy += (by / bl) * burst * (2.2 + this.depth * 3);
      }
      const ease = scene === "assembling" ? .018 : .038;
      this.vx += (this.tx - this.x) * ease * dt;
      this.vy += (this.ty - this.y) * ease * dt;
      this.vx *= Math.pow(.82, dt);
      this.vy *= Math.pow(.82, dt);
      this.x += this.vx + drift * .035;
      this.y += this.vy + Math.cos(time * .00055 + this.seed) * .025;
    }

    draw(time) {
      const pulse = reducedMotion ? 1 : .97 + Math.sin(time * .001 + this.seed) * .03;
      const radius = this.size * pulse;
      const alpha = this.alpha * Math.min(1, transition * 1.5);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
      ctx.fill();
      if (this.luminance > .76 && this.i % 23 === 0) {
        ctx.globalAlpha = alpha * .035;
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function resize() {
    width = innerWidth;
    height = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    targetCanvas.width = Math.max(420, Math.round(width * .52));
    targetCanvas.height = Math.max(420, Math.round(height * .76));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
    if (!particles.length) makeParticles();
    setTargets(scene === "body" || scene === "assembling" ? "BODY" : SENSES[currentSense], true);
  }

  function makeParticles() {
    const count = width < 700 ? 1150 : 2250;
    particles.length = 0;
    for (let i = 0; i < count; i++) particles.push(new Particle(i));
  }

  function makeStars() {
    const count = width < 700 ? 190 : 390;
    stars.length = 0;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: .2 + Math.random() * 1.4,
        a: .08 + Math.random() * .6,
        s: .2 + Math.random() * 1.45,
        p: Math.random() * Math.PI * 2
      });
    }
  }

  function makeShape(name) {
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    const cx = w * .52;
    const cy = h * .49;
    const scale = Math.min(w, h);
    targetCtx.clearRect(0, 0, w, h);
    targetCtx.save();
    targetCtx.strokeStyle = "white";
    targetCtx.fillStyle = "white";
    targetCtx.lineCap = "round";
    targetCtx.lineJoin = "round";

    if (outlineImages[name]) {
      const image = outlineImages[name];
      const maxWidth = w * (name === "BODY" ? .62 : .7);
      const maxHeight = h * (name === "BODY" ? .92 : .88);
      const fit = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
      const drawWidth = image.naturalWidth * fit;
      const drawHeight = image.naturalHeight * fit;
      targetCtx.drawImage(image, cx - drawWidth / 2, cy - drawHeight / 2, drawWidth, drawHeight);
      targetCtx.restore();
      return sampleCanvas(targetCtx, w, h, name === "BODY" ? 3 : 4);
    }

    if (name === "SEE") {
      const rw = scale * .3;
      const rh = scale * .16;
      targetCtx.lineWidth = Math.max(9, scale * .025);
      targetCtx.beginPath();
      targetCtx.moveTo(cx - rw, cy);
      targetCtx.bezierCurveTo(cx - rw * .45, cy - rh, cx + rw * .45, cy - rh, cx + rw, cy);
      targetCtx.bezierCurveTo(cx + rw * .45, cy + rh, cx - rw * .45, cy + rh, cx - rw, cy);
      targetCtx.stroke();
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, scale * .075, 0, Math.PI * 2);
      targetCtx.stroke();
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, scale * .025, 0, Math.PI * 2);
      targetCtx.fill();
    } else if (name === "HEAR") {
      targetCtx.lineWidth = Math.max(10, scale * .03);
      targetCtx.beginPath();
      targetCtx.moveTo(cx - scale * .28, cy);
      for (let i = 0; i <= 110; i++) {
        const t = i / 110;
        const x = cx - scale * .28 + t * scale * .56;
        const amp = Math.sin(t * Math.PI) * scale * .18;
        const y = cy + Math.sin(t * Math.PI * 8) * amp * (0.25 + Math.sin(t * Math.PI));
        targetCtx.lineTo(x, y);
      }
      targetCtx.stroke();
      targetCtx.lineWidth *= .35;
      for (let r = 1; r < 4; r++) {
        targetCtx.beginPath();
        targetCtx.arc(cx, cy, scale * (.08 + r * .055), -.7, .7);
        targetCtx.stroke();
      }
    } else if (name === "TOUCH") {
      targetCtx.translate(cx, cy + scale * .03);
      targetCtx.rotate(-.18);
      targetCtx.lineWidth = Math.max(12, scale * .034);
      targetCtx.beginPath();
      targetCtx.moveTo(-scale * .12, scale * .22);
      targetCtx.lineTo(-scale * .12, -scale * .03);
      targetCtx.quadraticCurveTo(-scale * .12, -scale * .12, -scale * .06, -scale * .12);
      targetCtx.quadraticCurveTo(0, -scale * .12, 0, -scale * .04);
      targetCtx.lineTo(0, -scale * .24);
      targetCtx.quadraticCurveTo(0, -scale * .31, scale * .055, -scale * .31);
      targetCtx.quadraticCurveTo(scale * .11, -scale * .31, scale * .11, -scale * .24);
      targetCtx.lineTo(scale * .11, -scale * .01);
      targetCtx.lineTo(scale * .15, -scale * .22);
      targetCtx.quadraticCurveTo(scale * .17, -scale * .28, scale * .225, -scale * .27);
      targetCtx.quadraticCurveTo(scale * .28, -scale * .25, scale * .265, -scale * .18);
      targetCtx.lineTo(scale * .22, scale * .05);
      targetCtx.quadraticCurveTo(scale * .2, scale * .2, scale * .08, scale * .27);
      targetCtx.lineTo(-scale * .12, scale * .22);
      targetCtx.stroke();
    } else if (name === "MOVE") {
      targetCtx.lineWidth = Math.max(9, scale * .026);
      targetCtx.beginPath();
      for (let i = 0; i < 190; i++) {
        const t = i / 189;
        const angle = t * Math.PI * 3.4 - Math.PI * .8;
        const radius = scale * (.035 + t * .24);
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius * .68;
        i ? targetCtx.lineTo(x, y) : targetCtx.moveTo(x, y);
      }
      targetCtx.stroke();
      targetCtx.beginPath();
      targetCtx.moveTo(cx + scale * .05, cy + scale * .21);
      targetCtx.lineTo(cx + scale * .24, cy + scale * .22);
      targetCtx.lineTo(cx + scale * .17, cy + scale * .07);
      targetCtx.stroke();
    }
    targetCtx.restore();
    return sampleCanvas(targetCtx, w, h, name === "BODY" ? 3 : 4);
  }

  function drawBody(g, cx, cy, s) {
    g.lineWidth = Math.max(8, s * .019);
    g.beginPath();
    g.arc(cx, cy - s * .3, s * .075, 0, Math.PI * 2);
    g.stroke();
    const strokes = [
      [[cx, cy - s*.22],[cx - s*.07, cy - s*.04],[cx - s*.05, cy + s*.18]],
      [[cx, cy - s*.22],[cx + s*.08, cy - s*.04],[cx + s*.05, cy + s*.18]],
      [[cx - s*.075, cy - s*.13],[cx - s*.22, cy + s*.05],[cx - s*.29, cy + s*.2]],
      [[cx + s*.075, cy - s*.13],[cx + s*.22, cy + s*.05],[cx + s*.3, cy + s*.13]],
      [[cx - s*.05, cy + s*.18],[cx - s*.13, cy + s*.38],[cx - s*.17, cy + s*.52]],
      [[cx + s*.05, cy + s*.18],[cx + s*.16, cy + s*.36],[cx + s*.24, cy + s*.48]]
    ];
    strokes.forEach(points => {
      g.beginPath();
      g.moveTo(points[0][0], points[0][1]);
      g.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
      g.stroke();
    });
    g.globalAlpha = .52;
    for (let r = 1; r <= 4; r++) {
      g.lineWidth = Math.max(2, s * .004);
      g.beginPath();
      g.ellipse(cx, cy + s*.02, s*(.08+r*.014), s*(.18+r*.01), 0, 0, Math.PI*2);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  function sampleCanvas(g, w, h, step) {
    const data = g.getImageData(0, 0, w, h).data;
    const points = [];
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        if (data[(y * w + x) * 4 + 3] > 80 && Math.random() > .22) points.push({ x, y });
      }
    }
    return points;
  }

  function setTargets(name, immediate = false) {
    activeShape = name;
    if (OUTLINE_SOURCES[name]) {
      setImageTargets(name, immediate);
      return;
    }
    imageRect = null;
    if (particles.length !== (width < 700 ? 1150 : 2250)) makeParticles();
    const shape = makeShape(name);
    const left = width < 760 ? width * .18 : width * .42;
    const top = height * .14;
    const sx = (width - left) / targetCanvas.width * .87;
    const sy = height * .72 / targetCanvas.height;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const pt = shape[(i * 17 + Math.floor(i / Math.max(1, shape.length))) % shape.length] || { x: targetCanvas.width / 2, y: targetCanvas.height / 2 };
      p.tx = left + pt.x * sx + (Math.random() - .5) * 2.6;
      p.ty = top + pt.y * sy + (Math.random() - .5) * 2.6;
      p.color = colors[i % colors.length];
      p.alpha = .75;
      p.size = .65 + Math.random() * .6;
      if (immediate) {
        p.x = p.tx + (Math.random() - .5) * 45;
        p.y = p.ty + (Math.random() - .5) * 45;
      }
    }
    transition = immediate ? 1 : 0;
  }

  function setImageTargets(name, immediate) {
    const image = outlineImages[name];
    if (!image) return;
    const mobile = width < 760;
    const area = mobile
      ? { x: width * .04, y: height * .16, w: width * .92, h: height * .52 }
      : { x: width * .36, y: height * .15, w: width * .60, h: height * .79 };
    const fit = Math.min(area.w / image.naturalWidth, area.h / image.naturalHeight);
    const w = image.naturalWidth * fit;
    const h = image.naturalHeight * fit;
    imageRect = { x: area.x + (area.w - w) / 2, y: area.y + (area.h - h) / 2, w, h };
    const sample = document.createElement("canvas");
    // Sample in screen space: equal spacing in both directions preserves anatomy.
    sample.width = Math.ceil(w);
    sample.height = Math.ceil(h);
    const g = sample.getContext("2d", { willReadFrequently: true });
    g.drawImage(image, 0, 0, sample.width, sample.height);
    const data = g.getImageData(0, 0, sample.width, sample.height).data;
    const step = mobile ? 1.9 : 2.15;
    const points = [];
    for (let y = 0; y < sample.height; y += step) {
      for (let x = 0; x < sample.width; x += step) {
        const px = Math.min(sample.width - 1, Math.max(0, Math.floor(x + (Math.random() - .5) * step * .65)));
        const py = Math.min(sample.height - 1, Math.max(0, Math.floor(y + (Math.random() - .5) * step * .65)));
        const k = (py * sample.width + px) * 4;
        const a = data[k + 3] / 255;
        const newModel = name === "SEE" || name === "HEAR" || name === "MOVE";
        if (a < (newModel ? .25 : .70)) continue;
        const l = (data[k] * .2126 + data[k + 1] * .7152 + data[k + 2] * .0722) / 255;
        if (!newModel && l < .065) continue;
        // Preserve shadows and source texture; modest cool highlights fit the scene.
        // Lift the dark waveform monotonically, retaining its tonal differences.
        const tone = value => name === "HEAR"
          ? 15 + 235 * Math.pow(value / 255, .52)
          : name === "SEE" ? 12 + 243 * Math.pow(value / 255, .85) : value;
        const blueTone = Math.pow(l, .52);
        const r = name === "HEAR" ? Math.round(24 + 88 * blueTone) : Math.round(tone(data[k]) * .90 + l * 12);
        const green = name === "HEAR" ? Math.round(112 + 123 * blueTone) : Math.round(tone(data[k + 1]) * .94 + l * 14);
        const b = name === "HEAR" ? Math.round(205 + 50 * blueTone) : Math.min(255, Math.round(tone(data[k + 2]) * .97 + l * 22));
        points.push({ x: imageRect.x + px, y: imageRect.y + py, color: `rgb(${r},${green},${b})`, l, a });
      }
    }
    const oldLength = particles.length;
    while (particles.length < points.length) {
      const p = new Particle(particles.length);
      const origin = particles[particles.length % Math.max(1, oldLength)];
      if (origin) { p.x = origin.x; p.y = origin.y; }
      particles.push(p);
    }
    particles.length = points.length;
    points.forEach((pt, i) => {
      const p = particles[i];
      p.tx = pt.x;
      p.ty = pt.y;
      p.color = pt.color;
      p.luminance = pt.l;
      p.alpha = .94 * pt.a;
      p.size = step * (.41 + Math.random() * .14);
      if (immediate || reducedMotion) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; }
    });
    if (name === "BODY") positionHotspots();
    transition = immediate ? 1 : 0;
  }

  const hotspotButtons = bodyHotspots.map((spot) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `body-hotspot body-hotspot--${spot.name.toLowerCase()}`;
    button.setAttribute("aria-label", `${spot.name} — ${spot.part}`);
    button.innerHTML = `<span>${spot.name}</span>`;
    button.hidden = true;
    button.addEventListener("pointerenter", () => selectSpot(spot));
    button.addEventListener("focus", () => selectSpot(spot));
    button.addEventListener("click", () => { selectSpot(spot); activateBodySpot(); });
    document.querySelector(".experience").append(button);
    return button;
  });

  function positionHotspots() {
    if (!imageRect) return;
    bodyHotspots.forEach((spot, i) => {
      const button = hotspotButtons[i];
      button.style.left = `${imageRect.x + spot.x * imageRect.w}px`;
      button.style.top = `${imageRect.y + spot.y * imageRect.h}px`;
      button.hidden = false;
    });
  }

  function selectSpot(spot) {
    hoveredHotspot = spot;
    bodyWord.textContent = spot ? spot.name : "MOVE CLOSER";
    document.querySelector(".body-hint").textContent = spot ? spot.part : "FIND A SENSE";
    cursor.classList.toggle("is-action", !!spot);
    cursorLabel.textContent = spot ? "SELECT" : "";
    hotspotButtons.forEach((button, i) => button.classList.toggle("is-active", bodyHotspots[i] === spot));
  }

  function changeSense(next, fromUser = false) {
    if (scene !== "senses" || next === currentSense) return;
    currentSense = (next + SENSES.length) % SENSES.length;
    word.classList.remove("is-changing");
    void word.offsetWidth;
    word.classList.add("is-changing");
    setTimeout(() => { word.textContent = SENSES[currentSense]; }, 285);
    index.textContent = `0${currentSense + 1} / 04`;
    navButtons.forEach((button, i) => button.classList.toggle("is-active", i === currentSense));
    burst = reducedMotion ? 0 : .25;
    clearTimeout(shapeTimer);
    shapeTimer = setTimeout(() => { if (scene === "senses") setTargets(SENSES[currentSense]); }, 180);
  }

  function enterBody() {
    if (scene !== "senses") return;
    scene = "assembling";
    clearTimeout(shapeTimer);
    burst = reducedMotion ? .3 : 2.8;
    flash.classList.remove("fire");
    void flash.offsetWidth;
    flash.classList.add("fire");
    intro.classList.add("is-hidden");
    nav.classList.add("is-hidden");
    cursor.classList.remove("is-action");
    setTimeout(() => {
      setTargets("BODY");
      burst = 0;
      scene = "body";
      bodyPanel.setAttribute("aria-hidden", "false");
      bodyPanel.classList.add("is-visible");
      stageTarget.setAttribute("aria-label", "Explore the body to find a sense");
    }, reducedMotion ? 50 : 850);
  }

  function updateBodyHover() {
    if (scene !== "body" || !imageRect) return;
    let match = null;
    let nearest = Infinity;
    for (const spot of bodyHotspots) {
      const x = imageRect.x + spot.x * imageRect.w;
      const y = imageRect.y + spot.y * imageRect.h;
      const distance = Math.hypot(pointer.tx - x, pointer.ty - y);
      if (distance < Math.max(24, imageRect.w * spot.radius) && distance < nearest) {
        match = spot;
        nearest = distance;
      }
    }
    if (match !== hoveredHotspot) {
      selectSpot(match);
      return;
      hoveredHotspot = match;
      cursor.classList.toggle("is-action", !!match);
      cursorLabel.textContent = match ? "SELECT" : "";
      if (match) {
        bodyWord.textContent = match.name;
        bodyWord.classList.remove("is-active");
        void bodyWord.offsetWidth;
        bodyWord.classList.add("is-active");
      } else {
        bodyWord.textContent = "MOVE CLOSER";
      }
    }
  }

  function activateBodySpot() {
    if (!hoveredHotspot) return;
    burst = .48;
    flash.classList.remove("fire");
    void flash.offsetWidth;
    flash.classList.add("fire");
    setTimeout(() => { burst = 0; }, 240);
  }

  function drawBackground(time) {
    const gradient = ctx.createRadialGradient(width * .66, height * .5, 0, width * .66, height * .5, Math.max(width, height) * .75);
    gradient.addColorStop(0, "#09202d");
    gradient.addColorStop(.24, "#06121b");
    gradient.addColorStop(.66, "#02070c");
    gradient.addColorStop(1, "#010307");
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const px = (pointer.x / width - .5) * 13;
    const py = (pointer.y / height - .5) * 13;
    for (const s of stars) {
      const twinkle = .6 + Math.sin(time * .001 * s.z + s.p) * .4;
      const x = (s.x + px * s.z + width) % width;
      const y = (s.y + py * s.z + height) % height;
      ctx.globalAlpha = s.a * twinkle;
      ctx.fillStyle = s.z > 1 ? "#a9ebff" : "#418aab";
      ctx.beginPath();
      ctx.arc(x, y, s.s * s.z, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHotspots(time) {
    return; // Labels are anchored to source-image coordinates; no outlined target rings.
    if (scene !== "body") return;
    const zoneLeft = width < 760 ? width * .18 : width * .42;
    const zoneWidth = (width - zoneLeft) * .87;
    const zoneTop = height * .14;
    const zoneHeight = height * .72;
    for (const spot of bodyHotspots) {
      const x = zoneLeft + spot.x * zoneWidth;
      const y = zoneTop + spot.y * zoneHeight;
      const active = hoveredHotspot === spot;
      const pulse = 1 + Math.sin(time * .0028 + spot.x * 9) * .18;
      ctx.globalAlpha = active ? .95 : .3;
      ctx.strokeStyle = "#9beaff";
      ctx.lineWidth = active ? 1.2 : .55;
      ctx.beginPath();
      ctx.arc(x, y, (active ? 15 : 8) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = active ? .8 : .35;
      ctx.fillStyle = "#dffaff";
      ctx.beginPath();
      ctx.arc(x, y, active ? 2.2 : 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(time) {
    const dt = Math.min(2.1, (time - lastTime) / 16.67 || 1);
    lastTime = time;
    pointer.x += (pointer.tx - pointer.x) * .16;
    pointer.y += (pointer.ty - pointer.y) * .16;
    transition = Math.min(1, transition + .028 * dt);
    burst *= Math.pow(.9, dt);
    drawBackground(time);
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    for (const p of particles) {
      p.step(time, dt);
      p.draw(time);
    }
    drawHotspots(time);
    ctx.restore();
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.tx = event.clientX;
    pointer.ty = event.clientY;
    pointer.active = true;
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    document.body.classList.add("has-pointer");
    updateBodyHover();
  }, { passive: true });
  window.addEventListener("pointerleave", () => {
    pointer.active = false;
    document.body.classList.remove("has-pointer");
  });

  window.addEventListener("wheel", (event) => {
    if (scene !== "senses") return;
    event.preventDefault();
    wheelDelta += event.deltaY;
    const now = performance.now();
    if (Math.abs(wheelDelta) >= 34 && now - lastWheelSwitch > 620) {
      changeSense(currentSense + (wheelDelta > 0 ? 1 : -1), true);
      wheelDelta = 0;
      lastWheelSwitch = now;
    }
  }, { passive: false });

  window.addEventListener("keydown", (event) => {
    if (scene !== "senses" || event.altKey || event.ctrlKey || event.metaKey) return;
    if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(event.key)) {
      event.preventDefault();
      changeSense(currentSense + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : -1), true);
    }
  });

  window.addEventListener("touchstart", (event) => {
    touchStartY = event.touches[0]?.clientY ?? null;
  }, { passive: true });

  window.addEventListener("touchend", (event) => {
    if (scene !== "senses" || touchStartY === null) return;
    const endY = event.changedTouches[0]?.clientY ?? touchStartY;
    const distance = touchStartY - endY;
    if (Math.abs(distance) > 44) changeSense(currentSense + (distance > 0 ? 1 : -1), true);
    touchStartY = null;
  }, { passive: true });

  stageTarget.addEventListener("pointerenter", () => {
    if (scene === "senses") {
      cursor.classList.add("is-action");
      cursorLabel.textContent = "CONFIRM";
    }
  });
  stageTarget.addEventListener("pointerleave", () => {
    if (scene === "senses") cursor.classList.remove("is-action");
  });
  stageTarget.addEventListener("click", () => scene === "senses" ? enterBody() : activateBodySpot());
  stageTarget.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      scene === "senses" ? enterBody() : activateBodySpot();
    }
  });

  navButtons.forEach((button, i) => button.addEventListener("click", () => changeSense(i, true)));
  navButtons[0].classList.add("is-active");

  soundToggle.addEventListener("click", () => {
    const on = soundToggle.getAttribute("aria-pressed") !== "true";
    soundToggle.setAttribute("aria-pressed", String(on));
    soundToggle.setAttribute("aria-label", on ? "Turn ambient sound off" : "Turn ambient sound on");
    soundLabel.textContent = on ? "SOUND ON" : "SOUND OFF";
    if (on) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ambient = ambient || new AudioContext();
      const osc = ambient.createOscillator();
      const gain = ambient.createGain();
      const filter = ambient.createBiquadFilter();
      osc.type = "sine";
      osc.frequency.value = 68;
      filter.type = "lowpass";
      filter.frequency.value = 320;
      gain.gain.setValueAtTime(.0001, ambient.currentTime);
      gain.gain.exponentialRampToValueAtTime(.035, ambient.currentTime + 1.4);
      osc.connect(filter).connect(gain).connect(ambient.destination);
      osc.start();
      soundToggle._osc = osc;
      soundToggle._gain = gain;
    } else if (soundToggle._gain) {
      soundToggle._gain.gain.exponentialRampToValueAtTime(.0001, ambient.currentTime + .8);
      setTimeout(() => soundToggle._osc?.stop(), 900);
    }
  });

  Promise.all(Object.entries(OUTLINE_SOURCES).map(([name, src]) => new Promise((resolve) => {
    const image = new Image();
    image.onload = () => { outlineImages[name] = image; resolve(); };
    image.onerror = resolve;
    image.src = src;
  }))).then(() => {
    resize();
    requestAnimationFrame(loop);
  });
})();
