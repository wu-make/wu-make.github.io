import './styles.css';
import {
  AWARDS,
  COPY,
  FLAGSHIP_LABS,
  PROFILE,
  PROJECTS,
  PUBLICATIONS,
  RESEARCH_THREADS,
  TIMELINE,
  type BiText,
  type Lang,
} from './data';
import { CyberHologramStage, type HologramMode } from './heroScene';
import { CyberStarfieldEngine } from './starfield';

function detectLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang === 'en' || urlLang === 'zh') return urlLang;
  const saved = window.localStorage.getItem('wu-make-lang');
  if (saved === 'en' || saved === 'zh') return saved;
  return 'zh';
}

let lang: Lang = detectLang();
let fxEnabled = true;
let activeMode: HologramMode = 'rcm';
let starfield: CyberStarfieldEngine | null = null;
let hologram: CyberHologramStage | null = null;
let toastTimer: number | undefined;

// Typewriter animation state
let roleIdx = 0;
let charIdx = 0;
let deleting = false;
let typerTimer: number | undefined;

const t = (b: BiText): string => b[lang];

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

function showToast(msg: string): void {
  const el = byId('toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 2300);
}

async function copyClipboard(text: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(label);
  }
}

function attachCardSpotlights(): void {
  document.querySelectorAll<HTMLElement>('.glow-card').forEach((card) => {
    if (card.dataset.spotBound === '1') return;
    card.dataset.spotBound = '1';
    card.addEventListener('pointermove', (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

function restartTypewriter(): void {
  window.clearTimeout(typerTimer);
  roleIdx = 0;
  charIdx = 0;
  deleting = false;
  const el = byId('role-typer');

  const tick = () => {
    const list = PROFILE.roles[lang];
    const current = list[roleIdx % list.length];
    if (!deleting) {
      charIdx++;
      el.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        deleting = true;
        typerTimer = window.setTimeout(tick, 2100);
        return;
      }
      typerTimer = window.setTimeout(tick, lang === 'zh' ? 95 : 52);
    } else {
      charIdx--;
      el.textContent = current.slice(0, Math.max(0, charIdx));
      if (charIdx <= 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % list.length;
        typerTimer = window.setTimeout(tick, 320);
        return;
      }
      typerTimer = window.setTimeout(tick, 36);
    }
  };

  // Start immediately with the first full phrase visible so first paint is never blank
  const first = PROFILE.roles[lang][0];
  el.textContent = first;
  charIdx = first.length;
  deleting = true;
  typerTimer = window.setTimeout(tick, 3400);
}

function renderNavbar(): void {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title =
    lang === 'zh'
      ? '吴亚豪 · Yahao Wu — 自主手术机器人与具身智能'
      : 'Yahao Wu (吴亚豪) — Autonomous Surgical Robotics & Embodied AI';

  byId('brand-title').textContent = lang === 'zh' ? PROFILE.nameZh : PROFILE.nameEn;
  byId('brand-sub').textContent = lang === 'zh' ? PROFILE.nameEn : PROFILE.nameZh;

  const navCopy: Record<string, BiText> = COPY.nav;
  document.querySelectorAll<HTMLAnchorElement>('.nav-menu a[data-nav]').forEach((a) => {
    const key = a.dataset.nav;
    if (key && navCopy[key]) a.textContent = t(navCopy[key]);
  });

  const fxBtn = byId('fx-toggle');
  fxBtn.textContent = fxEnabled ? t(COPY.fx.on) : t(COPY.fx.off);
  fxBtn.setAttribute('aria-pressed', String(fxEnabled));

  document.querySelectorAll<HTMLSpanElement>('.lang-item').forEach((s) => {
    s.classList.toggle('is-active', s.dataset.lang === lang);
  });
}

function renderHero(): void {
  byId('hero-name').textContent = lang === 'zh' ? PROFILE.nameZh : PROFILE.nameEn;
  byId('hero-name-alt').textContent = lang === 'zh' ? PROFILE.nameEn : PROFILE.nameZh;
  byId('hero-school').textContent = `${t(PROFILE.school)} · ${t(PROFILE.advisor)}`;
  byId('hero-submeta').textContent = `${t(PROFILE.locationMeta)} · ${PROFILE.email}`;
  byId('hero-intro').textContent = t(PROFILE.intro);

  byId('btn-explore').textContent = `${t(COPY.hero.ctaExplore)} ↓`;
  byId('btn-launch-lab').textContent = `${t(COPY.hero.ctaLab)} ↗`;
  byId('btn-copy-email').textContent = t(COPY.hero.ctaEmail);
  byId('hero-tip').textContent = t(COPY.hero.clickTip);

  const modes: Record<HologramMode, BiText> = COPY.hero.modes;
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
    const m = btn.dataset.mode as HologramMode | undefined;
    if (m && modes[m]) {
      btn.textContent = t(modes[m]);
      btn.classList.toggle('is-active', m === activeMode);
    }
  });

  byId('hero-stats').innerHTML = PROFILE.stats
    .map(
      (s) => `
      <div class="stat-card glow-card">
        <span class="stat-val">${s.val}</span>
        <span class="stat-desc">${t(s.desc)}</span>
      </div>`,
    )
    .join('');
}

function renderVision(): void {
  byId('vision-title').textContent = t(COPY.sections.visionTitle);
  byId('vision-sub').textContent = t(COPY.sections.visionSub);

  byId('vision-flow').innerHTML = RESEARCH_THREADS.map(
    (item, idx) => `
    <article class="vision-card glow-card" data-accent="${item.accent}">
      <div class="vision-top">
        <span class="vision-step">STEP ${item.step}</span>
        ${idx < RESEARCH_THREADS.length - 1 ? '<span class="vision-arrow" aria-hidden="true">→</span>' : '<span class="vision-arrow" aria-hidden="true">✦</span>'}
      </div>
      <h3 class="vision-title">${t(item.title)}</h3>
      <p class="vision-sub">${t(item.subtitle)}</p>
      <p class="vision-detail">${t(item.detail)}</p>
      <div class="vision-proof">${t(item.proof)}</div>
    </article>`,
  ).join('');
}

function renderPublications(): void {
  byId('pub-title').textContent = t(COPY.sections.pubTitle);
  byId('pub-sub').textContent = t(COPY.sections.pubSub);

  const stack = byId('pub-stack');
  stack.innerHTML = PUBLICATIONS.map((p) => {
    const chipClass =
      p.accent === 'violet' ? 'chip-violet' : p.accent === 'pink' ? 'chip-pink' : 'chip-cyan';
    return `
    <article class="pub-card glow-card" data-accent="${p.accent}">
      <div class="pub-badges">
        <span class="chip ${chipClass}">${t(p.venue)}</span>
        <span class="chip chip-emerald">${t(p.roleBadge)}</span>
      </div>
      <h3 class="pub-title">${p.title}</h3>
      <p class="pub-authors">${p.authorsHtml}</p>
      <p class="pub-summary">${t(p.summary)}</p>

      <div class="metric-row">
        ${p.metrics
          .map(
            (m) => `
          <div class="metric-box">
            <span class="metric-num">${m.value}</span>
            <span class="metric-text">${t(m.label)}</span>
          </div>`,
          )
          .join('')}
      </div>

      <div class="pub-bottom">
        <div class="tag-group">
          ${p.tags.map((tg) => `<span class="tag">${tg}</span>`).join('')}
        </div>
        <div class="pub-btns">
          ${
            p.linkUrl && p.linkLabel
              ? `<a href="${p.linkUrl}" target="_blank" rel="noopener noreferrer" class="small-btn">${t(p.linkLabel)} ↗</a>`
              : ''
          }
          <button type="button" class="small-btn" data-bib-toggle="${p.id}">BibTeX</button>
          <button type="button" class="small-btn" data-bib-copy="${p.id}">${t(COPY.sections.copyBibtex)}</button>
        </div>
      </div>

      <pre class="bibtex-pre" id="bib-${p.id}">${p.bibtex}</pre>
    </article>`;
  }).join('');

  stack.querySelectorAll<HTMLButtonElement>('[data-bib-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = document.getElementById(`bib-${btn.dataset.bibToggle}`);
      box?.classList.toggle('is-open');
    });
  });

  stack.querySelectorAll<HTMLButtonElement>('[data-bib-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pub = PUBLICATIONS.find((item) => item.id === btn.dataset.bibCopy);
      if (pub) void copyClipboard(pub.bibtex, t(COPY.sections.copiedBibtex));
    });
  });
}

