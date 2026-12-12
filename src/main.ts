import './styles.css';
import {
  AWARDS,
  EXPERIENCES,
  LAB_PREVIEWS,
  PROFILE,
  PUBLICATIONS,
  SYSTEM_PROJECTS,
  UI_COPY,
  type BiText,
  type Lang,
} from './data';
import { SurgicalLabHeroScene, type LabSimMode } from './heroScene';

function getInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang === 'en' || urlLang === 'zh') {
    return urlLang;
  }
  const stored = window.localStorage.getItem('wu-make-lang');
  if (stored === 'en' || stored === 'zh') {
    return stored;
  }
  return 'zh';
}

let currentLang: Lang = getInitialLang();
let activePreviewIdx = 0;
let activeSimMode: LabSimMode = 'rcm';
let heroScene: SurgicalLabHeroScene | null = null;
let toastTimer: number | undefined;

const t = (item: BiText): string => item[currentLang];

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required element #${id}`);
  }
  return el as T;
}

function showToast(msg: string): void {
  const toast = byId<HTMLDivElement>('toast');
  toast.textContent = msg;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2200);
}

async function copyText(value: string, successMsg: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(successMsg);
  }
}

function renderNavbar(): void {
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
  document.title =
    currentLang === 'zh'
      ? '吴亚豪 · Yahao Wu — 自主手术机器人与具身智能'
      : 'Yahao Wu (吴亚豪) — Embodied AI & Surgical Robotics';

  const navMap: Record<string, BiText> = UI_COPY.nav;
  document.querySelectorAll<HTMLAnchorElement>('.nav-links a[data-nav]').forEach((a) => {
    const key = a.dataset.nav;
    if (key && navMap[key]) {
      a.textContent = t(navMap[key]);
    }
  });

  document.querySelectorAll<HTMLSpanElement>('.lang-opt').forEach((opt) => {
    opt.classList.toggle('is-active', opt.dataset.lang === currentLang);
  });
}

function renderHero(): void {
  byId('hero-status').textContent = t(UI_COPY.hero.status);
  byId('hero-coords').textContent = PROFILE.coordinates;

  if (currentLang === 'zh') {
    byId('hero-name-primary').textContent = PROFILE.nameZh;
    byId('hero-name-secondary').textContent = `/ ${PROFILE.nameEn}`;
  } else {
    byId('hero-name-primary').textContent = PROFILE.nameEn;
    byId('hero-name-secondary').textContent = `/ ${PROFILE.nameZh}`;
  }

  byId('hero-affiliation').textContent = `${t(PROFILE.affiliation)} · ${t(PROFILE.advisor)}`;
  byId('hero-bio').textContent = t(PROFILE.bio);

  byId('hero-pillars').innerHTML = PROFILE.researchPillars
    .map((p) => `<span class="pillar-chip">${t(p)}</span>`)
    .join('');

  byId('cta-webhand-label').textContent = t(UI_COPY.hero.launchLab);
  byId('btn-copy-email-label').textContent = t(UI_COPY.hero.copyEmail);

  byId('hero-highlights').innerHTML = PROFILE.quickHighlights
    .map(
      (h) => `
      <div class="highlight-card">
        <span class="highlight-val">${h.value}</span>
        <span class="highlight-label">${t(h.label)}</span>
      </div>`,
    )
    .join('');

  byId('dossier-edu').innerHTML = PROFILE.education
    .map(
      (e) => `
      <div class="edu-row">
        <div class="edu-top">
          <span class="edu-school">${t(e.school)}</span>
          <span class="edu-period">${e.period}</span>
        </div>
        <span class="edu-degree">${t(e.degree)}</span>
      </div>`,
    )
    .join('');

  byId('dossier-advisor').textContent = `${t(PROFILE.advisor)} · ${PROFILE.email}`;

  // Simulation controls copy
  byId('sim-title').textContent = t(UI_COPY.hero.stageTitle);
  byId('sim-drag-hint').textContent = t(UI_COPY.hero.dragHint);

  const modeLabels: Record<LabSimMode, BiText> = UI_COPY.hero.modes;
  document.querySelectorAll<HTMLButtonElement>('[data-sim-mode]').forEach((btn) => {
    const mode = btn.dataset.simMode as LabSimMode | undefined;
    if (mode && modeLabels[mode]) {
      btn.textContent = t(modeLabels[mode]);
      btn.classList.toggle('is-active', mode === activeSimMode);
    }
  });
}

