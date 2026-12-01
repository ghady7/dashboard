/* ==========================================================================
   POLISH LAYER — progressive enhancement only.
   Reads existing DOM (never edits data, links or copy) and adds decorative /
   interaction layers. Safe to remove: the page works identically without it.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const reduced = () => reduceMq.matches;

  /* ── 1. Cursor-tracking spotlight ───────────────────────────────────────── */
  function setupSpotlight() {
    let raf = 0;
    let last = null;
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const target = e.target.closest && e.target.closest('.card, .cv-panel, .contact-strip');
      if (!target) return;
      last = { target, x: e.clientX, y: e.clientY };
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!last) return;
        const r = last.target.getBoundingClientRect();
        last.target.style.setProperty('--mx', (last.x - r.left) + 'px');
        last.target.style.setProperty('--my', (last.y - r.top) + 'px');
      });
    }, { passive: true });
  }

  /* ── 2a. Sparklines (decorative motif, seeded per card; carries no data) ── */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rng(seed) {
    let s = seed || 1;
    return () => {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
  }

  function sparklineSvg(seedText) {
    const rand = rng(hash(seedText));
    const n = 14;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const trend = 0.78 - (i / (n - 1)) * 0.5;
      const noise = (rand() - 0.5) * 0.28;
      const y = Math.min(0.92, Math.max(0.1, trend + noise));
      pts.push([(i / (n - 1)) * 100, y * 28]);
    }
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' ');
    return '<svg viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path class="pl-spark-area" d="' + line + ' L100 28 L0 28 Z"/>' +
      '<path class="pl-spark-line" d="' + line + '"/></svg>';
  }

  function setupSparklines() {
    const sparks = [];
    $$('.card .card-stats').forEach((stats) => {
      const card = stats.closest('.card');
      const title = ($('h2', card) || {}).textContent || 'card';
      const wrap = document.createElement('div');
      wrap.className = 'pl-spark';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.innerHTML = sparklineSvg(title.trim());
      stats.insertBefore(wrap, stats.firstChild);
      sparks.push(wrap);
    });

    if (reduced() || !('IntersectionObserver' in window)) {
      sparks.forEach((s) => s.classList.add('is-drawn'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-drawn');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    sparks.forEach((s) => io.observe(s));
  }

  /* ── 2b. Architecture flow badges (derived from each card's own tech tags) ─ */
  const dbLabel = (t) => {
    if (/sql server/i.test(t)) return 'SQL Server';
    if (/mysql/i.test(t)) return 'MySQL';
    if (/postgres/i.test(t)) return 'PostgreSQL';
    if (/supabase/i.test(t)) return 'Supabase';
    return 'SQL';
  };

  const STAGES = [
    { re: /\bapis?\b/i, label: () => 'API' },
    { re: /excel/i, label: () => 'Excel' },
    { re: /react|javascript|html/i, label: (t) => (/react/i.test(t) ? 'React' : 'JavaScript') },
    { re: /node|php/i, label: (t) => (/node/i.test(t) ? 'Node.js' : 'PHP') },
    { re: /python|pandas|jupyter/i, label: () => 'Python' },
    { re: /sql|supabase|postgres/i, label: dbLabel },
    { re: /scikit|machine learning/i, label: () => 'Scikit-Learn' },
    { re: /power bi/i, label: () => 'Power BI' }
  ];

  function buildFlow(card) {
    const tags = $$('.tech-tags .tech-tag', card).map((el) => el.textContent.trim());
    const labels = [];
    STAGES.forEach((stage) => {
      const hit = tags.find((t) => stage.re.test(t));
      if (!hit) return;
      const label = stage.label(hit);
      if (!labels.includes(label)) labels.push(label);
    });
    if (labels.length < 2) return null;

    const flow = document.createElement('div');
    flow.className = 'pl-flow';
    flow.setAttribute('role', 'img');
    flow.setAttribute('aria-label', 'Tooling flow: ' + labels.join(', then '));
    labels.forEach((label, i) => {
      if (i) {
        const arrow = document.createElement('span');
        arrow.className = 'pl-flow-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '\u2192';
        flow.appendChild(arrow);
      }
      const node = document.createElement('span');
      node.className = 'pl-flow-node';
      node.textContent = label;
      flow.appendChild(node);
    });
    return flow;
  }

  function setupFlowBadges() {
    $$('.card:not(.theme-profile)').forEach((card) => {
      const tags = $('.tech-tags', card);
      if (!tags) return;
      const flow = buildFlow(card);
      if (flow) tags.insertAdjacentElement('afterend', flow);
    });
  }

  /* ── 2c. Skill-group tool counts ────────────────────────────────────────── */
  function setupSkillCounts() {
    $$('.skill-group').forEach((group) => {
      const count = $$('.skill-chip', group).length;
      const title = $('.skill-group-title', group);
      if (!count || !title) return;
      const pill = document.createElement('span');
      pill.className = 'pl-count';
      pill.setAttribute('aria-hidden', 'true');
      pill.textContent = count + ' tools';
      title.appendChild(pill);
    });
  }

  /* ── 3a. Staggered entrance + column stagger for scroll reveal ──────────── */
  function setupEntrance() {
    $$('.card').forEach((card, i) => card.style.setProperty('--col', String(i % 3)));
    if (reduced()) return;

    let i = 0;
    const add = (el) => {
      if (!el || i > 14) return;
      el.style.setProperty('--pl-i', String(i++));
      el.classList.add('pl-enter');
      el.addEventListener('animationend', (e) => {
        if (e.target !== el) return;
        el.classList.remove('pl-enter');
        el.style.removeProperty('--pl-i');
      }, { once: true });
    };

    $$('.hero-main-col > *').forEach(add);
    add($('.metrics-bar'));
    add($('#projects .section-header-row'));
    add($('.controls-wrapper'));
    const vh = window.innerHeight || document.documentElement.clientHeight;
    $$('.card').forEach((card) => {
      if (card.classList.contains('reveal-pending')) return;
      if (card.getBoundingClientRect().top < vh * 0.95) add(card);
    });
  }

  /* ── 3b. Seamless filter / search transitions (FLIP via WAAPI) ──────────── */
  function setupFilterTransitions() {
    const grid = document.getElementById('projectsGrid');
    if (!grid || typeof grid.animate !== 'function') return;

    let before = null;
    const snapshot = () => {
      if (reduced()) { before = null; return; }
      before = new Map();
      $$('.card:not(.hidden)', grid).forEach((c) => before.set(c, c.getBoundingClientRect()));
    };

    const play = () => {
      if (!before) return;
      const snap = before;
      before = null;
      requestAnimationFrame(() => {
        let n = 0;
        $$('.card:not(.hidden)', grid).forEach((card) => {
          const prev = snap.get(card);
          const now = card.getBoundingClientRect();
          if (prev) {
            const dx = prev.left - now.left;
            const dy = prev.top - now.top;
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
              card.animate(
                [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
                { duration: 440, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
              );
            }
          } else {
            card.animate(
              [{ opacity: 0, transform: 'translateY(14px) scale(0.98)' }, { opacity: 1, transform: 'none' }],
              { duration: 400, delay: Math.min(n++, 8) * 35, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' }
            );
          }
        });
      });
    };

    const trigger = () => { snapshot(); play(); };

    document.addEventListener('click', (e) => {
      if (e.target.closest && e.target.closest('#filterTabs button, #techFilterRow button, #clearSearch')) trigger();
    }, true);
    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'projectSearch') trigger();
    }, true);
  }

  /* ── 4. Impact numbers: accent units + count-up ─────────────────────────── */
  function setupMetrics() {
    const items = [];
    $$('.metrics-bar .metric-value').forEach((el) => {
      const text = el.textContent.trim();
      const m = text.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      const pre = m[1];
      const num = m[2];
      const unit = m[3];
      const decimals = (num.split('.')[1] || '').length;

      el.replaceChildren();
      if (pre) el.appendChild(document.createTextNode(pre));
      const numEl = document.createElement('span');
      numEl.className = 'pl-num';
      numEl.textContent = num;
      el.appendChild(numEl);
      if (unit) {
        const unitEl = document.createElement('span');
        unitEl.className = 'pl-unit';
        unitEl.textContent = unit;
        el.appendChild(unitEl);
      }
      items.push({ el, numEl, target: parseFloat(num), final: num, decimals });
    });

    if (!items.length || reduced() || !('IntersectionObserver' in window)) return;

    items.forEach((it) => { it.numEl.textContent = (0).toFixed(it.decimals); });

    const run = (it) => {
      const start = performance.now() + 250;
      const dur = 900;
      const step = (now) => {
        const p = Math.min(Math.max((now - start) / dur, 0), 1);
        const eased = 1 - Math.pow(1 - p, 3);
        it.numEl.textContent = p >= 1 ? it.final : (eased * it.target).toFixed(it.decimals);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const it = items.find((x) => x.el === entry.target);
        if (it) run(it);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    items.forEach((it) => io.observe(it.el));
  }

  /* ── 5. Copy feedback ───────────────────────────────────────────────────── */
  function setupCopyFeedback() {
    ['copyEmailBtn', 'copyContactBtn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', () => {
        btn.classList.add('is-copied');
        clearTimeout(btn._plTimer);
        btn._plTimer = setTimeout(() => btn.classList.remove('is-copied'), 2000);
      });
    });

    const toast = document.getElementById('toastBanner');
    if (toast && 'MutationObserver' in window) {
      new MutationObserver(() => {
        const t = toast.textContent || '';
        toast.dataset.tone = /copy manually|failure|blocked/i.test(t) ? 'warn' : 'ok';
      }).observe(toast, { childList: true, characterData: true, subtree: true });
    }
  }

  /* ── 6. Drawer: mirror the card's pipeline flow into the detail panel ───── */
  function setupDrawerFlow() {
    const modal = document.getElementById('projectModal');
    const stats = document.getElementById('modalStats');
    if (!modal || !stats || !('MutationObserver' in window)) return;

    const holder = document.createElement('div');
    holder.className = 'pl-modal-flow';
    stats.parentNode.insertBefore(holder, stats);

    new MutationObserver(() => {
      if (!modal.open) return;
      const title = (($('#modalTitle') || {}).textContent || '').trim();
      const card = $$('.card').find((c) => (($('h2', c) || {}).textContent || '').trim() === title);
      const flow = card && $('.pl-flow', card);
      holder.replaceChildren();
      if (flow) holder.appendChild(flow.cloneNode(true));
    }).observe(modal, { attributes: true, attributeFilter: ['open'] });
  }

  function init() {
    setupSpotlight();
    setupFlowBadges();
    setupSparklines();
    setupSkillCounts();
    setupMetrics();
    setupEntrance();
    setupFilterTransitions();
    setupCopyFeedback();
    setupDrawerFlow();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