function renderTimeline(): void {
  byId('timeline-title').textContent = t(COPY.sections.timelineTitle);
  byId('timeline-sub').textContent = t(COPY.sections.timelineSub);

  byId('timeline-track').innerHTML = TIMELINE.map((item) => {
    const badgeClass =
      item.accent === 'emerald'
        ? 'chip-emerald'
        : item.accent === 'pink'
          ? 'chip-pink'
          : item.accent === 'violet'
            ? 'chip-violet'
            : 'chip-cyan';

    return `
    <div class="timeline-entry" data-accent="${item.accent}">
      <span class="timeline-dot" aria-hidden="true"></span>
      <article class="timeline-card glow-card">
        <div class="timeline-top">
          <div class="timeline-meta-left">
            <span class="timeline-period">${item.period}</span>
            <span class="timeline-cat">· ${t(item.category)}</span>
          </div>
          ${item.badge ? `<span class="chip ${badgeClass}">${t(item.badge)}</span>` : ''}
        </div>
        <h3 class="timeline-title">${t(item.title)}</h3>
        <p class="timeline-org">${t(item.org)}</p>
        <p class="timeline-summary">${t(item.summary)}</p>
        <div class="tag-group">
          ${item.tags.map((tg) => `<span class="tag">${tg}</span>`).join('')}
        </div>
      </article>
    </div>`;
  }).join('');
}

