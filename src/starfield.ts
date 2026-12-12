interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
  depth: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  color: string;
}

interface ClickSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'dot' | 'diamond';
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

const STAR_PALETTE = ['#e0f2fe', '#38e8ff', '#c084fc', '#f472b6', '#6ee7b7', '#ffffff'];
const SPARK_PALETTE = ['#38e8ff', '#a855f7', '#f472b6', '#34d399', '#fef08a'];

/**
 * Full-viewport interactive cyberpunk starfield canvas:
 * - Multi-depth drifting stars with soft twinkle
 * - Mouse proximity constellation threads & subtle halo
 * - Occasional shooting stars streaking across the sky
 * - Click-anywhere neon shockwave ripple + starlight spark burst
 */
export class CyberStarfieldEngine {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private fxCanvas: HTMLCanvasElement;
  private fxCtx: CanvasRenderingContext2D;
  private width = window.innerWidth;
  private height = window.innerHeight;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);

  private stars: Star[] = [];
  private shootingStars: ShootingStar[] = [];
  private sparks: ClickSpark[] = [];
  private ripples: ClickRipple[] = [];

  private mouseX = -9999;
  private mouseY = -9999;
  private scrollY = window.scrollY;
  private enabled = true;
  private disposed = false;
  private rafId = 0;
  private lastTime = performance.now();
  private nextMeteorDelay = 2.8;

  private boundResize: () => void;
  private boundMove: (e: PointerEvent) => void;
  private boundLeave: () => void;
  private boundDown: (e: PointerEvent) => void;
  private boundScroll: () => void;

  constructor(bgCanvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    this.fxCanvas = fxCanvas;
    const bgCtx = bgCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!bgCtx || !fxCtx) {
      throw new Error('2D context unavailable');
    }
    this.bgCtx = bgCtx;
    this.fxCtx = fxCtx;

    this.resize();
    this.seedStars();

    this.boundResize = () => {
      this.resize();
      this.seedStars();
    };
    this.boundMove = (e: PointerEvent) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    };
    this.boundLeave = () => {
      this.mouseX = -9999;
      this.mouseY = -9999;
    };
    this.boundDown = (e: PointerEvent) => {
      if (!this.enabled) return;
      this.spawnClickBurst(e.clientX, e.clientY);
    };
    this.boundScroll = () => {
      this.scrollY = window.scrollY;
    };

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('pointermove', this.boundMove, { passive: true });
    window.addEventListener('pointerleave', this.boundLeave);
    window.addEventListener('pointerdown', this.boundDown, { passive: true });
    window.addEventListener('scroll', this.boundScroll, { passive: true });

    // Seed one graceful initial meteor so visitors immediately feel the living sky
    this.spawnShootingStar(true);
    this.loop(performance.now());
  }

  public setEnabled(on: boolean): void {
    this.enabled = on;
    this.bgCanvas.style.opacity = on ? '1' : '0.22';
    this.fxCanvas.style.opacity = on ? '1' : '0';
  }

  public spawnClickBurst(x: number, y: number): void {
    const primary = SPARK_PALETTE[Math.floor(Math.random() * SPARK_PALETTE.length)];
    const secondary = SPARK_PALETTE[(SPARK_PALETTE.indexOf(primary) + 1) % SPARK_PALETTE.length];

    // Two layered neon shockwave rings
    this.ripples.push({
      x,
      y,
      radius: 4,
      maxRadius: 64,
      life: 0,
      maxLife: 0.55,
      color: primary,
    });
    this.ripples.push({
      x,
      y,
      radius: 2,
      maxRadius: 36,
      life: 0,
      maxLife: 0.42,
      color: secondary,
    });

    // 18 crisp starlight sparks radiating outward
    const count = 18;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 70 + Math.random() * 175;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 1.6 + Math.random() * 2.6,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        color: SPARK_PALETTE[i % SPARK_PALETTE.length],
        shape: i % 3 === 0 ? 'diamond' : 'dot',
      });
    }
  }

  private resize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const [c, context] of [
      [this.bgCanvas, this.bgCtx],
      [this.fxCanvas, this.fxCtx],
    ] as const) {
      c.width = Math.floor(this.width * this.dpr);
      c.height = Math.floor(this.height * this.dpr);
      c.style.width = `${this.width}px`;
      c.style.height = `${this.height}px`;
      context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  private seedStars(): void {
    const area = this.width * this.height;
    const count = Math.min(135, Math.max(58, Math.floor(area / 12000)));
    this.stars = [];
    for (let i = 0; i < count; i++) {
      const depth = 0.35 + Math.random() * 0.95;
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 14 * depth,
        vy: (-4 - Math.random() * 11) * depth,
        radius: (0.7 + Math.random() * 1.75) * depth,
        alpha: 0.38 + Math.random() * 0.56,
        twinkleSpeed: 1.1 + Math.random() * 2.4,
        twinklePhase: Math.random() * Math.PI * 2,
        color: STAR_PALETTE[i % STAR_PALETTE.length],
        depth,
      });
    }
  }

  private spawnShootingStar(gentle = false): void {
    const startX = this.width * (0.2 + Math.random() * 0.78);
    const startY = this.height * (0.04 + Math.random() * 0.32);
    const speed = gentle ? 480 : 620 + Math.random() * 320;
    const angle = Math.PI * (0.72 + Math.random() * 0.14); // down-left streak
    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 75 + Math.random() * 85,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.45,
      color: Math.random() > 0.45 ? '#38e8ff' : '#e879f9',
    });
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const ctx = this.bgCtx;
    const fx = this.fxCtx;
    ctx.clearRect(0, 0, this.width, this.height);
    fx.clearRect(0, 0, this.width, this.height);

    if (!this.enabled) {
      // Static calm starfield when user toggles FX off
      for (const s of this.stars) {
        ctx.globalAlpha = s.alpha * 0.5;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return;
    }

    const t = now * 0.001;

    // 1. Update & draw drifting twinkling stars
    const activeCoords: { x: number; y: number; color: string }[] = [];
    for (const s of this.stars) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (s.x < -12) s.x = this.width + 12;
      if (s.x > this.width + 12) s.x = -12;
      if (s.y < -12) s.y = this.height + 12;
      if (s.y > this.height + 12) s.y = -12;

      const drawY = ((s.y - this.scrollY * 0.08 * s.depth) % this.height + this.height) % this.height;
      const twinkle = 0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
      const alpha = s.alpha * twinkle;

      // Subtle glow halo for larger stars
      if (s.radius > 1.45) {
        ctx.globalAlpha = alpha * 0.28;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, drawY, s.radius * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, drawY, s.radius, 0, Math.PI * 2);
      ctx.fill();

      // Track stars near cursor for constellation filaments
      const dx = this.mouseX - s.x;
      const dy = this.mouseY - drawY;
      if (dx * dx + dy * dy < 165 * 165) {
        activeCoords.push({ x: s.x, y: drawY, color: s.color });
      }
    }

    // 2. Cursor constellation web + soft cyber aura
    if (this.mouseX > 0 && this.mouseY > 0) {
      const aura = ctx.createRadialGradient(this.mouseX, this.mouseY, 0, this.mouseX, this.mouseY, 150);
      aura.addColorStop(0, 'rgba(56, 232, 255, 0.09)');
      aura.addColorStop(0.55, 'rgba(168, 85, 247, 0.04)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(this.mouseX, this.mouseY, 150, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 1;
      for (let i = 0; i < activeCoords.length; i++) {
        const a = activeCoords[i];
        const distCursor = Math.hypot(this.mouseX - a.x, this.mouseY - a.y);
        ctx.strokeStyle = `rgba(56, 232, 255, ${(1 - distCursor / 165) * 0.36})`;
        ctx.beginPath();
        ctx.moveTo(this.mouseX, this.mouseY);
        ctx.lineTo(a.x, a.y);
        ctx.stroke();

        for (let j = i + 1; j < activeCoords.length; j++) {
          const b = activeCoords[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 105) {
            ctx.strokeStyle = `rgba(192, 132, 252, ${(1 - d / 105) * 0.25})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }

    // 3. Occasional shooting stars
    this.nextMeteorDelay -= dt;
    if (this.nextMeteorDelay <= 0) {
      this.spawnShootingStar();
      this.nextMeteorDelay = 3.2 + Math.random() * 4.5;
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const m = this.shootingStars[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) {
        this.shootingStars.splice(i, 1);
        continue;
      }
      const progress = m.life / m.maxLife;
      const fade = Math.sin(progress * Math.PI);
      const norm = Math.hypot(m.vx, m.vy) || 1;
      const tailX = m.x - (m.vx / norm) * m.length;
      const tailY = m.y - (m.vy / norm) * m.length;

      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, m.color);
      grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.globalAlpha = fade * 0.85;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Click ripples (foreground layer so clicks shine right above cards!)
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.ripples.splice(i, 1);
        continue;
      }
      const p = r.life / r.maxLife;
      const easeOut = 1 - Math.pow(1 - p, 3);
      r.radius = 4 + (r.maxRadius - 4) * easeOut;
      fx.globalAlpha = (1 - p) * 0.85;
      fx.strokeStyle = r.color;
      fx.lineWidth = 2.2 * (1 - p) + 0.6;
      fx.beginPath();
      fx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      fx.stroke();
    }

    // 5. Click sparks (foreground neon micro-stars)
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vx *= Math.pow(0.08, dt);
      sp.vy = sp.vy * Math.pow(0.08, dt) + 120 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;

      const p = sp.life / sp.maxLife;
      const alpha = 1 - p;
      const s = sp.size * (1 - p * 0.4);
      fx.globalAlpha = alpha;
      fx.fillStyle = sp.color;

      if (sp.shape === 'diamond') {
        fx.beginPath();
        fx.moveTo(sp.x, sp.y - s * 1.7);
        fx.lineTo(sp.x + s * 1.15, sp.y);
        fx.lineTo(sp.x, sp.y + s * 1.7);
        fx.lineTo(sp.x - s * 1.15, sp.y);
        fx.closePath();
        fx.fill();
      } else {
        fx.beginPath();
        fx.arc(sp.x, sp.y, s, 0, Math.PI * 2);
        fx.fill();
      }
    }

    ctx.globalAlpha = 1;
    fx.globalAlpha = 1;
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('pointermove', this.boundMove);
    window.removeEventListener('pointerleave', this.boundLeave);
    window.removeEventListener('pointerdown', this.boundDown);
    window.removeEventListener('scroll', this.boundScroll);
  }
}