function renderLabShowcase(): void {
  byId('lab-kicker').textContent = t(UI_COPY.sections.labKicker);
  byId('lab-title').textContent = t(UI_COPY.sections.labTitle);
  byId('lab-sub').textContent = t(UI_COPY.sections.labSub);
  byId('lab-btn-demo').textContent = t(UI_COPY.sections.launchNow);
  byId('lab-btn-source').textContent = t(UI_COPY.sections.sourceCode);
  byId('other-systems-label').textContent = t(UI_COPY.sections.otherSystems);

  byId('lab-project-desc').textContent =
    currentLang === 'zh'
      ? '面向具身智能数据采集与交互演示的零安装浏览器 3D 机械臂遥操作工作台。支持 5/6/7-DOF 自由度切换、16-DOF 五指灵巧手与双臂协同，内置厨房/办公/产线等 9 个交互场景、零拷贝腕部双目视角及 LeRobot v2.1 / NPZ / RLDS 数据导出，并可通过 WebSocket 直连 MuJoCo / ROS 2。'
      : 'Zero-install browser 3D hand-gesture robot teleoperation and dual-camera VLA data studio. Supports selectable 5/6/7-DOF manipulators, 16-DOF dexterous hands, bimanual tracking, 9 interactive scenes (Kitchen, Office, Factory, 3D Air-Piano), GPU Wrist Cam PiP, LeRobot v2.1 / NPZ / RLDS export, and WebSocket MuJoCo/ROS 2 bridging.';

  const specs = [
    {
      val: '5 / 6 / 7-DOF',
      key: { zh: '可切换机械臂构型 + 16-DOF 灵巧手', en: 'Selectable Arms + 16-DOF Hand' },
    },
    {
      val: '9 Scenes',
      key: { zh: '厨房 / 办公 / 产线 VLA 与双臂协同', en: 'Kitchen / Office / Factory & Bimanual' },
    },
    {
      val: 'LeRobot v2.1',
      key: { zh: '可调频率双目视角 + NPZ / RLDS 导出', en: 'Dual-Cam Capture + NPZ / RLDS' },
    },
    {
      val: 'WS Bridge',
      key: { zh: '实时流式接入 MuJoCo / ROS 2', en: 'Real-Time MuJoCo / ROS 2 Streaming' },
    },
  ];

  byId('lab-spec-grid').innerHTML = specs
    .map(
      (s) => `
      <div class="spec-box">
        <span class="spec-val">${s.val}</span>
        <span class="spec-key">${t(s.key)}</span>
      </div>`,
    )
    .join('');

  renderLabPreviewSelection();

  byId('systems-grid').innerHTML = SYSTEM_PROJECTS.map(
    (sys) => `
    <article class="system-card">
      <div class="system-top">
        <span class="system-metric">${t(sys.metric)}</span>
        ${
          sys.url
            ? `<a href="${sys.url}" target="_blank" rel="noopener noreferrer" class="system-link">GitHub ↗</a>`
            : ''
        }
      </div>
      <h4 class="system-name">${t(sys.name)}</h4>
      <p class="system-desc">${t(sys.summary)}</p>
      <div class="tag-row">
        ${sys.tags.map((tg) => `<span class="mini-tag">${tg}</span>`).join('')}
      </div>
    </article>`,
  ).join('');
}

function renderLabPreviewSelection(): void {
  const item = LAB_PREVIEWS[activePreviewIdx] ?? LAB_PREVIEWS[0];
  const img = byId<HTMLImageElement>('lab-preview-img');
  img.src = item.image;
  img.alt = `WebHand-Teleop — ${t(item.label)}`;
  byId('lab-preview-caption').textContent = t(item.caption);

  const tabsEl = byId('lab-preview-tabs');
  tabsEl.innerHTML = LAB_PREVIEWS.map(
    (p, idx) => `
    <button
      type="button"
      role="tab"
      aria-selected="${idx === activePreviewIdx}"
      class="lab-tab-btn ${idx === activePreviewIdx ? 'is-active' : ''}"
      data-preview-idx="${idx}"
    >${t(p.label)}</button>`,
  ).join('');

  tabsEl.querySelectorAll<HTMLButtonElement>('[data-preview-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePreviewIdx = Number(btn.dataset.previewIdx ?? 0);
      renderLabPreviewSelection();
    });
  });
}

