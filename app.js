/* ==========================================================================
   PJ Lammertyn — Interactive Client Logic (Zero Dependencies)
   ========================================================================== */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PROJECTS = {
  'joy-connect': {
    badge: 'HEALTHCARE INTEROP',
    lang: 'Go · Pure Static Binary',
    summary:
      'Healthcare integration engine unifying HL7 v2 (MLLP), FHIR R4/R5, DICOM (DIMSE/DICOMweb), File (SFTP/SMB with Kerberos), and HTTP/SOAP/GraphQL/gRPC workflows.',
    kv: [
      ['topology', 'engine / designer / viewer + mllp-proxy'],
      ['sandbox', 'inprocess · wasm (wazero) · subprocess'],
      ['storage', 'SQLite/PG + Zstd Parquet + AES-256-GCM'],
      ['governance', 'RBAC · 4-eyes · hash-chained audit'],
    ],
    site: 'https://pjlammertyn.github.io/joy-connect/',
    repo: 'https://github.com/pjlammertyn/joy-connect',
  },
  'cow-fus': {
    badge: 'CLINICAL WORKSTATIONS',
    lang: 'Go · Windows 10/11',
    summary:
      'Open-source Fast User Switching (FUS) for healthcare Computers on Wheels (COWs / WOWs) — instant RFID/NFC tap-to-lock and tap-to-switch without per-seat license lock-in.',
    kv: [
      ['hardware', 'PC/SC winscard.dll (no keyboard wedge)'],
      ['cards', 'DESFire EV1 (AES) · MIFARE UID'],
      ['cache', 'AES-256-GCM in-memory shift store'],
      ['ux', 'tap-to-switch + 60s self-enrollment'],
    ],
    site: 'https://pjlammertyn.github.io/cow-fus/',
    repo: 'https://github.com/pjlammertyn/cow-fus',
  },
  'tier2-support': {
    badge: 'PRIVILEGED HELPDESK',
    lang: 'Go · Single Binary',
    summary:
      'Self-hosted remote helpdesk console, mTLS control hub, and WebRTC relay for TailRemote, hardened for multi-VLAN enterprise networks over just two firewall ports.',
    kv: [
      ['ports', 'TCP 443 + UDP 3478 (zero inbound)'],
      ['auth', 'dual-CA mTLS · OIDC PKCE · AD LDAPS'],
      ['controls', 'OpenBao PAM · anti-self-approval'],
      ['safety', 'SHA-256 audit + Emergency Kill-Switch'],
    ],
    site: 'https://pjlammertyn.github.io/tier2-support/',
    repo: 'https://github.com/pjlammertyn/tier2-support',
  },
  'tier-drop': {
    badge: 'ZERO-KNOWLEDGE TRANSFER',
    lang: 'Go + Hardened JS',
    summary:
      'Ephemeral, end-to-end encrypted transfer channel for privileged administrative workflows across Tier 0, Tier 1, and Tier 2 — zero server-side plaintext or persistence.',
    kv: [
      ['tiers', 'Tier 0 (ID) · Tier 1 (Srv) · Tier 2 (Dev)'],
      ['crypto', 'browser E2EE before leaving endpoint'],
      ['relay', 'opaque ciphertext in memory only'],
      ['ttl', '5-minute auto-expiry for files & rooms'],
    ],
    site: 'https://pjlammertyn.github.io/tier-drop/',
    repo: 'https://github.com/pjlammertyn/tier-drop',
  },
  'buddha-cms': {
    badge: 'SCHEMA-DRIVEN CMS',
    lang: 'Go + Lit · MIT',
    summary:
      'Security-opinionated, Git-backed, 100% schema-driven Jamstack CMS and incremental static site generator with Light DOM Lit + @lit-labs/signals.',
    kv: [
      ['schema', 'declarative YAML + templates + widgets'],
      ['frontend', 'Light DOM Lit + @lit-labs/signals'],
      ['workflow', 'CMS Studio Draft → Live Git diffs'],
      ['license', 'MIT · zero-config Docker demo'],
    ],
    site: 'https://pjlammertyn.github.io/buddha-cms/',
    repo: 'https://github.com/pjlammertyn/buddha-cms',
  },
  'db-vitals': {
    badge: 'DATABASE OBSERVABILITY',
    lang: 'Go + Lit · Read-Only',
    summary:
      'Agentless, security-first, read-only database performance monitor and diagnostic console for SQL Server and PostgreSQL with 1s ASH profiling and incident playback.',
    kv: [
      ['engines', 'SQL Server (On-Prem/Azure/RDS) · PostgreSQL'],
      ['profiling', '1s ASH (7D filter) · waits · blocking · playback'],
      ['hardening', 'fail-closed TLS/mTLS · literal redaction · RO SQL'],
      ['storage', 'SQLite WAL + Zstd Parquet (90d) + read-only MCP'],
    ],
    site: 'https://pjlammertyn.github.io/db-vitals/',
    repo: 'https://github.com/pjlammertyn/db-vitals',
  },
};

