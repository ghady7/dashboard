/**
 * GHADY TAYEH — DIGITAL PRODUCT ARCHITECTURE SCRIPT
 * Pure ES6+ Vanilla JavaScript — Production Grade / Zero Dependencies
 *
 * Architecture Modules:
 *  1. Theme Engine (Persistent dark/light mode)
 *  2. Terminal & Architecture Inspector Tabs
 *  3. Live Ingestion Telemetry Simulator
 *  4. One-Click Clipboard API with Toast Notification
 *  5. Numerical KPI Counter on Viewport Intersection
 *  6. Project Category Filter
 *  7. Scroll Spy & Accessible Sticky Navigation
 *  8. Form Validation & EmailJS Dispatch
 */

(function () {
  'use strict';

  /* ── DOM Elements ── */
  const masthead        = document.getElementById('masthead');
  const menuToggle      = document.getElementById('menuToggle');
  const navList         = document.getElementById('navList');
  const themeToggle     = document.getElementById('themeToggle');
  const toastContainer  = document.getElementById('toastContainer');
  const contactForm     = document.getElementById('contactForm');
  const currentYearElem = document.getElementById('currentYear');
  const EMAIL_ADDRESS   = 'Ghadytayeh7@gmail.com';

  /* ═══════════════════════════════════════════════════════════
     1. THEME ENGINE — Dark / Light (System / LocalStorage)
     ═══════════════════════════════════════════════════════════ */
  function syncThemeAria() {
    if (!themeToggle) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    themeToggle.setAttribute('aria-pressed', isLight ? 'true' : 'false');
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem('gt-theme');
    } catch {}
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      // Respect user OS preference if no stored preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }
    syncThemeAria();

    window.addEventListener('storage', (e) => {
      if (e.key === 'gt-theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
        document.documentElement.setAttribute('data-theme', e.newValue);
        syncThemeAria();
      }
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('gt-theme', next);
    } catch {}
    syncThemeAria();
  }

  /* ═══════════════════════════════════════════════════════════
     2. TOAST NOTIFICATION SYSTEM
     ═══════════════════════════════════════════════════════════ */
  function showToast(message, type = 'success', duration = 3200) {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');

    const icon = document.createElement('span');
    icon.className = 'toast-icon' + (type === 'error' ? ' error' : '');
    icon.textContent = type === 'success' ? '✓' : '✕';

    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
      toast.classList.remove('show');
      toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    }, duration);
  }

  /* ═══════════════════════════════════════════════════════════
     3. ONE-CLICK CLIPBOARD COPY
     ═══════════════════════════════════════════════════════════ */
  function setupClipboardCopy() {
    const heroBtn = document.getElementById('copyHeroEmailBtn');
    const contactBtn = document.getElementById('copyContactEmailBtn');

    const copyHandler = async (btn) => {
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(EMAIL_ADDRESS);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        // Fallback when clipboard permissions are blocked or context is non-HTTPS
        try {
          const ta = document.createElement('textarea');
          ta.value = EMAIL_ADDRESS;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '-9999px';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          copied = document.execCommand('copy');
          ta.remove();
        } catch {
          copied = false;
        }
      }

      if (copied) {
        showToast('Email copied to clipboard (' + EMAIL_ADDRESS + ')', 'success');
        const label = document.getElementById('heroEmailLabel');
        if (label && btn === heroBtn) {
          const original = label.textContent;
          label.textContent = 'Copied to clipboard!';
          setTimeout(() => { label.textContent = original; }, 2200);
        } else if (contactBtn && btn === contactBtn) {
          const original = contactBtn.textContent;
          contactBtn.textContent = 'Copied!';
          setTimeout(() => { contactBtn.textContent = original; }, 2200);
        }
      } else {
        showToast('Clipboard access blocked. Email: ' + EMAIL_ADDRESS, 'error');
      }
    };

    if (heroBtn) heroBtn.addEventListener('click', () => copyHandler(heroBtn));
    if (contactBtn) contactBtn.addEventListener('click', () => copyHandler(contactBtn));
  }

  /* ═══════════════════════════════════════════════════════════
     4. ARCHITECTURE INSPECTOR TABS
     ═══════════════════════════════════════════════════════════ */
  function setupArchitectureTabs() {
    const tabs = document.querySelectorAll('.terminal-tab');
    if (!tabs.length) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        const tabKey = tab.dataset.tab;
        document.querySelectorAll('.terminal-body').forEach(b => b.classList.remove('active'));
        const targetBody = document.getElementById('tab-' + tabKey);
        if (targetBody) targetBody.classList.add('active');

        // Ensure active tab is visible in scroll container on mobile devices
        tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════
     5. TELEMETRY LOG STREAM SIMULATOR
     ═══════════════════════════════════════════════════════════ */
  function setupTelemetryLogStream() {
    const stream = document.getElementById('logStream');
    if (!stream) return;

    const realisticEvents = [
      { tag: 'OK', text: 'Global Retailer Pipeline: Ingested 62,884 transactions ($55.76M gross rev).' },
      { tag: 'OK', text: 'Power BI dataset refresh: 100,000+ Olist transactions processed (0 errors).' },
      { tag: 'INFO', text: 'Recalculating RFM Customer Churn cohort matrices in memory...' },
      { tag: 'OK', text: 'Hotel Booking Analysis: Fact_HotelReservations index hit ratio 99.8%.' },
      { tag: 'OK', text: 'DAX KPI Measure evaluation: RevPAR & Cancellation Probability computed in 14ms.' },
      { tag: 'INFO', text: 'TomTom Traffic API: Ingested telemetry from 10 Lebanese highway corridors.' },
      { tag: 'OK', text: 'FIFA 2020 Analytics: Player valuation regression updated (R² = 0.912).' },
      { tag: 'OK', text: 'Automated data validation checks passed: 100% integrity across star schemas.' },
      { tag: 'INFO', text: 'Incremental partition merge completed: Fact_TrafficFlow updated.' }
    ];

    let eventIndex = 0;
    setInterval(() => {
      // Only append if tab is currently active and document is visible
      if (document.hidden) return;

      const activeLine = stream.querySelector('.log-line.active');
      const now = new Date();
      const timeStr = [
        now.getHours().toString().padStart(2, '0'),
        now.getMinutes().toString().padStart(2, '0'),
        now.getSeconds().toString().padStart(2, '0')
      ].join(':');

      const ev = realisticEvents[eventIndex % realisticEvents.length];
      eventIndex++;

      const newLine = document.createElement('div');
      newLine.className = 'log-line';
      newLine.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-tag ${ev.tag === 'OK' ? 'tag-ok' : 'tag-info'}">${ev.tag}</span> ${ev.text}`;

      if (activeLine) {
        stream.insertBefore(newLine, activeLine);
      } else {
        stream.appendChild(newLine);
      }

      // Keep maximum 8 lines in DOM
      const allLines = stream.querySelectorAll('.log-line:not(.active)');
      if (allLines.length > 7) {
        allLines[0].remove();
      }
    }, 4200);
  }

  /* ═══════════════════════════════════════════════════════════
     6. KPI NUMERICAL COUNTER
     ═══════════════════════════════════════════════════════════ */
  function setupCounters() {
    const counterElements = document.querySelectorAll('.metric-number[data-target]');
    if (!counterElements.length || !window.IntersectionObserver) return;

    function runCounter(el) {
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const duration = 850;
      const start = performance.now();

      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // Ease out cubic
        const current = Math.round(eased * target);
        el.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    counterElements.forEach(el => observer.observe(el));
  }

  /* ═══════════════════════════════════════════════════════════
     7. PROJECT CATEGORY FILTERING
     ═══════════════════════════════════════════════════════════ */
  function setupProjectFilters() {
    const tabs         = document.querySelectorAll('.filter-tab');
    const items        = Array.from(document.querySelectorAll('.project-item'));
    const techRow      = document.getElementById('cvTechFilterPills');
    const visibleElem  = document.getElementById('cvVisibleCount');
    const totalElem    = document.getElementById('cvTotalCount');
    const noResults    = document.getElementById('cvNoResults');
    if (!tabs.length || !items.length) return;

    if (totalElem) totalElem.textContent = String(items.length);

    let currentCategory = 'all';
    let currentTech     = 'all';

    // Normalize variant labels (e.g. "Python (Pandas)", "Power BI Desktop") into canonical stack pills
    const normalizeTech = (raw) => raw.replace(/\s*\([^)]*\)/g, '').replace(/\s+Desktop$/i, '').trim();

    // Derive tech-stack filter pills dynamically from .project-item .tech-tag elements in HTML
    const techCounts = new Map();
    items.forEach(item => {
      const seen = new Set();
      item.querySelectorAll('.tech-tag').forEach(tagEl => {
        const label = normalizeTech(tagEl.textContent.trim());
        const key = label.toLowerCase();
        if (!label || seen.has(key)) return;
        seen.add(key);
        const entry = techCounts.get(key) || { label, count: 0 };
        entry.count += 1;
        techCounts.set(key, entry);
      });
    });

    const recurringTechs = Array.from(techCounts.entries())
      .filter(([, info]) => info.count >= 2)
      .sort((a, b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label));

    const techPills = [];
    if (techRow && recurringTechs.length) {
      const prefix = document.createElement('span');
      prefix.className = 'tech-filter-label';
      prefix.textContent = 'Stack:';
      techRow.appendChild(prefix);

      const makePill = (key, label, count, isActive) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tech-filter-pill' + (isActive ? ' active' : '');
        btn.dataset.techFilter = key;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.textContent = label + ' ';
        const countSpan = document.createElement('span');
        countSpan.className = 'tech-filter-count';
        countSpan.textContent = String(count);
        btn.appendChild(countSpan);
        techRow.appendChild(btn);
        techPills.push(btn);
        return btn;
      };

      makePill('all', 'All Stacks', items.length, true);
      recurringTechs.forEach(([key, info]) => makePill(key, info.label, info.count, false));
    }

    function applyFilters() {
      let visibleCount = 0;
      items.forEach(item => {
        const category = item.dataset.category || '';
        const itemTechs = Array.from(item.querySelectorAll('.tech-tag')).map(el => normalizeTech(el.textContent.trim()).toLowerCase());
        const matchesCat = currentCategory === 'all' || category === currentCategory;
        const matchesTech = currentTech === 'all' || itemTechs.includes(currentTech);

        if (matchesCat && matchesTech) {
          item.classList.remove('hidden');
          if (item.classList.contains('reveal-pending')) {
            item.classList.remove('reveal-pending');
            item.classList.add('is-revealed');
          }
          visibleCount += 1;
        } else {
          item.classList.add('hidden');
        }
      });

      if (visibleElem) visibleElem.textContent = String(visibleCount);
      if (noResults) noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        currentCategory = tab.dataset.filter || 'all';
        applyFilters();
      });
    });

    techPills.forEach(pill => {
      pill.addEventListener('click', () => {
        techPills.forEach(p => {
          p.classList.remove('active');
          p.setAttribute('aria-pressed', 'false');
        });
        pill.classList.add('active');
        pill.setAttribute('aria-pressed', 'true');
        currentTech = pill.dataset.techFilter || 'all';
        applyFilters();
      });
    });
  }

  function setupProjectCaseStudies() {
    const modal = document.getElementById('projectModal');
    const canDialog = modal && typeof modal.showModal === 'function';

    if (!canDialog) {
      // Progressive enhancement fallback: expand inline spec box if <dialog> is unavailable
      document.querySelectorAll('.project-details-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const card = btn.closest('.project-item');
          if (!card) return;
          const expanded = card.classList.toggle('is-details-open');
          btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          btn.textContent = expanded ? 'Hide Spec' : 'Case Study';
        });
      });
      return;
    }

    const closeBtn       = document.getElementById('modalCloseBtn');
    const modalCategory  = document.getElementById('modalCategory');
    const modalImpact    = document.getElementById('modalImpact');
    const modalPreview   = document.getElementById('modalPreview');
    const modalTitle     = document.getElementById('modalTitle');
    const modalDesc      = document.getElementById('modalDesc');
    const modalSpecsWrap = document.getElementById('modalSpecsWrap');
    const modalTechTags  = document.getElementById('modalTechTags');
    const modalActions   = document.getElementById('modalActions');

    let lastTrigger = null;
    let pointerDownOnBackdrop = false;
    let supportsDisplayTransition;

    function canTransitionDisplay() {
      if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
      if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
        return false;
      }
      const probe = document.createElement('div');
      probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
      document.body.appendChild(probe);
      getComputedStyle(probe).display;
      probe.style.display = 'none';
      supportsDisplayTransition = getComputedStyle(probe).display === 'block';
      probe.remove();
      return supportsDisplayTransition;
    }

    async function closeModal() {
      if (!modal.open) return;
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      const supportsNativeExit = window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();

      if (!prefersReduced && !supportsNativeExit) {
        modal.setAttribute('data-closing', '');
        const animations = modal.getAnimations ? modal.getAnimations({ subtree: true }) : [];
        if (animations.length > 0) {
          await Promise.race([
            Promise.allSettled(animations.map(a => a.finished)),
            new Promise(r => setTimeout(r, 400))
          ]);
        }
        if (!modal.hasAttribute('data-closing')) return;
        modal.removeAttribute('data-closing');
      }

      modal.close();
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
        lastTrigger = null;
      }
    }

    function openProjectModal(card, triggerEl) {
      lastTrigger = triggerEl || card;
      modal.removeAttribute('data-closing');

      const pill    = card.querySelector('.project-meta-pill');
      const impact  = card.querySelector('.project-impact-badge');
      const title   = card.querySelector('.project-name');
      const desc    = card.querySelector('.project-abstract');
      const svg     = card.querySelector('.project-preview-media svg');
      const specBox = card.querySelector('.project-spec-box');

      if (modalCategory) modalCategory.textContent = pill ? pill.textContent.trim() : '';
      if (modalImpact) {
        modalImpact.textContent = impact ? impact.textContent.trim() : '';
        modalImpact.style.display = impact ? 'inline-flex' : 'none';
      }
      if (modalTitle) modalTitle.textContent = title ? title.textContent.trim() : '';
      if (modalDesc) modalDesc.textContent = desc ? desc.textContent.trim() : '';

      if (modalPreview) {
        modalPreview.replaceChildren();
        if (svg) modalPreview.appendChild(svg.cloneNode(true));
      }

      if (modalSpecsWrap) {
        modalSpecsWrap.replaceChildren();
        if (specBox) modalSpecsWrap.appendChild(specBox.cloneNode(true));
      }

      if (modalTechTags) {
        modalTechTags.replaceChildren();
        card.querySelectorAll('.tech-tags .tech-tag').forEach(tag => {
          modalTechTags.appendChild(tag.cloneNode(true));
        });
      }

      if (modalActions) {
        modalActions.replaceChildren();
        card.querySelectorAll('.project-actions a').forEach(link => {
          modalActions.appendChild(link.cloneNode(true));
        });
      }

      modal.showModal();
      if (closeBtn) closeBtn.focus();
    }

    document.querySelectorAll('.project-item').forEach(card => {
      const detailsBtn = card.querySelector('.project-details-btn');
      if (detailsBtn) {
        detailsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openProjectModal(card, detailsBtn);
        });
      }

      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button, input, select, textarea')) return;
        openProjectModal(card, detailsBtn || card);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeModal();
    });

    modal.addEventListener('pointerdown', (e) => {
      pointerDownOnBackdrop = (e.target === modal);
    });
    modal.addEventListener('click', (e) => {
      if (pointerDownOnBackdrop && e.target === modal) {
        closeModal();
      }
      pointerDownOnBackdrop = false;
    });
  }

  function setupScrollReveal() {
    const targets = document.querySelectorAll('.project-item, .credential-card, .taxonomy-col');
    if (!targets.length) return;

    // Strictly gate behind prefers-reduced-motion: no-preference so content is never left hidden
    const motionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!motionQuery || !motionQuery.matches || !('IntersectionObserver' in window)) {
      return;
    }

    const revealElement = (el) => {
      if (!el.classList.contains('reveal-pending')) return;
      el.classList.remove('reveal-pending');
      el.classList.add('is-revealed');
      const cleanup = () => el.classList.remove('is-revealed');
      el.addEventListener('transitionend', cleanup, { once: true });
      setTimeout(cleanup, 460);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          revealElement(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 160px 0px' });

    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    targets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top > viewportHeight + 120) {
        el.classList.add('reveal-pending');
        observer.observe(el);
      }
    });

    const onMotionChange = (e) => {
      if (!e.matches) {
        observer.disconnect();
        document.querySelectorAll('.reveal-pending').forEach(el => {
          el.classList.remove('reveal-pending', 'is-revealed');
        });
      }
    };

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', onMotionChange);
    }
  }

  function setupTimelineFilters() {
    const pills = document.querySelectorAll('.timeline-filter-pill');
    const entries = document.querySelectorAll('#cvTimeline .role-entry');
    if (!pills.length || !entries.length) return;

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const mode = pill.dataset.timelineFilter;
        entries.forEach(entry => {
          const kind = entry.dataset.kind;
          entry.classList.toggle('hidden', mode !== 'all' && kind !== mode);
        });
      });
    });
  }

  function setupDownloadCv() {
    const buttons = [
      document.getElementById('downloadCvBtn'),
      document.getElementById('drawerDownloadCvBtn')
    ].filter(Boolean);

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        showToast('Downloading Ghady_Tayeh_CV.pdf...', 'success', 2000);
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════
     8. SCROLL SPY & NAVIGATION DOCK SYNC
     ═══════════════════════════════════════════════════════════ */
  function setupScrollSpy() {
    const targets = Array.from(document.querySelectorAll('#about, #projects, #cv-skills, #experience, #skills, #contact'));
    const navItems = Array.from(document.querySelectorAll('.nav-item'));
    const dockItems = Array.from(document.querySelectorAll('.dock-item[data-section]'));
    if (!targets.length) return;

    let ticking = false;
    const updateActive = () => {
      ticking = false;
      const navHeight = masthead ? masthead.offsetHeight : 68;
      const probeY = navHeight + Math.min(window.innerHeight * 0.25, 180);
      const atBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 24);

      let activeId = targets[0].id;
      if (atBottom) {
        activeId = targets[targets.length - 1].id;
      } else {
        for (const target of targets) {
          if (target.getBoundingClientRect().top <= probeY) {
            activeId = target.id;
          }
        }
      }

      navItems.forEach(item => {
        const href = item.getAttribute('href');
        const matches = href === '#' + activeId || (href === '#cv-skills' && (activeId === 'experience' || activeId === 'skills'));
        item.classList.toggle('active', matches);
      });
      dockItems.forEach(item => {
        const sec = item.getAttribute('data-section');
        const matches = sec === activeId || (sec === 'exp' && activeId === 'experience');
        item.classList.toggle('active', matches);
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateActive);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActive();
  }

  /* ═══════════════════════════════════════════════════════════
     9. ACCESSIBLE MOBILE MENU & SMOOTH IN-PAGE NAVIGATION
     ═══════════════════════════════════════════════════════════ */
  function setupMobileMenu() {
    const nav = document.getElementById('mastheadNav');
    const backdrop = document.getElementById('navBackdrop');
    if (!menuToggle || !nav) return;

    function openMenu() {
      nav.classList.add('open');
      if (backdrop) backdrop.classList.add('open');
      menuToggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('nav-open');
    }

    function closeMenu() {
      nav.classList.remove('open');
      if (backdrop) backdrop.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    }

    function toggleMenu() {
      const isOpen = nav.classList.contains('open');
      isOpen ? closeMenu() : openMenu();
    }

    menuToggle.addEventListener('click', toggleMenu);

    if (backdrop) {
      backdrop.addEventListener('click', closeMenu);
    }

    // Close when Escape key is pressed
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Automatically close drawer when window is resized past mobile breakpoint
    const mediaQuery = window.matchMedia('(min-width: 1081px)');
    const handleBreakpoint = (e) => {
      if (e.matches && nav.classList.contains('open')) {
        closeMenu();
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleBreakpoint);
    } else {
      window.addEventListener('resize', () => {
        if (window.innerWidth > 1080 && nav.classList.contains('open')) {
          closeMenu();
        }
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════
     10. SMOOTH SCROLLING & BOTTOM DOCK ACTIONS
     ═══════════════════════════════════════════════════════════ */
  function setupSmoothScroll() {
    // Intercept in-page hash links for guaranteed smooth navigation across browsers
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();

          // Close mobile menu drawer if open
          const nav = document.getElementById('mastheadNav');
          const backdrop = document.getElementById('navBackdrop');
          if (nav && nav.classList.contains('open')) {
            nav.classList.remove('open');
            if (backdrop) backdrop.classList.remove('open');
            if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('nav-open');
          }

          target.scrollIntoView({ behavior: 'smooth' });
          if (window.history && window.history.pushState) {
            window.history.pushState(null, null, href);
          }
        }
      });
    });

    // Floating mobile dock "Top" action button
    const dockTopBtn = document.getElementById('dockScrollTop');
    if (dockTopBtn) {
      dockTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.history && window.history.pushState) {
          window.history.pushState(null, null, '#hero');
        }
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════
     11. MOBILE PROGRESSIVE DISCLOSURE & ACCORDIONS
     ═══════════════════════════════════════════════════════════ */
  function setupMobileCollapsibles() {
    // 1. Hero Architecture Inspector / Terminal Toggle on Mobile
    const archInspector = document.getElementById('archInspector');
    const archToggleBtn = document.getElementById('terminalMobileToggle');
    const archHeader = archInspector ? archInspector.querySelector('.terminal-header') : null;

    function toggleArchInspector(e) {
      if (window.innerWidth > 768) return; // Keep fully open on desktop
      if (!archInspector) return;
      const isExpanded = archInspector.classList.toggle('is-expanded');
      if (archToggleBtn) {
        archToggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        const text = archToggleBtn.querySelector('.toggle-text');
        if (text) text.textContent = isExpanded ? 'Hide Spec' : 'Inspect Spec';
      }
    }

    if (archToggleBtn) {
      archToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleArchInspector();
      });
    }
    if (archHeader) {
      archHeader.addEventListener('click', toggleArchInspector);
    }

    // 2. About Dossier Extended Background Toggle
    const aboutToggleBtn = document.getElementById('aboutToggleBtn');
    const aboutExtended = document.getElementById('aboutExtended');
    if (aboutToggleBtn && aboutExtended) {
      aboutToggleBtn.addEventListener('click', () => {
        const isExpanded = aboutExtended.classList.toggle('is-expanded');
        aboutToggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        const label = aboutToggleBtn.querySelector('.toggle-label');
        if (label) {
          label.textContent = isExpanded ? 'Show Less' : 'Read Full Background';
        }
      });
    }

    // 3. Experience Past Roles Deliverables Toggles
    document.querySelectorAll('.role-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('aria-controls');
        const targetEl = targetId ? document.getElementById(targetId) : btn.previousElementSibling;
        if (!targetEl) return;
        const isExpanded = targetEl.classList.toggle('is-expanded');
        btn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        const label = btn.querySelector('.toggle-label');
        if (label) {
          label.textContent = isExpanded ? 'Show Less' : 'More deliverables & tech';
        }
      });
    });

    // 4. Skills Taxonomy Accordion (Desktop & Mobile)
    document.querySelectorAll('.taxonomy-col').forEach(col => {
      const header = col.querySelector('.col-header');
      if (!header) return;

      const toggleAction = () => {
        const isCurrentlyExpanded = col.classList.contains('is-expanded');
        col.classList.toggle('is-expanded', !isCurrentlyExpanded);
        header.setAttribute('aria-expanded', !isCurrentlyExpanded ? 'true' : 'false');
      };

      header.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleAction();
      });

      col.addEventListener('click', (e) => {
        if (window.innerWidth > 768) return;
        // If clicking within the expanded body, allow text selection and link clicks
        if (col.classList.contains('is-expanded') && e.target.closest('.col-collapse-wrapper')) return;
        toggleAction();
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════
     10. CONTACT FORM DISPATCH (EmailJS + Validation)
     ═══════════════════════════════════════════════════════════ */
  function setupContactForm() {
    if (!contactForm) return;

    function validateEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function setFieldError(fieldId, errorId, msg) {
      const field = document.getElementById(fieldId);
      const error = document.getElementById(errorId);
      if (!field || !error) return;
      const hasError = !!msg;
      field.classList.toggle('error', hasError);
      if (hasError) {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', errorId);
      } else {
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      }
      error.textContent = msg || '';
    }

    [['name', 'nameError'], ['email', 'emailError'], ['message', 'messageError']].forEach(([fId, eId]) => {
      const el = document.getElementById(fId);
      if (el) {
        el.addEventListener('input', () => {
          if (el.classList.contains('error')) setFieldError(fId, eId, '');
        });
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      let firstInvalidId = null;

      const name    = document.getElementById('name').value.trim();
      const email   = document.getElementById('email').value.trim();
      const subject = document.getElementById('subject').value.trim();
      const message = document.getElementById('message').value.trim();

      // Field Validations
      if (!name) {
        setFieldError('name', 'nameError', 'Full name is required.');
        valid = false;
        firstInvalidId = firstInvalidId || 'name';
      } else {
        setFieldError('name', 'nameError', '');
      }

      if (!email) {
        setFieldError('email', 'emailError', 'Business email is required.');
        valid = false;
        firstInvalidId = firstInvalidId || 'email';
      } else if (!validateEmail(email)) {
        setFieldError('email', 'emailError', 'Enter a valid corporate email address.');
        valid = false;
        firstInvalidId = firstInvalidId || 'email';
      } else {
        setFieldError('email', 'emailError', '');
      }

      if (!message) {
        setFieldError('message', 'messageError', 'Message details are required.');
        valid = false;
        firstInvalidId = firstInvalidId || 'message';
      } else {
        setFieldError('message', 'messageError', '');
      }

      if (!valid) {
        const firstEl = firstInvalidId && document.getElementById(firstInvalidId);
        if (firstEl) firstEl.focus();
        return;
      }

      const submitBtn = document.getElementById('submitBtn');
      const btnText = submitBtn.querySelector('.btn-text');
      submitBtn.disabled = true;
      if (btnText) btnText.textContent = 'Transmitting...';

      // EmailJS Send
      emailjs.send('service_hou8hgs', 'template_54l8jur', {
        from_name: name,
        from_email: email,
        subject: subject || 'Portfolio Contact Inquiry',
        message: message
      })
      .then(() => {
        contactForm.reset();
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = 'Send Verified Message';

        const successBanner = document.getElementById('formSuccess');
        if (successBanner) {
          successBanner.classList.add('show');
          setTimeout(() => successBanner.classList.remove('show'), 6000);
        }
        showToast('Message transmitted successfully. I will be in touch.', 'success');
      })
      .catch((err) => {
        console.error('EmailJS Transmission Error:', err);
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = 'Send Verified Message';
        showToast('Transmission failure. Please email Ghadytayeh7@gmail.com directly.', 'error', 4500);
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════
     12. BOOTSTRAP INITIALIZATION
     ═══════════════════════════════════════════════════════════ */
  function init() {
    initTheme();
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (currentYearElem) currentYearElem.textContent = new Date().getFullYear();

    setupClipboardCopy();
    setupArchitectureTabs();
    setupTelemetryLogStream();
    setupCounters();
    setupProjectFilters();
    setupProjectCaseStudies();
    setupScrollReveal();
    setupTimelineFilters();
    setupDownloadCv();
    setupScrollSpy();
    setupMobileMenu();
    setupSmoothScroll();
    setupMobileCollapsibles();
    setupContactForm();
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();

})();
