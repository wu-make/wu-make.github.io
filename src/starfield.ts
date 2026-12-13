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

interface HoloRing {
  xRatio: number;
  yRatio: number;
  radius: number;
  rot: number;
  speed: number;
  driftPhase: number;
  color: string;
  segments: number;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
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
 * Rich multi-layer cyberpunk live-wallpaper engine (60 FPS Canvas 2D):
 * Background layer:
 *   1. Flowing luminous cyberpunk aurora / neon energy waves
 *   2. Forward-scrolling 3D perspective synthwave horizon grid
 *   3. Slowly rotating holographic HUD rings & floating hex beacons
 *   4. Multi-depth twinkling starfield + shooting meteors + cursor constellations
 * Foreground layer (pointer-events: none):
 *   5. Silky neon mouse-trail stardust sparks
 *   6. Click-anywhere double shockwave rings + diamond starlight bursts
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
  private holoRings: HoloRing[] = [];
  private trails: TrailParticle[] = [];
  private sparks: ClickSpark[] = [];
  private ripples: ClickRipple[] = [];

  private mouseX = -9999;
  private mouseY = -9999;
  private lastTrailX = -9999;
  private lastTrailY = -9999;
  private scrollY = window.scrollY;
  private enabled = true;
  private disposed = false;
  private rafId = 0;
  private lastTime = performance.now();
  private nextMeteorDelay = 2.0;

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
    this.seedScene();

    this.boundResize = () => {
      this.resize();
      this.seedScene();
    };
    this.boundMove = (e: PointerEvent) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      if (!this.enabled) return;
      const dist = Math.hypot(e.clientX - this.lastTrailX, e.clientY - this.lastTrailY);
      if (dist > 14) {
        this.lastTrailX = e.clientX;
        this.lastTrailY = e.clientY;
        this.spawnTrailSpark(e.clientX, e.clientY);
      }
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