function renderPublications(): void {
  byId('research-kicker').textContent = t(UI_COPY.sections.researchKicker);
  byId('research-title').textContent = t(UI_COPY.sections.researchTitle);
  byId('research-sub').textContent = t(UI_COPY.sections.researchSub);

  const container = byId('pub-list');
  container.innerHTML = PUBLICATIONS.map((pub) => {
    const badgeClass =
      pub.accent === 'emerald'
        ? 'badge-emerald'
        : pub.accent === 'rose'
          ? 'badge-rose'
          : 'badge-cyan';

    return `
    <article class="pub-card" data-accent="${pub.accent}">
      <div class="pub-top">
        <div class="pub-meta-left">
          <span class="pub-index">${pub.index}</span>
          <span class="accent-badge ${badgeClass}">${t(pub.venue)}</span>
          <span class="mono-meta">${t(pub.statusTag)}</span>
        </div>
      </div>

      <h3 class="pub-title">${pub.title}</h3>
      <p class="pub-authors">${pub.authorsHtml}</p>
      <p class="pub-summary">${t(pub.summary)}</p>

      <div class="pub-metrics">
        ${pub.metrics
          .map(
            (m) => `
          <div class="metric-pill">
            <span class="metric-val">${m.value}</span>
            <span class="metric-lbl">${t(m.label)}</span>
          </div>`,
          )
          .join('')}
      </div>

      <div class="pub-footer">
        <div class="tag-row">
          ${pub.tags.map((tg) => `<span class="mini-tag">${tg}</span>`).join('')}
        </div>
        <div class="pub-actions">
          ${
            pub.linkUrl && pub.linkLabel
              ? `<a href="${pub.linkUrl}" target="_blank" rel="noopener noreferrer" class="mini-btn">${t(pub.linkLabel)} ↗</a>`
              : ''
          }
          <button type="button" class="mini-btn" data-bib-toggle="${pub.id}">BibTeX</button>
          <button type="button" class="mini-btn" data-bib-copy="${pub.id}">${t(UI_COPY.sections.copyBibtex)}</button>
        </div>
      </div>

      <pre class="bibtex-box" id="bib-${pub.id}">${pub.bibtex}</pre>
    </article>`;
  }).join('');

  container.querySelectorAll<HTMLButtonElement>('[data-bib-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bibToggle;
      if (!id) return;
      const box = document.getElementById(`bib-${id}`);
      box?.classList.toggle('is-open');
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-bib-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bibCopy;
      const pub = PUBLICATIONS.find((p) => p.id === id);
      if (pub) {
        void copyText(pub.bibtex, t(UI_COPY.sections.copiedBibtex));
      }
    });
  });
}

function renderExperiences(): void {
  byId('exp-kicker').textContent = t(UI_COPY.sections.expKicker);
  byId('exp-title').textContent = t(UI_COPY.sections.expTitle);

  byId('exp-grid').innerHTML = EXPERIENCES.map((exp) => {
    const badgeClass =
      exp.accent === 'emerald'
        ? 'badge-emerald'
        : exp.accent === 'rose'
          ? 'badge-rose'
          : 'badge-cyan';

    return `
    <article class="exp-card">
      <div class="exp-top">
        <span class="exp-period">${exp.period}</span>
        ${
          exp.highlight
            ? `<span class="accent-badge ${badgeClass}">${t(exp.highlight)}</span>`
            : `<span class="exp-loc">${t(exp.location)}</span>`
        }
      </div>
      <h3 class="exp-role">${t(exp.role)}</h3>
      <p class="exp-org">${t(exp.org)}${exp.highlight ? ` · ${t(exp.location)}` : ''}</p>
      <p class="exp-summary">${t(exp.summary)}</p>
      <div class="tag-row">
        ${exp.tags.map((tg) => `<span class="mini-tag">${tg}</span>`).join('')}
      </div>
    </article>`;
  }).join('');
}