const ARCH_DETAILS = {
  'cow-fus': {
    kicker: 'Layer 01 · Clinical Floor',
    title: 'cow-fus',
    desc: 'Swaps clinician sessions on shared hospital Computers on Wheels (COWs / WOWs) using physical PC/SC RFID/NFC readers — replacing slow 10–30s Windows profile switches without keyboard-wedge risks.',
    boundary: 'Physical smart card reader only (<code>winscard.dll</code>); keyboard-wedge input disabled.',
    invariant: 'Shift credentials stay AES-256-GCM encrypted in memory — never written to disk or logs.',
    accentRgb: '52, 211, 153',
    accent: 'var(--emerald)',
    jump: '#card-cow-fus',
    site: 'https://pjlammertyn.github.io/cow-fus/',
  },
  'joy-connect': {
    kicker: 'Layer 02 · Data Spine & Databases',
    title: 'joy-connect',
    desc: 'Routes and transforms clinical traffic across HL7 v2 (MLLP), FHIR R4/R5, DICOM (DIMSE/DICOMweb), File/VFS (local, SFTP, SMB with Kerberos), and HTTP/SOAP/GraphQL/gRPC in a pure-Go static binary.',
    boundary: 'Split-origin topology separates <code>engine</code>, <code>designer</code>, and <code>viewer</code> so authoring stays isolated from live PHI payloads.',
    invariant: 'Every flow runs inside sandboxed Lua/JS, WASM, or subprocess workers with hash-chained audit logging.',
    accentRgb: '56, 189, 248',
    accent: 'var(--azure)',
    jump: '#card-joy-connect',
    site: 'https://pjlammertyn.github.io/joy-connect/',
  },
  'tier2-support': {
    kicker: 'Layer 03 · Privileged Ops & Support',
    title: 'tier2-support',
    desc: 'Gives support teams a single-binary, self-hosted management console, mTLS control hub, and WebRTC relay wrapping TailRemote across segmented multi-VLAN enterprise networks.',
    boundary: 'Zero inbound endpoint ports — only <code>TCP 443</code> and <code>UDP 3478</code> cross the perimeter.',
    invariant: 'Dual anti-self-approval maintenance windows, OpenBao PAM isolation, and a global Emergency Kill-Switch.',
    accentRgb: '96, 165, 250',
    accent: 'var(--sky)',
    jump: '#card-tier2-support',
    site: 'https://pjlammertyn.github.io/tier2-support/',
  },
  'tier-drop': {
    kicker: 'Layer 03 · Privileged Ops & Support',
    title: 'tier-drop',
    desc: 'Bridges Tier 0, Tier 1, and Tier 2 administrative sessions without shared clipboards, SMB drops, or chat tools exposing plaintext credentials or artifacts to intermediate systems.',
    boundary: 'Relay handles opaque browser-encrypted ciphertext in memory and never sees room names, passwords, or plaintext.',
    invariant: 'Shared files and idle rooms automatically expire after 5 minutes with zero server-side persistence.',
    accentRgb: '167, 139, 250',
    accent: 'var(--violet)',
    jump: '#card-tier-drop',
    site: 'https://pjlammertyn.github.io/tier-drop/',
  },
  'buddha-cms': {
    kicker: 'Layer 04 · Web Publishing',
    title: 'buddha-cms',
    desc: 'Publishes fast static sites from declarative YAML schemas, templates, and custom Light DOM Lit widgets backed directly by Git version history.',
    boundary: 'Static build output decouples public web traffic from CMS Studio authoring and Git credentials.',
    invariant: 'Every change is auditable via <code>Draft → Live</code> Git diffs; advanced security tiers stay cleanly opt-in.',
    accentRgb: '45, 212, 191',
    accent: 'var(--teal)',
    jump: '#card-buddha-cms',
    site: 'https://pjlammertyn.github.io/buddha-cms/',
  },
  'db-vitals': {
    kicker: 'Layer 02 · Data Spine & Databases',
    title: 'db-vitals',
    desc: 'Monitors SQL Server and PostgreSQL estates agentlessly with 1-second Active Session History, blocking/deadlock triage, dynamic 14-day baselines, and synchronized historical incident playback.',
    boundary: 'Strictly read-only embedded SQL collectors with fail-closed TLS/mTLS startup and safe-by-default SQL literal redaction.',
    invariant: 'Zero target database footprint and zero persisted secrets — credentials resolve only from env vars or <code>*_FILE</code>.',
    accentRgb: '251, 191, 36',
    accent: 'var(--amber)',
    jump: '#card-db-vitals',
    site: 'https://pjlammertyn.github.io/db-vitals/',
  },
};