function renderLab(): void {
  byId('lab-title').textContent = t(COPY.sections.labTitle);
  byId('lab-sub').textContent = t(COPY.sections.labSub);
  byId('other-projects-title').textContent = t(COPY.sections.otherProjects);

  byId('flagship-grid').innerHTML = FLAGSHIP_LABS.map((lab) => {
    const badgeClass =
      lab.accent === 'violet' ? 'chip-violet' : lab.accent === 'pink' ? 'chip-pink' : 'chip-cyan';

    return `
    <article class="flagship-card glow-card" data-accent="${lab.accent}">
      <a href="${lab.demoUrl}" target="_blank" rel="noopener noreferrer" class="flagship-media" aria-label="${t(lab.name)}">
        <img src="${lab.image}" alt="${t(lab.name)}" class="flagship-img" loading="lazy" />
        <span class="flagship-live">● LIVE</span>
      </a>
      <div class="flagship-body">
        <div>
          <span class="chip ${badgeClass}">${t(lab.badge)}</span>
        </div>
        <h3 class="flagship-title">${t(lab.name)}</h3>
        <p class="flagship-sub">${t(lab.subtitle)}</p>
        <p class="flagship-summary">${t(lab.summary)}</p>
        <div class="tag-group">
          ${lab.tags.map((tg) => `<span class="tag">${tg}</span>`).join('')}
        </div>
        <div class="flagship-actions">
          <a href="${lab.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-neon">
            ${t(COPY.sections.labDemoBtn)} ↗
          </a>
          <a href="${lab.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-glass">
            ${t(COPY.sections.labCodeBtn)} ↗
          </a>
        </div>
      </div>
    </article>`;
  }).join('');

  byId('projects-grid').innerHTML = PROJECTS.map(
    (p) => `
    <article class="project-card glow-card">
      <div class="project-top">
        <span class="project-metric">${t(p.highlight)}</span>
        <div class="project-links">
          ${
            p.demoUrl
              ? `<a href="${p.demoUrl}" target="_blank" rel="noopener noreferrer" class="project-demo-link">${t(COPY.sections.labDemoBtn)} ↗</a>`
              : ''
          }
          ${
            p.repoUrl
              ? `<a href="${p.repoUrl}" target="_blank" rel="noopener noreferrer" class="project-link">GitHub ↗</a>`
              : ''
          }
          ${
            p.extraRepoUrl && p.extraRepoLabel
              ? `<a href="${p.extraRepoUrl}" target="_blank" rel="noopener noreferrer" class="project-link">${p.extraRepoLabel}</a>`
              : ''
          }
        </div>
      </div>
      <h4 class="project-name">${t(p.name)}</h4>
      <p class="project-summary">${t(p.summary)}</p>
      <div class="tag-group">
        ${p.tags.map((tg) => `<span class="tag">${tg}</span>`).join('')}
      </div>
    </article>`,
  ).join('');
}