    this.spawnShootingStar(true);
    this.loop(performance.now());
  }

  public setEnabled(on: boolean): void {
    this.enabled = on;
    this.bgCanvas.style.opacity = on ? '1' : '0.26';
    this.fxCanvas.style.opacity = on ? '1' : '0';
  }

  public spawnClickBurst(x: number, y: number): void {
    const primary = SPARK_PALETTE[Math.floor(Math.random() * SPARK_PALETTE.length)];
    const secondary = SPARK_PALETTE[(SPARK_PALETTE.indexOf(primary) + 1) % SPARK_PALETTE.length];

    this.ripples.push({
      x,
      y,
      radius: 4,
      maxRadius: 72,
      life: 0,
      maxLife: 0.58,
      color: primary,
    });
    this.ripples.push({
      x,
      y,
      radius: 2,
      maxRadius: 40,
      life: 0,
      maxLife: 0.44,
      color: secondary,
    });

    const count = 20;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 75 + Math.random() * 190;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 24,
        size: 1.8 + Math.random() * 2.8,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.42,
        color: SPARK_PALETTE[i % SPARK_PALETTE.length],
        shape: i % 2 === 0 ? 'diamond' : 'dot',
      });
    }
  }

  private spawnTrailSpark(x: number, y: number): void {
    if (this.trails.length > 48) return;
    this.trails.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 26,
      vy: (Math.random() - 0.5) * 26 - 10,
      size: 1.4 + Math.random() * 1.8,
      life: 0,
      maxLife: 0.42 + Math.random() * 0.25,
      color: SPARK_PALETTE[Math.floor(Math.random() * 3)],
    });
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

  private seedScene(): void {
    const area = this.width * this.height;
    const count = Math.min(145, Math.max(64, Math.floor(area / 10800)));
    this.stars = [];
    for (let i = 0; i < count; i++) {
      const depth = 0.35 + Math.random() * 0.95;
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 15 * depth,
        vy: (-5 - Math.random() * 12) * depth,
        radius: (0.75 + Math.random() * 1.85) * depth,
        alpha: 0.42 + Math.random() * 0.54,
        twinkleSpeed: 1.2 + Math.random() * 2.5,
        twinklePhase: Math.random() * Math.PI * 2,
        color: STAR_PALETTE[i % STAR_PALETTE.length],
        depth,
      });
    }

    // Floating sci-fi holographic telemetry rings in the background
    const minDim = Math.min(this.width, this.height);
    this.holoRings = [
      {
        xRatio: 0.14,
        yRatio: 0.28,
        radius: Math.max(85, minDim * 0.14),
        rot: 0,
        speed: 0.18,
        driftPhase: 0.2,
        color: '#38e8ff',
        segments: 3,
      },
      {
        xRatio: 0.86,
        yRatio: 0.22,
        radius: Math.max(105, minDim * 0.18),
        rot: 1.4,
        speed: -0.14,
        driftPhase: 1.9,
        color: '#c084fc',
        segments: 4,
      },
      {
        xRatio: 0.78,
        yRatio: 0.72,
        radius: Math.max(76, minDim * 0.12),
        rot: 2.6,
        speed: 0.22,
        driftPhase: 3.4,
        color: '#f472b6',
        segments: 3,
      },
    ];
  }

  private spawnShootingStar(gentle = false): void {
    const startX = this.width * (0.22 + Math.random() * 0.75);
    const startY = this.height * (0.04 + Math.random() * 0.34);
    const speed = gentle ? 520 : 640 + Math.random() * 340;
    const angle = Math.PI * (0.72 + Math.random() * 0.14);
    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 85 + Math.random() * 95,
      life: 0,
      maxLife: 0.68 + Math.random() * 0.45,
      color: Math.random() > 0.45 ? '#38e8ff' : '#f472b6',
    });
  }

  /**
   * Layer 1: Smooth animated cyberpunk aurora / flowing energy ribbons.
   */
  private drawAuroraWaves(ctx: CanvasRenderingContext2D, t: number): void {
    const waves = [
      {
        yBase: this.height * 0.34,
        amp: 48,
        freq: 0.0024,
        speed: 0.55,
        colorA: 'rgba(56, 232, 255, 0.16)',
        colorB: 'rgba(168, 85, 247, 0.11)',
        stroke: 'rgba(56, 232, 255, 0.38)',
      },
      {
        yBase: this.height * 0.52,
        amp: 58,
        freq: 0.0019,
        speed: -0.42,
        colorA: 'rgba(192, 132, 252, 0.15)',
        colorB: 'rgba(244, 114, 182, 0.09)',
        stroke: 'rgba(192, 132, 252, 0.34)',
      },
      {
        yBase: this.height * 0.68,
        amp: 40,
        freq: 0.0028,
        speed: 0.36,
        colorA: 'rgba(244, 114, 182, 0.11)',
        colorB: 'rgba(52, 211, 153, 0.08)',
        stroke: 'rgba(244, 114, 182, 0.28)',
      },
    ];

    const mouseShiftY = this.mouseY > 0 ? ((this.mouseY / this.height) - 0.5) * 28 : 0;

    for (let wIdx = 0; wIdx < waves.length; wIdx++) {
      const w = waves[wIdx];
      const step = Math.max(24, Math.floor(this.width / 46));
      ctx.beginPath();

      let firstX = 0;
      let firstY = w.yBase;
      for (let x = -step; x <= this.width + step; x += step) {
        const y =
          w.yBase +
          mouseShiftY * (0.4 + wIdx * 0.25) +
          Math.sin(x * w.freq + t * w.speed + wIdx * 1.7) * w.amp +
          Math.cos(x * w.freq * 1.8 - t * w.speed * 0.7) * (w.amp * 0.38);
        if (x === -step) {
          firstX = x;
          firstY = y;
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      // Luminous top crest ribbon stroke
      ctx.strokeStyle = w.stroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Soft downward aurora curtain fill
      ctx.lineTo(this.width + step, w.yBase + 220);
      ctx.lineTo(firstX, w.yBase + 220);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, firstY - w.amp, 0, w.yBase + 210);
      grad.addColorStop(0, w.colorA);
      grad.addColorStop(0.55, w.colorB);
      grad.addColorStop(1, 'rgba(6, 9, 24, 0)');
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  /**
   * Layer 2: Forward-scrolling 3D perspective cyberpunk synthwave horizon grid.
   */
  private drawCyberGrid(ctx: CanvasRenderingContext2D, t: number): void {
    const horizonY = this.height * 0.64;
    const gridHeight = this.height - horizonY;
    if (gridHeight < 120) return;

    const vanishX =
      this.width * 0.5 + (this.mouseX > 0 ? ((this.mouseX / this.width) - 0.5) * 70 : 0);

    // Subtle horizon glow line
    const hGlow = ctx.createLinearGradient(0, horizonY - 22, 0, horizonY + 48);
    hGlow.addColorStop(0, 'rgba(56, 232, 255, 0)');
    hGlow.addColorStop(0.45, 'rgba(56, 232, 255, 0.14)');
    hGlow.addColorStop(0.65, 'rgba(192, 132, 252, 0.11)');
    hGlow.addColorStop(1, 'rgba(6, 9, 24, 0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, horizonY - 22, this.width, 70);

    // Perspective vertical rays
    const numCols = 18;
    ctx.lineWidth = 1;
    for (let i = -numCols; i <= numCols; i++) {
      const ratio = i / numCols;
      const bottomX = vanishX + ratio * this.width * 1.45;
      const fade = Math.max(0.05, 0.24 * (1 - Math.abs(ratio) * 0.72));
      const grad = ctx.createLinearGradient(vanishX, horizonY, bottomX, this.height);
      grad.addColorStop(0, 'rgba(56, 232, 255, 0.02)');
      grad.addColorStop(0.45, `rgba(56, 232, 255, ${fade})`);
      grad.addColorStop(1, `rgba(192, 132, 252, ${fade * 1.2})`);
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(vanishX + ratio * 18, horizonY);
      ctx.lineTo(bottomX, this.height);
      ctx.stroke();
    }

    // Forward-moving horizontal scan bars (quadratic spacing for true 3D depth)
    const numRows = 11;
    const speedOffset = (t * 0.42) % 1;
    for (let r = 0; r < numRows; r++) {
      const z = (r + speedOffset) / numRows;
      const y = horizonY + z * z * gridHeight;
      const alpha = Math.min(0.32, z * 0.34);
      ctx.strokeStyle = r % 3 === 0 ? `rgba(244, 114, 182, ${alpha * 0.85})` : `rgba(56, 232, 255, ${alpha})`;
      ctx.lineWidth = 0.8 + z * 0.7;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }
  }

  /**
   * Layer 3: Slowly rotating sci-fi holographic HUD rings & geometric beacons.
   */
  private drawHoloRings(ctx: CanvasRenderingContext2D, t: number, dt: number): void {
    for (const ring of this.holoRings) {
      ring.rot += ring.speed * dt;
      const cx = ring.xRatio * this.width + Math.sin(t * 0.4 + ring.driftPhase) * 18;
      const cy = ring.yRatio * this.height + Math.cos(t * 0.35 + ring.driftPhase) * 14;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ring.rot);

      // Outer segmented arcs
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1.4;
      const arcSpan = (Math.PI * 2) / ring.segments;
      for (let s = 0; s < ring.segments; s++) {
        ctx.beginPath();
        ctx.arc(0, 0, ring.radius, s * arcSpan, s * arcSpan + arcSpan * 0.62);
        ctx.stroke();
      }

      // Inner counter-rotating dashed telemetry ring
      ctx.rotate(-ring.rot * 2.1);
      ctx.globalAlpha = 0.16;
      ctx.setLineDash([4, 8]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Subtle glowing center reticle
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = ring.color;
      ctx.fill();

      ctx.restore();
    }
    ctx.globalAlpha = 1;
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
      for (const s of this.stars) {
        ctx.globalAlpha = s.alpha * 0.45;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return;
    }

    const t = now * 0.001;

    // 1. Dynamic animated cyberpunk wallpaper layers
    this.drawAuroraWaves(ctx, t);
    this.drawCyberGrid(ctx, t);
    this.drawHoloRings(ctx, t, dt);

    // 2. Drifting twinkling starfield
    const activeCoords: { x: number; y: number }[] = [];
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

      if (s.radius > 1.45) {
        ctx.globalAlpha = alpha * 0.32;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, drawY, s.radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, drawY, s.radius, 0, Math.PI * 2);
      ctx.fill();

      const dx = this.mouseX - s.x;
      const dy = this.mouseY - drawY;
      if (dx * dx + dy * dy < 170 * 170) {
        activeCoords.push({ x: s.x, y: drawY });
      }
    }

    // 3. Cursor constellation web + soft cyber aura
    if (this.mouseX > 0 && this.mouseY > 0) {
      const aura = ctx.createRadialGradient(this.mouseX, this.mouseY, 0, this.mouseX, this.mouseY, 160);
      aura.addColorStop(0, 'rgba(56, 232, 255, 0.12)');
      aura.addColorStop(0.55, 'rgba(192, 132, 252, 0.05)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(this.mouseX, this.mouseY, 160, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 1;
      for (let i = 0; i < activeCoords.length; i++) {
        const a = activeCoords[i];
        const distCursor = Math.hypot(this.mouseX - a.x, this.mouseY - a.y);
        ctx.strokeStyle = `rgba(56, 232, 255, ${(1 - distCursor / 170) * 0.42})`;
        ctx.beginPath();
        ctx.moveTo(this.mouseX, this.mouseY);
        ctx.lineTo(a.x, a.y);
        ctx.stroke();

        for (let j = i + 1; j < activeCoords.length; j++) {
          const b = activeCoords[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 110) {
            ctx.strokeStyle = `rgba(192, 132, 252, ${(1 - d / 110) * 0.28})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }

    // 4. Shooting meteors
    this.nextMeteorDelay -= dt;
    if (this.nextMeteorDelay <= 0) {
      this.spawnShootingStar();
      this.nextMeteorDelay = 2.6 + Math.random() * 3.8;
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
      const fade = Math.sin((m.life / m.maxLife) * Math.PI);
      const norm = Math.hypot(m.vx, m.vy) || 1;
      const tailX = m.x - (m.vx / norm) * m.length;
      const tailY = m.y - (m.vy / norm) * m.length;

      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, m.color);
      grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.globalAlpha = fade * 0.9;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Foreground mouse-trail glowing stardust
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const tr = this.trails[i];
      tr.life += dt;
      if (tr.life >= tr.maxLife) {
        this.trails.splice(i, 1);
        continue;
      }
      tr.x += tr.vx * dt;
      tr.y += tr.vy * dt;
      const p = tr.life / tr.maxLife;
      fx.globalAlpha = (1 - p) * 0.78;
      fx.fillStyle = tr.color;
      fx.beginPath();
      fx.arc(tr.x, tr.y, tr.size * (1 - p * 0.5), 0, Math.PI * 2);
      fx.fill();
    }

    // 6. Foreground click shockwave rings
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
      fx.globalAlpha = (1 - p) * 0.88;
      fx.strokeStyle = r.color;
      fx.lineWidth = 2.4 * (1 - p) + 0.6;
      fx.beginPath();
      fx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      fx.stroke();
    }

    // 7. Foreground click starlight bursts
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