function renderAwards(): void {
  byId('awards-kicker').textContent = t(UI_COPY.sections.awardsKicker);
  byId('awards-title').textContent = t(UI_COPY.sections.awardsTitle);

  byId('awards-ledger').innerHTML = AWARDS.map((aw) => {
    const badgeClass =
      aw.accent === 'emerald'
        ? 'badge-emerald'
        : aw.accent === 'rose'
          ? 'badge-rose'
          : 'badge-cyan';

    return `
    <div class="award-row">
      <span class="award-date">${aw.date}</span>
      <div>
        <span class="accent-badge ${badgeClass}">${t(aw.tier)}</span>
      </div>
      <div class="award-content">
        <div class="award-title">${t(aw.title)}</div>
        <div class="award-org">${t(aw.org)}</div>
      </div>
    </div>`;
  }).join('');
}

function renderFooter(): void {
  byId('footer-identity').textContent =
    currentLang === 'zh'
      ? `${PROFILE.nameZh} · ${PROFILE.nameEn} · 杭州电子科技大学`
      : `${PROFILE.nameEn} (${PROFILE.nameZh}) · Hangzhou Dianzi University`;
  byId('footer-note').textContent = t(UI_COPY.footer.builtNote);
  updateHangzhouClock();
}

function updateHangzhouClock(): void {
  const clockEl = document.getElementById('hangzhou-clock');
  if (!clockEl) return;
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);
  clockEl.textContent = `${t(UI_COPY.footer.hangzhouTime)} ${timeStr} UTC+8`;
}

function renderAll(): void {
  renderNavbar();
  renderHero();
  renderLabShowcase();
  renderPublications();
  renderExperiences();
  renderAwards();
  renderFooter();
}

function init3DStage(): void {
  const host = byId<HTMLDivElement>('hero-3d-stage');
  const stateBadge = byId<HTMLSpanElement>('sim-state-badge');
  const rcmErr = byId<HTMLSpanElement>('sim-rcm-err');
  const jointsA = byId<HTMLSpanElement>('sim-joints-a');
  const jointsB = byId<HTMLSpanElement>('sim-joints-b');

  try {
    heroScene = new SurgicalLabHeroScene(host, (snap) => {
      stateBadge.textContent = snap.stateLabel;
      stateBadge.classList.toggle('is-recovering', snap.stateLabel.includes('RECOVER'));
      rcmErr.textContent = `RCM ${snap.rcmErrorMm.toFixed(2)} mm`;
      const fmt = (arr: [number, number, number]) =>
        arr.map((v) => `${v >= 0 ? '+' : ''}${Math.round(v)}°`).join(', ');
      jointsA.textContent = `ENDO [${fmt(snap.armAJoints)}]`;
      jointsB.textContent = `NURSE [${fmt(snap.armBJoints)}]`;
    });
  } catch {
    stateBadge.textContent = '3D FALLBACK';
  }

  document.querySelectorAll<HTMLButtonElement>('[data-sim-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.simMode as LabSimMode | undefined;
      if (!mode) return;
      activeSimMode = mode;
      heroScene?.setMode(mode);
      document.querySelectorAll<HTMLButtonElement>('[data-sim-mode]').forEach((other) => {
        other.classList.toggle('is-active', other.dataset.simMode === mode);
      });
    });
  });
}

function initScrollSpy(): void {
  const sections = ['lab', 'research', 'experience', 'awards']
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links a[data-nav]'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          links.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 },
  );

  sections.forEach((sec) => observer.observe(sec));
}

function bootstrap(): void {
  renderAll();
  init3DStage();
  initScrollSpy();

  byId('lang-toggle').addEventListener('click', () => {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    window.localStorage.setItem('wu-make-lang', currentLang);
    renderAll();
  });

  const handleCopyEmail = () => {
    void copyText(PROFILE.email, `${t(UI_COPY.hero.copiedEmail)}: ${PROFILE.email}`);
  };
  byId('btn-copy-email').addEventListener('click', handleCopyEmail);
  byId('footer-copy-email').addEventListener('click', handleCopyEmail);

  window.setInterval(updateHangzhouClock, 1000);
  window.addEventListener('beforeunload', () => heroScene?.dispose());
}

bootstrap();
