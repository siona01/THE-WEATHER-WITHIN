const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitForDissolve(element, seedOffset = 0) {
  const text = element.textContent;
  element.textContent = '';

  [...text].forEach((char, index) => {
    const span = document.createElement('span');
    span.className = 'dissolve-char';
    span.textContent = char === ' ' ? '\u00a0' : char;

    const seed = index * 37 + seedOffset * 71;
    const x = ((seed * 17) % 90) - 45;
    const y = -18 - ((seed * 29) % 42);
    const spin = ((seed * 13) % 22) - 11;
    span.style.setProperty('--drift-x', `${x}px`);
    span.style.setProperty('--drift-y', `${y}px`);
    span.style.setProperty('--spin', `${spin}deg`);
    span.style.setProperty('--rest-y', `${((seed * 7) % 7) - 3}px`);
    span.style.setProperty('--rest-spin', `${(((seed * 5) % 5) - 2) * 0.22}deg`);
    span.style.setProperty('--delay', `${(index % 9) * 22}ms`);
    element.appendChild(span);
  });
}

document.querySelectorAll('.eyebrow, .choice, .choice-hint').forEach(splitForDissolve);

function drawSnowflake(ctx, x, y, radius, rotation, color, alpha = 1, variant = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.65, radius * (variant === 2 ? 0.1 : 0.13));
  ctx.lineCap = 'round';
  const branchLevels = variant === 1 ? [0.68] : variant === 2 ? [0.42, 0.72] : [0.56];
  const branchLength = radius * (variant === 1 ? 0.2 : variant === 2 ? 0.19 : 0.28);
  const branchAngle = variant === 2 ? 0.58 : 0.7;
  ctx.beginPath();
  for (let arm = 0; arm < 6; arm += 1) {
    const angle = arm * Math.PI / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * radius, sin * radius);

    for (const level of branchLevels) {
      const branch = radius * level;
      const bx = cos * branch;
      const by = sin * branch;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(angle + branchAngle) * branchLength, by + Math.sin(angle + branchAngle) * branchLength);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(angle - branchAngle) * branchLength, by + Math.sin(angle - branchAngle) * branchLength);
    }
  }
  ctx.stroke();
  if (variant === 1 && radius > 4.5) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

class WordSnowEmitter {
  constructor(canvas, buttons) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.buttons = buttons;
    this.flakes = [];
    this.activeButton = null;
    this.lastEmission = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.resize();
    this.bind();
    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  bind() {
    window.addEventListener('resize', () => this.resize(), { passive: true });
    this.buttons.forEach((button) => {
      button.addEventListener('pointerenter', () => {
        this.activeButton = button;
        this.emit(button, 12, 1.45);
      });
      button.addEventListener('pointerleave', () => {
        if (this.activeButton === button) this.activeButton = null;
      });
      button.addEventListener('click', () => this.emit(button, 24, 2.2));
    });
  }

  emit(button, count, force = 1) {
    const rect = button.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let index = 0; index < count; index += 1) {
      const x = rect.left + rect.width * (0.08 + Math.random() * 0.84);
      const y = rect.top + rect.height * (0.22 + Math.random() * 0.56);
      const angle = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 1.2;
      const speed = (0.35 + Math.random() * 0.8) * force;
      this.flakes.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.18,
        radius: 2.8 + Math.random() * 5.4,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.035,
        variant: Math.floor(Math.random() * 3),
        color: (() => {
          const gray = 48 + Math.floor(Math.random() * 74);
          return `rgb(${gray}, ${gray}, ${gray})`;
        })(),
        opacity: 0.38 + Math.random() * 0.34,
        life: 1,
        decay: 0.008 + Math.random() * 0.008
      });
    }
    if (this.flakes.length > 110) this.flakes.splice(0, this.flakes.length - 110);
  }

  animate(timestamp = 0) {
    if (this.activeButton && timestamp - this.lastEmission > 130) {
      this.emit(this.activeButton, 2, 0.75);
      this.lastEmission = timestamp;
    }
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.flakes = this.flakes.filter((flake) => flake.life > 0);
    for (const flake of this.flakes) {
      flake.x += flake.vx;
      flake.y += flake.vy;
      flake.vx *= 0.992;
      flake.vy += 0.006;
      flake.rotation += flake.spin;
      flake.life -= flake.decay;
      drawSnowflake(
        this.ctx,
        flake.x,
        flake.y,
        flake.radius,
        flake.rotation,
        flake.color,
        Math.max(0, flake.life) * flake.opacity,
        flake.variant
      );
    }
    requestAnimationFrame((time) => this.animate(time));
  }
}

if (!reducedMotion) {
  new WordSnowEmitter(document.querySelector('.word-snow'), [...document.querySelectorAll('.choice')]);
}

const questionScreen = document.querySelector('.question-screen');
const galleryScreen = document.querySelector('.gallery-screen');
const selectedAnswer = document.querySelector('.selected-answer');
let hasAnswered = false;