/* 1. Theme Toggle --------------------------------------------------------- */
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  const metaTheme = document.getElementById('meta-theme-color');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('pj-theme', next);
    } catch {
      // ignore storage errors
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', next === 'light' ? '#f4f7fb' : '#070b14');
    }
  });
}

/* 2. Mobile Nav Menu ------------------------------------------------------ */
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-toggle');
  const nav = document.getElementById('site-nav');
  if (!btn || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  };

  btn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}

/* 3. Interactive Hero Posture Console ------------------------------------- */
function initHeroConsole() {
  const shell = document.getElementById('hero-console');
  const tabs = Array.from(document.querySelectorAll('[data-console-tab]'));
  const cmdEl = document.getElementById('console-cmd');
  const badgeEl = document.getElementById('console-badge');
  const langEl = document.getElementById('console-lang');
  const summaryEl = document.getElementById('console-summary');
  const kvEl = document.getElementById('console-kv');
  const siteEl = document.getElementById('console-site-link');
  const repoEl = document.getElementById('console-repo-link');
  const panelEl = document.getElementById('console-panel');
  const progressEl = document.getElementById('console-progress-fill');

  if (!shell || tabs.length === 0) return;

  const keys = tabs.map((t) => t.dataset.consoleTab);
  const CYCLE_MS = 6500;
  let activeIdx = 0;
  let paused = false;
  let userSelected = false;
  let elapsed = 0;
  let lastTick = performance.now();

  const render = (key, instant = false) => {
    const data = PROJECTS[key];
    if (!data) return;

    tabs.forEach((tab) => {
      const selected = tab.dataset.consoleTab === key;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });

    const apply = () => {
      cmdEl.textContent = `$ pj inspect ${key}`;
      badgeEl.textContent = data.badge;
      langEl.textContent = data.lang;
      summaryEl.textContent = data.summary;
      kvEl.innerHTML = data.kv
        .map(([k, v]) => `<li><span class="kv-k">${k}</span><span class="kv-v">${v}</span></li>`)
        .join('');
      siteEl.href = data.site;
      repoEl.href = data.repo;
      panelEl.classList.remove('is-switching');
    };

    if (instant || prefersReducedMotion) {
      apply();
    } else {
      panelEl.classList.add('is-switching');
      window.setTimeout(apply, 130);
    }
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      activeIdx = idx;
      userSelected = true;
      elapsed = 0;
      if (progressEl) progressEl.style.width = '100%';
      render(keys[activeIdx]);
    });
  });

  shell.addEventListener('mouseenter', () => { paused = true; });
  shell.addEventListener('mouseleave', () => { paused = false; lastTick = performance.now(); });
  shell.addEventListener('focusin', () => { paused = true; });
  shell.addEventListener('focusout', () => { paused = false; lastTick = performance.now(); });

  render(keys[0], true);

  if (!prefersReducedMotion) {
    const tick = (now) => {
      const dt = now - lastTick;
      lastTick = now;
      if (!paused && !userSelected && !document.hidden) {
        elapsed += dt;
        const pct = Math.min(100, (elapsed / CYCLE_MS) * 100);
        if (progressEl) progressEl.style.width = `${pct}%`;
        if (elapsed >= CYCLE_MS) {
          elapsed = 0;
          activeIdx = (activeIdx + 1) % keys.length;
          render(keys[activeIdx]);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

/* 4. Project Category Filter ---------------------------------------------- */
function initProjectFilter() {
  const pills = Array.from(document.querySelectorAll('[data-filter]'));
  const grid = document.getElementById('projects-grid');
  const cards = Array.from(document.querySelectorAll('.project-card'));
  if (!grid || pills.length === 0) return;

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;
      pills.forEach((p) => p.classList.toggle('is-active', p === pill));
      grid.dataset.filtered = filter === 'all' ? 'false' : 'true';

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
        if (match) card.classList.add('is-visible');
      });
    });
  });
}

