// ==========================================================================
// BreakMark Website — Main Orchestrator
// ==========================================================================
import { initTierShowcase } from './tier-showcase.js';

document.addEventListener('DOMContentLoaded', () => {
  initTierShowcase();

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

  // Interactive Auto-Pause on Away + Inactivity Stepper (Exact App Behavior)
  const toggleAfk = document.getElementById('websiteToggleAfk');
  const afkSubpanel = document.getElementById('websiteAfkSubpanel');
  const idleMinsDisplay = document.getElementById('websiteIdleMins');
  const btnDec = document.getElementById('websiteBtnDec');
  const btnInc = document.getElementById('websiteBtnInc');

  if (toggleAfk && afkSubpanel) {
    toggleAfk.addEventListener('change', (e) => {
      if (e.target.checked) {
        afkSubpanel.style.opacity = '1';
        afkSubpanel.style.pointerEvents = 'auto';
      } else {
        afkSubpanel.style.opacity = '0.35';
        afkSubpanel.style.pointerEvents = 'none';
      }
    });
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

  // Split OS Download Dropdowns (Hero + Closing)
  const osDropdowns = Array.from(document.querySelectorAll('[data-os-dropdown]'));
  if (osDropdowns.length > 0) {
    const closeAllOsDropdowns = (exceptGroup = null) => {
      osDropdowns.forEach((group) => {
        if (group === exceptGroup) return;
        group.classList.remove('is-open');
        const trigger = group.querySelector('.btn-split-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
    };

    osDropdowns.forEach((group) => {
      const trigger = group.querySelector('.btn-split-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !group.classList.contains('is-open');
        closeAllOsDropdowns(willOpen ? group : null);
        group.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
      });

      group.querySelectorAll('.os-dropdown-item--active').forEach((item) => {
        item.addEventListener('click', () => {
          closeAllOsDropdowns();
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-os-dropdown]')) {
        closeAllOsDropdowns();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllOsDropdowns();
      }
    });
  }

  // Release Notes, Disclaimer & MIT License Modal
  const releaseModal = document.getElementById('bmReleaseModal');
  if (releaseModal) {
    const osTabs = Array.from(releaseModal.querySelectorAll('[data-modal-os]'));
    const buildTargetEl = document.getElementById('bmModalBuildTarget');
    const trayNoteEl = document.getElementById('bmModalTrayNote');
    const smartScreenTipEl = document.getElementById('bmModalSmartScreenTip');
    const downloadBtnTextEl = document.getElementById('bmModalDownloadBtnText');
    const downloadLinkEl = document.getElementById('bmModalDownloadLink');
    const licenseDetailsEl = document.getElementById('bmModalLicenseDetails');

    const platformSpecs = {
      windows: {
        target: 'Windows 10 / 11 (x64) · NSIS Installer (.exe)',
        tray: 'Lives quietly in your <strong class="text-white font-medium">Windows System Tray</strong> (bottom-right) with zero background network requests, zero telemetry, and zero account setup.',
        tip: 'Tip: On Windows SmartScreen, click <em class="text-[#CCCCCC] not-italic">More info → Run anyway</em> for new indie builds.',
        btnText: 'Get Windows (.exe)',
        href: 'mailto:adwaith00balan@gmail.com?subject=BreakMark%20v1.0.0%20Windows%20(.exe)%20Release'
      },
      macos: {
        target: 'macOS 12+ (Apple Silicon & Intel) · Disk Image (.dmg)',
        tray: 'Lives cleanly in your <strong class="text-white font-medium">macOS Menu Bar</strong> (top-right) and hides its Dock icon when closed—100% offline with zero telemetry.',
        tip: 'Tip: On macOS Gatekeeper, right-click the app → <em class="text-[#CCCCCC] not-italic">Open</em> on first launch if unsigned.',
        btnText: 'Get macOS (.dmg)',
        href: 'mailto:adwaith00balan@gmail.com?subject=BreakMark%20v1.0.0%20macOS%20(.dmg)%20Release'
      }
    };

    const selectModalPlatform = (os) => {
      const spec = platformSpecs[os] || platformSpecs.windows;
      osTabs.forEach((tab) => {
        tab.classList.toggle('is-active', tab.dataset.modalOs === os);
      });
      if (buildTargetEl) buildTargetEl.textContent = spec.target;
      if (trayNoteEl) trayNoteEl.innerHTML = spec.tray;
      if (smartScreenTipEl) smartScreenTipEl.innerHTML = spec.tip;
      if (downloadBtnTextEl) downloadBtnTextEl.textContent = spec.btnText;
      if (downloadLinkEl) downloadLinkEl.setAttribute('href', spec.href);
    };

    const openReleaseModal = (mode = 'windows') => {
      if (mode === 'macos') {
        selectModalPlatform('macos');
        if (licenseDetailsEl) licenseDetailsEl.open = false;
      } else if (mode === 'license') {
        selectModalPlatform('windows');
        if (licenseDetailsEl) licenseDetailsEl.open = true;
      } else if (mode === 'disclaimer') {
        selectModalPlatform('windows');
        if (licenseDetailsEl) licenseDetailsEl.open = false;
      } else {
        selectModalPlatform('windows');
        if (licenseDetailsEl) licenseDetailsEl.open = false;
      }

      releaseModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    const closeReleaseModal = () => {
      releaseModal.classList.add('hidden');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-open-release]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        openReleaseModal(trigger.dataset.openRelease || 'windows');
      });
    });

    osTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        selectModalPlatform(tab.dataset.modalOs);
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