function renderAwardsAndContact(): void {
  byId('awards-title').textContent = t(COPY.sections.awardsTitle);
  byId('awards-sub').textContent = t(COPY.sections.awardsSub);

  byId('awards-grid').innerHTML = AWARDS.map((aw) => {
    const chip =
      aw.accent === 'gold' ? 'chip-gold' : aw.accent === 'violet' ? 'chip-violet' : 'chip-cyan';
    return `
    <article class="award-card glow-card">
      <div class="award-top">
        <span class="chip ${chip}">${t(aw.tier)}</span>
        <span class="award-date">${aw.date}</span>
      </div>
      <h3 class="award-title">${t(aw.title)}</h3>
      <p class="award-detail">${t(aw.detail)}</p>
    </article>`;
  }).join('');

  byId('contact-title').textContent = t(COPY.sections.contactTitle);
  byId('contact-sub').textContent = t(COPY.sections.contactSub);
  byId('footer-copy').textContent =
    lang === 'zh'
      ? `© 2026 吴亚豪 (Yahao Wu) · 杭州电子科技大学`
      : `© 2026 Yahao Wu (吴亚豪) · Hangzhou Dianzi University`;
}

function renderAll(): void {
  renderNavbar();
  renderHero();
  renderVision();
  renderPublications();
  renderTimeline();
  renderLab();
  renderAwardsAndContact();
  attachCardSpotlights();
  restartTypewriter();
}

function initScrollEffects(): void {
  const progressBar = byId('scroll-progress');
  const updateScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, (window.scrollY / max) * 100);
    progressBar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Safe scroll reveal: only subtly pre-dim elements well below the current viewport
  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const revealAllVisible = () => {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.15) {
        el.classList.remove('will-reveal');
        el.classList.add('is-revealed');
      }
    });
  };
  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > (window.innerHeight || 900) * 1.15) {
      el.classList.add('will-reveal');
    } else {
      el.classList.add('is-revealed');
    }
  });

  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('will-reveal');
          entry.target.classList.add('is-revealed');
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '80px 0px 80px 0px' },
  );
  revealEls.forEach((el) => revealObs.observe(el));
  window.addEventListener('hashchange', revealAllVisible);
  window.addEventListener('scroll', revealAllVisible, { passive: true });

  // Scroll-spy nav highlight
  const ids = ['vision', 'publications', 'timeline', 'lab', 'awards'];
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-menu a[data-nav]'));
  const spyObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === entry.target.id));
        }
      });
    },
    { rootMargin: '-30% 0px -58% 0px' },
  );
  ids.forEach((id) => {
    const sec = document.getElementById(id);
    if (sec) spyObs.observe(sec);
  });
}

function initCanvases(): void {
  const bgCanvas = byId<HTMLCanvasElement>('starfield-canvas');
  const fxCanvas = byId<HTMLCanvasElement>('clickfx-canvas');
  try {
    starfield = new CyberStarfieldEngine(bgCanvas, fxCanvas);
  } catch {
    // Graceful fallback if 2D canvas unavailable
  }

  const holoHost = byId<HTMLDivElement>('hologram-host');
  try {
    hologram = new CyberHologramStage(holoHost);
  } catch {
    // Graceful fallback if WebGL unavailable
  }

  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.mode as HologramMode | undefined;
      if (!m) return;
      activeMode = m;
      hologram?.setMode(m);
      document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.mode === m);
      });
    });
  });
}

function bootstrap(): void {
  renderAll();
  initCanvases();
  initScrollEffects();

  byId('lang-toggle').addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    window.localStorage.setItem('wu-make-lang', lang);
    renderAll();
  });

  byId('fx-toggle').addEventListener('click', () => {
    fxEnabled = !fxEnabled;
    starfield?.setEnabled(fxEnabled);
    renderNavbar();
  });

  const handleCopyEmail = () => {
    void copyClipboard(PROFILE.email, `${t(COPY.hero.copiedEmail)}: ${PROFILE.email}`);
  };
  byId('btn-copy-email').addEventListener('click', handleCopyEmail);
  byId('contact-copy-email').addEventListener('click', handleCopyEmail);

  window.addEventListener('beforeunload', () => {
    starfield?.dispose();
    hologram?.dispose();
    window.clearTimeout(typerTimer);
  });
}

bootstrap();