/* 5. Card Pointer Spotlight Glow ------------------------------------------ */
function initCardSpotlights() {
  if (prefersReducedMotion) return;
  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });
}

/* 6. Interactive Architecture Stack Map ----------------------------------- */
function initArchitectureMap() {
  const nodes = Array.from(document.querySelectorAll('[data-arch-node]'));
  const inspector = document.getElementById('arch-inspector');
  const kickerEl = document.getElementById('insp-kicker');
  const titleEl = document.getElementById('insp-title');
  const descEl = document.getElementById('insp-desc');
  const boundaryEl = document.getElementById('insp-boundary');
  const invariantEl = document.getElementById('insp-invariant');
  const jumpEl = document.getElementById('insp-jump');
  const siteEl = document.getElementById('insp-site');

  if (!inspector || nodes.length === 0) return;

  if (jumpEl) {
    jumpEl.addEventListener('click', () => {
      const target = document.querySelector(jumpEl.getAttribute('href'));
      if (target && target.hidden) {
        const allBtn = document.querySelector('[data-filter="all"]');
        if (allBtn) allBtn.click();
      }
    });
  }

  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      const key = node.dataset.archNode;
      const info = ARCH_DETAILS[key];
      if (!info) return;

      nodes.forEach((n) => {
        const active = n === node;
        n.classList.toggle('is-active', active);
        n.setAttribute('aria-selected', String(active));
      });

      inspector.style.setProperty('--accent-rgb', info.accentRgb);
      inspector.style.setProperty('--accent', info.accent);
      kickerEl.textContent = info.kicker;
      titleEl.textContent = info.title;
      descEl.textContent = info.desc;
      boundaryEl.innerHTML = info.boundary;
      invariantEl.innerHTML = info.invariant;
      jumpEl.href = info.jump;
      siteEl.href = info.site;
    });
  });
}

/* 7. Scroll Reveal & Active Nav Highlight --------------------------------- */
function initScrollEffects() {
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (sections.length > 0 && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }
}

