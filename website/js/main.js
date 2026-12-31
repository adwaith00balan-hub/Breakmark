// ==========================================================================
// BreakMark Website — Main Orchestrator
// ==========================================================================
import { initTierShowcase } from './tier-showcase.js';

document.addEventListener('DOMContentLoaded', () => {
  initTierShowcase();

  // Dark-Mode Cursor Spotlight Hover (Strictly Navbar & Footer Canopies Only)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.nav-canopy-shell, .footer-canopy-shell').forEach((shell) => {
      const updateSpot = (e) => {
        const rect = shell.getBoundingClientRect();
        shell.style.setProperty('--spot-x', `${(e.clientX - rect.left).toFixed(1)}px`);
        shell.style.setProperty('--spot-y', `${(e.clientY - rect.top).toFixed(1)}px`);
      };
      shell.addEventListener('pointerenter', (e) => {
        updateSpot(e);
        shell.style.setProperty('--spot-opacity', '1');
      });
      shell.addEventListener('pointermove', updateSpot, { passive: true });
      shell.addEventListener('pointerleave', () => {
        shell.style.setProperty('--spot-opacity', '0');
      });
    });
  }

  // On-Appear Scroll Reveal (Idle Narrative & Closing Section)
  document.documentElement.classList.add('bm-anim-ready');
  const scrollReveals = Array.from(document.querySelectorAll('.bm-reveal'));
  if (scrollReveals.length) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      scrollReveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, {
        threshold: 0.14,
        rootMargin: '0px 0px -6% 0px'
      });
      scrollReveals.forEach((el) => revealObserver.observe(el));
    }
  }

  // Hero U-Curve Single Continuous Path + Radial Screen 1 Brand Spotlight Sweep
  const heroStage = document.querySelector('.hero-u-stage');
  const heroSvg = document.getElementById('heroUSvg');
  if (heroStage && heroSvg) {
    const cavityPath = document.getElementById('heroUCavityPath');
    const unifiedPaths = heroSvg.querySelectorAll('.hero-u-continuous-path');
    const measurePath = document.getElementById('heroUMeasurePath') || unifiedPaths[0];
    const filterNodes = heroSvg.querySelectorAll('.hero-u-filter');
    const radialRimGrad = document.getElementById('heroRadialRimGrad');
    const radialMidGrad = document.getElementById('heroRadialMidGrad');
    const radialHaloGrad = document.getElementById('heroRadialHaloGrad');
    const radialHaloEl = document.getElementById('heroRadialHalo');
    const radialBloomGroup = document.getElementById('heroRadialBloomGroup');

    let sampledCurvePoints = [];
    let currentSvgW = 1440;
    let currentYTop = 24;
    let currentHaloR = 260;
    let cachedDurationMs = 9000;
    let cachedBloomMax = 0.85;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let rafId = null;

    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const parseDurationMs = (raw) => {
      const val = String(raw || '').trim();
      if (!val) return 9000;
      const num = parseFloat(val);
      if (!Number.isFinite(num) || num <= 0) return 9000;
      return val.endsWith('ms') ? num : num * 1000;
    };

    const syncCurveTokens = () => {
      const cs = getComputedStyle(document.documentElement);
      cachedDurationMs = parseDurationMs(cs.getPropertyValue('--bm-specular-duration'));
      const rawOpacity = parseFloat(cs.getPropertyValue('--bm-specular-bloom-opacity'));
      cachedBloomMax = Number.isFinite(rawOpacity) ? Math.min(1, Math.max(0, rawOpacity)) : 0.85;
    };

    const updateHeroCurveGeometry = () => {
      const stageRect = heroStage.getBoundingClientRect();
      const svgRect = heroSvg.getBoundingClientRect();
      const svgW = Math.max(svgRect.width || document.documentElement.clientWidth || window.innerWidth || 1440, 320);
      const stageW = Math.max(stageRect.width || heroStage.offsetWidth || Math.min(svgW - 40, 1160), 280);
      const stageH = Math.max(stageRect.height || heroStage.offsetHeight || 460, 200);
      const stageLeft = stageRect.width > 0 && svgRect.width > 0
        ? (stageRect.left - svgRect.left)
        : (svgW - stageW) / 2;

      const scaleX = stageW / 1200;
      const scaleY = stageH / 460;
      const px = (u) => (stageLeft + u * scaleX).toFixed(2);
      const py = (v) => (v * scaleY).toFixed(2);

      const yTop = py(24);
      const yCtrl = py(330);
      const yBottom = py(426);

      const unifiedD = [
        `M 0 ${yTop}`,
        `L ${px(24)} ${yTop}`,
        `C ${px(24)} ${yCtrl}, ${px(100)} ${yBottom}, ${px(260)} ${yBottom}`,
        `L ${px(940)} ${yBottom}`,
        `C ${px(1100)} ${yBottom}, ${px(1176)} ${yCtrl}, ${px(1176)} ${yTop}`,
        `L ${svgW.toFixed(2)} ${yTop}`
      ].join(' ');

      const cavityD = [
        `M ${px(0)} ${yTop}`,
        `L ${px(24)} ${yTop}`,
        `C ${px(24)} ${yCtrl}, ${px(100)} ${yBottom}, ${px(260)} ${yBottom}`,
        `L ${px(940)} ${yBottom}`,
        `C ${px(1100)} ${yBottom}, ${px(1176)} ${yCtrl}, ${px(1176)} ${yTop}`,
        `L ${px(1200)} ${yTop} Z`
      ].join(' ');

      heroSvg.setAttribute('viewBox', `0 0 ${svgW.toFixed(2)} ${stageH.toFixed(2)}`);

      filterNodes.forEach((f) => {
        f.setAttribute('x', '-320');
        f.setAttribute('y', '-320');
        f.setAttribute('width', (svgW + 640).toFixed(0));
        f.setAttribute('height', (stageH + 680).toFixed(0));
      });

      if (cavityPath) cavityPath.setAttribute('d', cavityD);
      unifiedPaths.forEach((pathEl) => pathEl.setAttribute('d', unifiedD));

      currentSvgW = svgW;
      currentYTop = parseFloat(yTop);
      currentHaloR = Math.max(190, Math.min(280, svgW * 0.19));

      const rimR = (currentHaloR * 0.88).toFixed(1);
      const midR = (currentHaloR * 1.10).toFixed(1);
      const haloR = currentHaloR.toFixed(1);
      if (radialRimGrad) radialRimGrad.setAttribute('r', rimR);
      if (radialMidGrad) radialMidGrad.setAttribute('r', midR);
      if (radialHaloGrad) radialHaloGrad.setAttribute('r', haloR);
      if (radialHaloEl) radialHaloEl.setAttribute('r', haloR);

      if (measurePath && typeof measurePath.getTotalLength === 'function') {
        const totalLen = measurePath.getTotalLength();
        const steps = 160;
        const pts = [];
        if (totalLen > 0) {
          for (let i = 0; i <= steps; i++) {
            const pt = measurePath.getPointAtLength((i / steps) * totalLen);
            pts.push({ x: pt.x, y: pt.y });
          }
        }
        sampledCurvePoints = pts;
      }

      syncCurveTokens();
    };

    const getCurvePointAtProgress = (u) => {
      if (u <= 0) {
        return { x: -currentHaloR * 0.65 * Math.abs(u / 0.06), y: currentYTop };
      }
      if (u >= 1) {
        return { x: currentSvgW + currentHaloR * 0.65 * ((u - 1) / 0.06), y: currentYTop };
      }
      if (!sampledCurvePoints.length) {
        return { x: u * currentSvgW, y: currentYTop };
      }
      const scaledIdx = u * (sampledCurvePoints.length - 1);
      const i0 = Math.floor(scaledIdx);
      const i1 = Math.min(sampledCurvePoints.length - 1, i0 + 1);
      const frac = scaledIdx - i0;
      const p0 = sampledCurvePoints[i0];
      const p1 = sampledCurvePoints[i1];
      return {
        x: p0.x + (p1.x - p0.x) * frac,
        y: p0.y + (p1.y - p0.y) * frac
      };
    };

    const stopRadialSweep = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (radialBloomGroup) radialBloomGroup.setAttribute('opacity', '0');
      if (radialHaloEl) radialHaloEl.setAttribute('opacity', '0');
    };

    const tickRadialSweep = (now) => {
      rafId = null;
      if (reducedMotionMq.matches || !isHeroVisible || !isTabVisible) {
        stopRadialSweep();
        return;
      }

      const cycleT = ((now % cachedDurationMs) / cachedDurationMs);
      // 0.00 -> 0.84: active left-to-right radial sweep across wings & lower U-curve; 0.84 -> 1.00: pause
      if (cycleT >= 0.85) {
        if (radialBloomGroup) radialBloomGroup.setAttribute('opacity', '0');
        if (radialHaloEl) radialHaloEl.setAttribute('opacity', '0');
      } else {
        const sweepP = cycleT / 0.85; // 0 -> 1 over active travel
        const u = -0.05 + sweepP * 1.10; // enter gently offscreen left (-0.05) -> exit gently offscreen right (+1.05)
        const pt = getCurvePointAtProgress(u);
        const cxStr = pt.x.toFixed(1);
        const cyStr = pt.y.toFixed(1);

        const fadeIn = Math.min(1, sweepP / 0.09);
        const fadeOut = Math.min(1, (1 - sweepP) / 0.11);
        const env = Math.max(0, Math.min(fadeIn, fadeOut)) * cachedBloomMax;

        if (radialRimGrad) {
          radialRimGrad.setAttribute('cx', cxStr);
          radialRimGrad.setAttribute('cy', cyStr);
        }
        if (radialMidGrad) {
          radialMidGrad.setAttribute('cx', cxStr);
          radialMidGrad.setAttribute('cy', cyStr);
        }
        if (radialHaloGrad) {
          radialHaloGrad.setAttribute('cx', cxStr);
          radialHaloGrad.setAttribute('cy', cyStr);
        }
        if (radialHaloEl) {
          radialHaloEl.setAttribute('cx', cxStr);
          radialHaloEl.setAttribute('cy', cyStr);
          radialHaloEl.setAttribute('opacity', (env * 0.92).toFixed(3));
        }
        if (radialBloomGroup) {
          radialBloomGroup.setAttribute('opacity', env.toFixed(3));
        }
      }

      rafId = requestAnimationFrame(tickRadialSweep);
    };

    const ensureRadialSweep = () => {
      if (reducedMotionMq.matches || !isHeroVisible || !isTabVisible) {
        stopRadialSweep();
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tickRadialSweep);
      }
    };

    updateHeroCurveGeometry();
    if ('ResizeObserver' in window) {
      const heroRo = new ResizeObserver(updateHeroCurveGeometry);
      heroRo.observe(heroStage);
      heroRo.observe(document.documentElement);
    }
    if ('IntersectionObserver' in window) {
      const heroVisIo = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          isHeroVisible = entry.isIntersecting;
        }
        ensureRadialSweep();
      }, { threshold: 0.01 });
      heroVisIo.observe(heroStage);
    }
    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
      ensureRadialSweep();
    });
    if (typeof reducedMotionMq.addEventListener === 'function') {
      reducedMotionMq.addEventListener('change', ensureRadialSweep);
    }
    window.addEventListener('resize', updateHeroCurveGeometry, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateHeroCurveGeometry).catch(() => { });
    }
    ensureRadialSweep();
  }

  // Dynamic Scroll-Aware Navbar: hides upward on scroll down, glides down on scroll up
  const navbar = document.querySelector('.site-top-nav');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavMenu = document.getElementById('mobileNavMenu');

  if (navbar) {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const setNavHidden = (hidden) => {
      const wasHidden = document.body.classList.contains('nav-is-hidden');
      if (hidden) {
        navbar.classList.add('nav-hidden');
        document.body.classList.add('nav-is-hidden');
        if (mobileNavMenu) mobileNavMenu.classList.add('hidden');
      } else {
        navbar.classList.remove('nav-hidden');
        document.body.classList.remove('nav-is-hidden');
      }
      if (wasHidden !== hidden) {
        window.dispatchEvent(new CustomEvent('bm:nav-visibility-changed'));
      }
    };

    const updateNavVisibility = () => {
      ticking = false;
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;

      if (currentY < 48) {
        setNavHidden(false);
      } else if (delta > 6) {
        setNavHidden(true);
      } else if (delta < -10) {
        setNavHidden(false);
      }

      lastScrollY = currentY;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateNavVisibility);
      }
    }, { passive: true });
  }

  // Mobile navigation hamburger toggle
  if (mobileMenuBtn && mobileNavMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileNavMenu.classList.toggle('hidden');
    });

    mobileNavMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNavMenu.classList.add('hidden');
      });
    });
  }

  // Interactive Auto-Pause on Away + Repeatable Scroll-Triggered Off->On + Stepper (Exact App Behavior)
  const idleSection = document.getElementById('idle');
  const idleGlassCard = idleSection ? idleSection.querySelector('.idle-glass-container') : null;
  const toggleAfk = document.getElementById('websiteToggleAfk');
  const afkSubpanel = document.getElementById('websiteAfkSubpanel');
  const idleMinsDisplay = document.getElementById('websiteIdleMins');
  const btnDec = document.getElementById('websiteBtnDec');
  const btnInc = document.getElementById('websiteBtnInc');

  if (toggleAfk && afkSubpanel) {
    document.documentElement.classList.add('bm-anim-ready');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let userManuallyToggledIdle = false;
    let hasTriggeredForCurrentVisit = false;
    let hasFlippedIn = false;
    let autoToggleTimer = null;

    const applyAfkState = (isEnabled) => {
      if (isEnabled) {
        afkSubpanel.style.opacity = '1';
        afkSubpanel.style.pointerEvents = 'auto';
      } else {
        afkSubpanel.style.opacity = '0.35';
        afkSubpanel.style.pointerEvents = 'none';
      }
    };

    const getIdleFlipDurationMs = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--bm-idle-flip-duration').trim();
      const num = parseFloat(raw);
      if (!Number.isFinite(num) || num <= 0) return 720;
      return raw.endsWith('ms') ? num : num * 1000;
    };

    // Start in OFF state cleanly on initial load
    toggleAfk.checked = false;
    applyAfkState(false);

    if (reducedMotionMq.matches && idleGlassCard) {
      idleGlassCard.classList.add('is-flipped-in');
      hasFlippedIn = true;
    }

    toggleAfk.addEventListener('change', (e) => {
      if (e.isTrusted) {
        userManuallyToggledIdle = true;
        if (autoToggleTimer) {
          clearTimeout(autoToggleTimer);
          autoToggleTimer = null;
        }
      }
      applyAfkState(e.target.checked);
    });

    const idleObserveTarget = idleGlassCard || idleSection;
    const syncIdleScrollAnimation = () => {
      if (!idleObserveTarget) return;
      const rect = idleObserveTarget.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;

      // Reset quietly back to Off only once scrolled completely outside the viewport
      const isCompletelyOffscreen = rect.bottom <= 0 || rect.top >= vh;
      if (isCompletelyOffscreen) {
        if (autoToggleTimer) {
          clearTimeout(autoToggleTimer);
          autoToggleTimer = null;
        }
        hasTriggeredForCurrentVisit = false;
        if (!userManuallyToggledIdle && toggleAfk.checked) {
          toggleAfk.checked = false;
          applyAfkState(false);
        }
        return;
      }

      // First flip the Auto-Pause card cleanly into place (~34deg -> 0deg), then turn the toggle On
      const isInViewBand = rect.top < vh * 0.76 && rect.bottom > vh * 0.22;
      if (!isInViewBand) return;

      const justStartedFlip = Boolean(idleGlassCard && !hasFlippedIn);
      if (justStartedFlip) {
        hasFlippedIn = true;
        idleGlassCard.classList.add('is-flipped-in');
      }

      if (userManuallyToggledIdle || hasTriggeredForCurrentVisit) return;
      hasTriggeredForCurrentVisit = true;
      const delayMs = reducedMotionMq.matches
        ? 0
        : (justStartedFlip ? getIdleFlipDurationMs() + 140 : 420);

      if (autoToggleTimer) clearTimeout(autoToggleTimer);
      autoToggleTimer = setTimeout(() => {
        autoToggleTimer = null;
        if (userManuallyToggledIdle) return;
        const liveRect = idleObserveTarget.getBoundingClientRect();
        const liveVh = window.innerHeight || document.documentElement.clientHeight || 800;
        if (liveRect.bottom <= 0 || liveRect.top >= liveVh) return;
        toggleAfk.checked = true;
        applyAfkState(true);
      }, delayMs);
    };

    if (idleObserveTarget && 'IntersectionObserver' in window) {
      const idleObserver = new IntersectionObserver(syncIdleScrollAnimation, {
        threshold: [0, 0.2, 0.45, 0.8]
      });
      idleObserver.observe(idleObserveTarget);
    }
    window.addEventListener('scroll', syncIdleScrollAnimation, { passive: true });
    window.addEventListener('resize', syncIdleScrollAnimation, { passive: true });
    requestAnimationFrame(syncIdleScrollAnimation);
  }

  if (idleMinsDisplay && btnDec && btnInc) {
    let currentMins = 3;
    const renderMins = () => {
      idleMinsDisplay.textContent = currentMins.toString().padStart(2, '0');
    };
    btnDec.addEventListener('click', () => {
      if (currentMins > 1) {
        currentMins--;
        renderMins();
      }
    });
    btnInc.addEventListener('click', () => {
      if (currentMins < 15) {
        currentMins++;
        renderMins();
      }
    });
  }

  // Footer One-Click Email Copy Action
  const footerCopyBtn = document.getElementById('footerEmailCopyBtn');
  const footerCopyAnnouncer = document.getElementById('footerEmailCopyAnnouncer');
  if (footerCopyBtn) {
    let copyResetTimer = null;

    const fallbackCopyText = (text) => {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(helper);
      }
    };

    footerCopyBtn.addEventListener('click', async () => {
      const emailText = footerCopyBtn.dataset.copyEmail || 'adwaithb243@gmail.com';
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(emailText);
        } else {
          fallbackCopyText(emailText);
        }
      } catch {
        fallbackCopyText(emailText);
      }

      footerCopyBtn.classList.add('is-copied');
      footerCopyBtn.setAttribute('aria-label', `Copied ${emailText} to clipboard`);
      if (footerCopyAnnouncer) {
        footerCopyAnnouncer.textContent = `Copied ${emailText} to clipboard`;
      }

      if (copyResetTimer) clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        footerCopyBtn.classList.remove('is-copied');
        footerCopyBtn.setAttribute('aria-label', `Copy email address ${emailText}`);
        if (footerCopyAnnouncer) {
          footerCopyAnnouncer.textContent = '';
        }
      }, 1800);
    });
  }

  // Release Notes, Privacy Policy & MIT License Modal
  const releaseModal = document.getElementById('bmReleaseModal');
  if (releaseModal) {
    const GITHUB_REPO = 'adwaith00balan-hub/BreakMark';
    const RELEASES_FALLBACK_URL = `https://github.com/${GITHUB_REPO}/releases/latest/download/BreakMark_1.0.0_x64-setup.exe`;
    const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

    const osSwitcherEl = document.getElementById('bmModalOsSwitcher');
    const osTabs = Array.from(releaseModal.querySelectorAll('[data-modal-os]'));
    const legalTabs = Array.from(releaseModal.querySelectorAll('[data-legal-tab]'));
    const legalPanels = Array.from(releaseModal.querySelectorAll('[data-legal-panel]'));
    const versionEyebrowEl = document.getElementById('bmModalVersionEyebrow');
    const modalTitleEl = document.getElementById('bmReleaseModalTitle');
    const buildTargetEl = document.getElementById('bmModalBuildTarget');
    const trayNoteEl = document.getElementById('bmModalTrayNote');
    const smartScreenTipEl = document.getElementById('bmModalSmartScreenTip');
    const downloadBtnTextEl = document.getElementById('bmModalDownloadBtnText');
    const downloadLinkEl = document.getElementById('bmModalDownloadLink');
    const licenseDetailsEl = document.getElementById('bmModalLicenseDetails');
    const privacyBoxEl = document.getElementById('bmModalPrivacyBox');
    const modalScrollBodyEl = document.getElementById('bmModalScrollBody');

    let currentModalOs = 'windows';
    let releaseLookupPromise = null;
    let releaseVersionTag = 'v1.0.0';

    const selectLegalTab = (tabKey) => {
      const activeKey = tabKey === 'license' ? 'license' : 'privacy';
      legalTabs.forEach((tab) => {
        const isSelected = tab.dataset.legalTab === activeKey;
        tab.classList.toggle('is-active', isSelected);
        tab.setAttribute('aria-selected', String(isSelected));
      });
      legalPanels.forEach((panel) => {
        const isInactive = panel.dataset.legalPanel !== activeKey;
        panel.classList.toggle('bm-legal-panel-inactive', isInactive);
        panel.setAttribute('aria-hidden', String(isInactive));
        panel.inert = isInactive;
      });
      if (modalScrollBodyEl) modalScrollBodyEl.scrollTop = 0;
    };

    const platformSpecs = {
      windows: {
        target: 'Windows 10 / 11 (x64) · NSIS Installer (.exe)',
        tray: 'Lives quietly in your <strong class="text-white font-medium">Windows System Tray</strong> (bottom-right) with zero background network requests, zero telemetry, and zero account setup.',
        tip: 'Tip: On Windows SmartScreen, click <em class="text-[#CCCCCC] not-italic">More info → Run anyway</em> for new indie builds.',
        btnText: 'Download Windows (.exe)',
        href: RELEASES_FALLBACK_URL,
        sizeLabel: ''
      },
      macos: {
        target: 'macOS 12+ (Apple Silicon & Intel) · Universal (.dmg)',
        tray: 'Lives cleanly in your <strong class="text-white font-medium">macOS Menu Bar</strong> (top-right) and hides its Dock icon when closed—100% offline with zero telemetry.',
        tip: 'Tip: On macOS Gatekeeper, right-click the app → <em class="text-[#CCCCCC] not-italic">Open</em> on first launch if unsigned.',
        btnText: 'Download macOS (.dmg)',
        href: RELEASES_FALLBACK_URL,
        sizeLabel: ''
      }
    };

    const formatFileSize = (bytes) => {
      if (!Number.isFinite(bytes) || bytes <= 0) return '';
      const mb = bytes / (1024 * 1024);
      return `${mb >= 10 ? mb.toFixed(0) : mb.toFixed(1)} MB`;
    };

    const selectModalPlatform = (os) => {
      const isSwitcherHidden = osSwitcherEl ? osSwitcherEl.hidden : true;
      currentModalOs = (!isSwitcherHidden && os === 'macos') ? 'macos' : 'windows';
      const spec = platformSpecs[currentModalOs];
      osTabs.forEach((tab) => {
        tab.classList.toggle('is-active', tab.dataset.modalOs === currentModalOs);
      });
      if (versionEyebrowEl) {
        versionEyebrowEl.textContent = `BreakMark ${releaseVersionTag} · Tauri Desktop Utility`;
      }
      if (buildTargetEl) {
        buildTargetEl.textContent = spec.sizeLabel ? `${spec.target} · ${spec.sizeLabel}` : spec.target;
      }
      if (trayNoteEl) trayNoteEl.innerHTML = spec.tray;
      if (smartScreenTipEl) smartScreenTipEl.innerHTML = spec.tip;
      if (downloadBtnTextEl) downloadBtnTextEl.textContent = spec.btnText;
      if (downloadLinkEl) downloadLinkEl.setAttribute('href', spec.href);
    };

    const resolveLatestReleaseAssets = () => {
      if (releaseLookupPromise) return releaseLookupPromise;
      releaseLookupPromise = (async () => {
        try {
        const res = await fetch(RELEASES_API_URL, {
          headers: { Accept: 'application/vnd.github+json' }
        });
        if (!res.ok) return;
        const release = await res.json();
        const assets = Array.isArray(release.assets) ? release.assets : [];

        if (typeof release.tag_name === 'string' && release.tag_name.trim()) {
          releaseVersionTag = release.tag_name.trim();
        }

        const winAsset =
          assets.find((a) => /-setup\.exe$/i.test(a.name || '')) ||
          assets.find((a) => /\.exe$/i.test(a.name || ''));
        const macAsset =
          assets.find((a) => /universal\.dmg$/i.test(a.name || '')) ||
          assets.find((a) => /\.dmg$/i.test(a.name || ''));

        if (winAsset && winAsset.browser_download_url) {
          platformSpecs.windows.href = winAsset.browser_download_url;
          platformSpecs.windows.sizeLabel = formatFileSize(winAsset.size);
        } else if (release.html_url) {
          platformSpecs.windows.href = release.html_url;
        }

        if (macAsset && macAsset.browser_download_url) {
          platformSpecs.macos.href = macAsset.browser_download_url;
          platformSpecs.macos.sizeLabel = formatFileSize(macAsset.size);
        } else if (release.html_url) {
          platformSpecs.macos.href = release.html_url;
        }

        if (!releaseModal.classList.contains('is-legal-mode')) {
          selectModalPlatform(currentModalOs);
        }
      } catch {
        // Keep clean fallback link to GitHub Releases when offline or unpublished
      }
      })();
      return releaseLookupPromise;
    };

    const openReleaseModal = (mode = 'windows') => {
      if (privacyBoxEl) privacyBoxEl.classList.remove('is-highlighted');
      if (modalScrollBodyEl) modalScrollBodyEl.scrollTop = 0;

      const isLegalMode = mode === 'privacy' || mode === 'license';
      releaseModal.classList.toggle('is-legal-mode', isLegalMode);

      if (isLegalMode) {
        if (modalTitleEl) modalTitleEl.textContent = 'Legal & Privacy';
        selectLegalTab(mode === 'license' ? 'license' : 'privacy');
      } else {
        if (modalTitleEl) modalTitleEl.textContent = 'Download & Release Terms';
        selectModalPlatform(mode === 'macos' ? 'macos' : 'windows');
        if (licenseDetailsEl) licenseDetailsEl.open = false;
        resolveLatestReleaseAssets();
      }

      releaseModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    const closeReleaseModal = () => {
      releaseModal.classList.add('hidden');
      document.body.style.overflow = '';
    };

    const triggerDirectWindowsDownload = async () => {
      await resolveLatestReleaseAssets();
      const targetUrl = platformSpecs.windows.href || RELEASES_FALLBACK_URL;
      const link = document.createElement('a');
      link.href = targetUrl;
      link.rel = 'noopener noreferrer';
      if (/\.exe(\?|$)/i.test(targetUrl)) {
        link.setAttribute('download', '');
      } else {
        link.target = '_blank';
      }
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    // Pre-resolve latest .exe asset URL on load so Download clicks are instant
    resolveLatestReleaseAssets();

    document.querySelectorAll('[data-open-release]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const mode = trigger.dataset.openRelease || 'windows';
        if (mode === 'privacy' || mode === 'license') {
          openReleaseModal(mode);
        } else {
          triggerDirectWindowsDownload();
        }
      });
    });

    osTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        selectModalPlatform(tab.dataset.modalOs);
      });
    });

    legalTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        selectLegalTab(tab.dataset.legalTab);
      });
    });

    releaseModal.querySelectorAll('[data-close-release]').forEach((closer) => {
      closer.addEventListener('click', closeReleaseModal);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !releaseModal.classList.contains('hidden')) {
        closeReleaseModal();
      }
    });
  }
});