document.querySelectorAll('.choice').forEach((button) => {
  button.addEventListener('click', () => {
    if (hasAnswered) return;
    hasAnswered = true;
    selectedAnswer.textContent = `SHAPED BY ${button.dataset.choice}`;
    questionScreen.classList.add('is-dissolving');

    window.setTimeout(() => {
      galleryScreen.classList.add('is-visible');
      galleryScreen.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'auto';
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, reducedMotion ? 20 : 560);

    window.setTimeout(() => questionScreen.classList.add('is-gone'), reducedMotion ? 30 : 1250);
  });
});

class ParticleImage {
  constructor(stage) {
    this.stage = stage;
    this.canvas = stage.querySelector('canvas');
    this.image = stage.querySelector('img');
    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.particles = [];
    this.resolveTarget = reducedMotion ? 1 : 0;
    this.resolve = this.resolveTarget;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.init();
  }

  init() {
    if (!this.ctx) return;
    const setup = () => {
      this.resize();
      this.stage.classList.add('is-ready');
      this.bindEvents();
      this.animate();
    };
    if (this.image.complete) setup();
    else this.image.addEventListener('load', setup, { once: true });
  }

  resize() {
    const rect = this.stage.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.createParticles();
  }

  createParticles() {
    const sample = document.createElement('canvas');
    sample.width = Math.max(1, Math.round(this.width));
    sample.height = Math.max(1, Math.round(this.height));
    const sampleCtx = sample.getContext('2d', { willReadFrequently: true });
    const scale = Math.max(this.width / this.image.naturalWidth, this.height / this.image.naturalHeight);
    const drawWidth = this.image.naturalWidth * scale;
    const drawHeight = this.image.naturalHeight * scale;
    sampleCtx.drawImage(this.image, (this.width - drawWidth) / 2, (this.height - drawHeight) / 2, drawWidth, drawHeight);
    const pixels = sampleCtx.getImageData(0, 0, sample.width, sample.height).data;
    const gap = this.width < 320 ? 32 : 36;
    const spreadX = this.width * 0.24;
    const spreadY = this.height * 0.16;
    this.particles = [];

    for (let y = gap / 2; y < this.height; y += gap) {
      for (let x = gap / 2; x < this.width; x += gap) {
        const pixelX = Math.min(sample.width - 1, Math.floor(x));
        const pixelY = Math.min(sample.height - 1, Math.floor(y));
        const index = (pixelY * sample.width + pixelX) * 4;
        const alpha = pixels[index + 3] / 255;
        if (alpha < 0.1) continue;
        const seed = Math.sin((x + 17) * 12.9898 + (y + 31) * 78.233) * 43758.5453;
        const randomA = seed - Math.floor(seed);
        const randomBSeed = Math.sin((x + 67) * 39.3468 + (y + 11) * 21.135) * 24634.6345;
        const randomB = randomBSeed - Math.floor(randomBSeed);
        const randomCSeed = Math.sin((x + 91) * 18.173 + (y + 43) * 57.583) * 31541.217;
        const randomC = randomCSeed - Math.floor(randomCSeed);
        const luminance = Math.round(
          pixels[index] * 0.299 +
          pixels[index + 1] * 0.587 +
          pixels[index + 2] * 0.114
        );
        this.particles.push({
          homeX: x,
          homeY: y,
          scatterX: x + (randomA - 0.5) * spreadX * 2,
          scatterY: y + (randomB - 0.5) * spreadY * 2,
          size: gap * (0.16 + randomA * 0.2),
          phase: randomB * Math.PI * 2,
          rotation: randomA * Math.PI,
          spin: (randomB - 0.5) * 0.008,
          variant: Math.floor(randomC * 3),
          color: (() => {
            const gray = Math.max(32, Math.min(198, Math.round(luminance + (randomC - 0.5) * 54)));
            return `rgb(${gray}, ${gray}, ${gray})`;
          })(),
          alpha: 0.24 + randomB * 0.38
        });
      }
    }
  }

  bindEvents() {
    window.addEventListener('pointermove', (event) => {
      const rect = this.stage.getBoundingClientRect();
      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      const distance = Math.hypot(dx, dy);
      this.resolveTarget = Math.max(0, Math.min(1, 1 - distance / 150));
    }, { passive: true });
    this.stage.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') this.resolveTarget = 0;
    });
    this.stage.addEventListener('pointerdown', () => {
      this.resolveTarget = 1;
    });
    window.addEventListener('resize', () => this.resize(), { passive: true });
  }

  animate() {
    this.resolve += (this.resolveTarget - this.resolve) * 0.085;
    const eased = 1 - Math.pow(1 - this.resolve, 3);
    const now = performance.now() * 0.001;
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (const particle of this.particles) {
      const drift = (1 - eased) * Math.sin(now * 0.65 + particle.phase) * 3.8;
      const x = particle.scatterX + (particle.homeX - particle.scatterX) * eased + drift;
      const y = particle.scatterY + (particle.homeY - particle.scatterY) * eased + drift * 0.65;
      const size = particle.size + eased * 0.7;
      particle.rotation += particle.spin * (1 - eased);
      drawSnowflake(
        this.ctx,
        x,
        y,
        size,
        particle.rotation,
        particle.color,
        particle.alpha * (1 - eased * 0.35),
        particle.variant
      );
    }

    const imageOpacity = Math.pow(this.resolve, 2.4);
    this.image.style.opacity = imageOpacity.toFixed(3);
    this.canvas.style.opacity = (1 - imageOpacity * 0.94).toFixed(3);
    this.frame = requestAnimationFrame(() => this.animate());
  }
}

document.querySelectorAll('.image-stage').forEach((stage) => new ParticleImage(stage));