/* 8. Hero Network Topology Canvas ----------------------------------------- */
function initTopologyCanvas() {
  const canvas = document.getElementById('topology-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const labels = ['HL7 v2', 'FHIR R4/R5', 'DICOM', 'mTLS', 'E2EE', 'PC/SC', 'Tier 0–2', 'Git', 'SFTP', 'WebRTC', 'SQL / PG'];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let nodes = [];
  let pointer = { x: -9999, y: -9999 };
  let pulses = [];

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = Math.max(320, rect.width);
    h = Math.max(400, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = w < 640 ? 12 : 20;
    nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: i < labels.length ? 3.2 : 2,
      label: i < labels.length ? labels[i] : '',
      hue: i % 3 === 0 ? '56, 189, 248' : i % 3 === 1 ? '52, 211, 153' : '167, 139, 250',
    }));
  };

  const spawnPulse = () => {
    if (nodes.length < 2) return;
    const a = Math.floor(Math.random() * nodes.length);
    let b = a;
    let bestDist = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      if (i === a) continue;
      const d = Math.hypot(nodes[a].x - nodes[i].x, nodes[a].y - nodes[i].y);
      if (d > 70 && d < 230 && d < bestDist) {
        bestDist = d;
        b = i;
      }
    }
    if (b !== a) pulses.push({ a, b, t: 0, speed: 0.008 + Math.random() * 0.009 });
  };

  const draw = () => {
    const isLight = document.documentElement.dataset.theme === 'light';
    ctx.clearRect(0, 0, w, h);

    // Move nodes
    if (!prefersReducedMotion) {
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 16 || n.x > w - 16) n.vx *= -1;
        if (n.y < 16 || n.y > h - 16) n.vy *= -1;
      });
    }

    // Connections
    const maxDist = w < 640 ? 150 : 210;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * (isLight ? 0.16 : 0.22);
          ctx.strokeStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Encrypted packet pulses
    if (!prefersReducedMotion) {
      if (pulses.length < 5 && Math.random() < 0.04) spawnPulse();
      pulses = pulses.filter((p) => {
        p.t += p.speed;
        if (p.t >= 1) return false;
        const na = nodes[p.a];
        const nb = nodes[p.b];
        const px = na.x + (nb.x - na.x) * p.t;
        const py = na.y + (nb.y - na.y) * p.t;
        ctx.fillStyle = `rgba(${na.hue}, 0.9)`;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });
    }

    // Nodes + subtle protocol labels
    ctx.font = '500 10px "JetBrains Mono", monospace';
    nodes.forEach((n) => {
      const pDist = Math.hypot(n.x - pointer.x, n.y - pointer.y);
      const boost = pDist < 140 ? 1 - pDist / 140 : 0;

      ctx.fillStyle = `rgba(${n.hue}, ${Math.min(1, (isLight ? 0.52 : 0.62) + boost * 0.38)})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + boost * 2, 0, Math.PI * 2);
      ctx.fill();

      if (n.label) {
        ctx.fillStyle = isLight
          ? `rgba(15, 23, 42, ${0.28 + boost * 0.45})`
          : `rgba(226, 232, 240, ${0.26 + boost * 0.5})`;
        ctx.fillText(n.label, n.x + 7, n.y + 3);
      }
    });

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  canvas.parentElement.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  });

  canvas.parentElement.addEventListener('pointerleave', () => {
    pointer.x = -9999;
    pointer.y = -9999;
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (prefersReducedMotion) draw();
    }, 150);
  });

  resize();
  draw();
}

/* 9. Progressive GitHub Metadata Enhancement ------------------------------ */
async function enhanceWithGitHubAPI() {
  const formatRelative = (iso) => {
    const ms = Date.now() - Date.parse(iso);
    if (!Number.isFinite(ms) || ms < 0) return 'Active';
    const days = Math.floor(ms / 86400000);
    if (days === 0) return 'Updated today';
    if (days === 1) return 'Updated 1d ago';
    if (days < 30) return `Updated ${days}d ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `Updated ${months}mo ago`;
    return `Updated ${Math.floor(months / 12)}y ago`;
  };

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/users/pjlammertyn'),
      fetch('https://api.github.com/users/pjlammertyn/repos?per_page=30&sort=updated'),
    ]);

    if (userRes.ok) {
      const user = await userRes.json();
      const el = document.getElementById('stat-public-repos');
      if (el && typeof user.public_repos === 'number') {
        el.textContent = String(user.public_repos);
      }
    }

    if (reposRes.ok) {
      const repos = await reposRes.json();
      if (Array.isArray(repos)) {
        repos.forEach((repo) => {
          const badge = document.querySelector(`[data-updated="${repo.name}"]`);
          if (badge && repo.pushed_at) {
            badge.textContent = formatRelative(repo.pushed_at);
            badge.title = `Last pushed: ${new Date(repo.pushed_at).toLocaleDateString()}`;
          }
        });
      }
    }
  } catch {
    // Silent fallback: static defaults stay intact if rate-limited or offline
  }
}

/* Boot -------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileMenu();
  initHeroConsole();
  initProjectFilter();
  initCardSpotlights();
  initArchitectureMap();
  initScrollEffects();
  initTopologyCanvas();
  enhanceWithGitHubAPI();
});
