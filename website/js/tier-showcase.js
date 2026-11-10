// ==========================================================================
// BreakMark Website — Transition Choreography & Stacked Tier Sync
// ==========================================================================

export function initTierShowcase() {
  initTransitionTheater();
  initStackedTiers();
}

function initTransitionTheater() {
  const track = document.getElementById('transitionTheater');
  const titleEl = document.getElementById('transitionIsolatedTitle');
  const windowAnchor = document.getElementById('transitionWindowAnchor');
  const flipCard = document.getElementById('transitionFlipCard');
  const flipBackFace = flipCard ? flipCard.querySelector('.flip-face-back') : null;
  const liveWindow = document.getElementById('liveAppWindow');
  const cardInnerSelectorBar = document.getElementById('cardInnerSelectorBar');
  const dimElements = liveWindow ? liveWindow.querySelectorAll('.dim-on-extract') : [];
  const tiersSection = document.getElementById('tiers');
  const websiteTierBar = document.querySelector('#tiers .tiers-sticky-bar');
  const websiteTierContainer = document.getElementById('websiteTierContainer');

  if (!track || !titleEl || !windowAnchor || !flipCard || !liveWindow) return;

  let rafPending = false;
  let navShiftAnimUntil = 0;

  const updateTheater = () => {
    rafPending = false;

    let liveNavShift = document.body.classList.contains('nav-is-hidden') ? 0 : 64;
    if (websiteTierBar) {
      const barTransform = getComputedStyle(websiteTierBar).transform;
      if (barTransform && barTransform !== 'none') {
        const parsedY = new DOMMatrix(barTransform).m42;
        if (Number.isFinite(parsedY)) liveNavShift = parsedY;
      } else {
        liveNavShift = 0;
      }
    }
    const liveDockTop = 20 + liveNavShift;

    if (performance.now() < navShiftAnimUntil) {
      requestUpdate();
    }

    // On mobile / tablet (< 1024px), reset inline transforms for clean vertical stack
    if (window.innerWidth < 1024) {
      titleEl.style.transform = '';
      titleEl.style.opacity = '';
      windowAnchor.style.transform = '';
      windowAnchor.style.opacity = '';
      windowAnchor.style.visibility = '';
      flipCard.style.transform = '';
      if (flipBackFace) flipBackFace.style.visibility = '';
      liveWindow.style.backgroundColor = '';
      liveWindow.style.borderColor = '';
      liveWindow.style.boxShadow = '';
      if (cardInnerSelectorBar) cardInnerSelectorBar.style.boxShadow = '';
      dimElements.forEach((el) => {
        el.style.opacity = '';
      });
      if (websiteTierContainer) {
        websiteTierContainer.style.opacity = '';
        websiteTierContainer.style.pointerEvents = '';
      }
      return;
    }

    const rect = track.getBoundingClientRect();
    const scrollableDistance = track.offsetHeight - window.innerHeight;
    if (scrollableDistance <= 0) return;

    // Progress from 0 (track top hits viewport top) to 1 (track bottom hits viewport bottom)
    const rawProgress = -rect.top / scrollableDistance;
    const p = Math.min(1, Math.max(0, rawProgress));

    // Compact resting scale (~0.62) so the Timer Tab card feels well-proportioned
    const compactScale = Math.min(0.62, Math.max(0.45, (window.innerHeight - 150) / 669));

    // Phase 1 (0.00 -> 0.12): Isolated "4 WAYS TO TAKE A BREAK" centered at full crispness
    // Phase 2 (0.12 -> 0.48): Scaled-down entry from bottom + full 180deg horizontal spin flip to 0.62 center
    // Phase 3 (0.48 -> 0.58): Brief centered rest on compact live Timer Tab Screen 1
    // Phase 4 (0.58 -> 0.96): Parent card & child selector rise & scale 0.62 -> 1.00 TOGETHER while card shell dissolves (0.58 -> 0.92), leaving ONLY the selector at top dock (124.5px)
    const enterT = Math.min(1, Math.max(0, (p - 0.12) / 0.36));
    const easeEnter = 1 - Math.pow(1 - enterT, 3); // cubic ease-out
    const easeSpin = enterT < 0.5
      ? 2 * enterT * enterT
      : 1 - Math.pow(-2 * enterT + 2, 2) / 2;

    const extractT = Math.min(1, Math.max(0, (p - 0.58) / 0.38));
    const easeExtract = extractT < 0.5
      ? 4 * extractT * extractT * extractT
      : 1 - Math.pow(-2 * extractT + 2, 3) / 2;

    // Title stays crisp initially, recedes softly once spinning card expands past halfway
    const titleFade = p < 0.22 ? 1 : Math.max(0, 1 - (p - 0.22) / 0.18);
    const titleScale = 1 - Math.min(1, Math.max(0, (p - 0.22) / 0.22)) * 0.10;
    titleEl.style.opacity = titleFade.toFixed(3);
    titleEl.style.transform = `scale(${titleScale.toFixed(3)})`;

    // Scale: 0.31 -> 0.62 on entry, then 0.62 -> 1.00 together with Selector during upward travel
    const currentScale = extractT > 0
      ? compactScale + (1.0 - compactScale) * easeExtract
      : compactScale * (0.50 + easeEnter * 0.50);

    // Position: bottom rise -> center (0) -> combined parent-child lift so child selector lands cleanly at dynamic dock center
    const dockCenterY = liveDockTop + 12 + 28.5;
    const startSelectorY = -11 * compactScale;
    const endSelectorY = dockCenterY - (window.innerHeight / 2);
    const selOffsetY = startSelectorY + (endSelectorY - startSelectorY) * easeExtract;
    const extractCardY = selOffsetY + 11 * currentScale;
    const cardY = enterT < 1
      ? (1 - easeEnter) * (window.innerHeight * 0.48)
      : extractCardY;

    // Full 180deg horizontal spin flip (180deg -> 0deg); keep back face hidden once flat so dissolving card stays crystal clear
    const rotateY = (1 - easeSpin) * 180;
    if (enterT >= 1) {
      flipCard.style.transform = '';
      if (flipBackFace) flipBackFace.style.visibility = 'hidden';
    } else {
      flipCard.style.transform = `perspective(1600px) rotateY(${rotateY.toFixed(2)}deg)`;
      if (flipBackFace) flipBackFace.style.visibility = 'visible';
    }

    // Gradual dissolve of parent card chrome & sibling controls while Selector remains crisp (1.0)
    const dissolveT = Math.min(1, Math.max(0, (p - 0.58) / 0.34));
    const shellAlpha = 1 - Math.pow(dissolveT, 0.85);
    liveWindow.style.backgroundColor = `rgba(13, 13, 13, ${shellAlpha.toFixed(3)})`;
    liveWindow.style.borderColor = `rgba(255, 255, 255, ${(0.10 * shellAlpha).toFixed(3)})`;
    liveWindow.style.boxShadow = shellAlpha <= 0.01
      ? 'none'
      : `0 36px 96px rgba(0, 0, 0, ${(0.94 * shellAlpha).toFixed(3)}), 0 12px 40px rgba(254, 182, 53, ${(0.08 * shellAlpha).toFixed(3)})`;

    if (cardInnerSelectorBar) {
      const extractShadowAlpha = 0.55 * (1 - shellAlpha);
      cardInnerSelectorBar.style.boxShadow = extractShadowAlpha <= 0.01
        ? ''
        : `0 12px 32px rgba(0, 0, 0, ${extractShadowAlpha.toFixed(3)})`;
    }

    const dimOpacityStr = shellAlpha.toFixed(3);
    dimElements.forEach((el) => {
      el.style.opacity = dimOpacityStr;
    });

    // Exact handoff into #websiteTierContainer when #tiers top reaches layout dock line (20px)
    const enterOpacity = Math.min(1, enterT * 2.4);
    const tiersLayoutTop = tiersSection ? tiersSection.getBoundingClientRect().top : 9999;
    const stickyDocked = tiersLayoutTop <= 21.5 || rawProgress >= 0.998;

    const finalAnchorOpacity = stickyDocked ? 0 : enterOpacity;
    windowAnchor.style.opacity = finalAnchorOpacity.toFixed(3);
    windowAnchor.style.visibility = finalAnchorOpacity <= 0.01 ? 'hidden' : 'visible';
    windowAnchor.style.transform =
      `translate3d(0, ${cardY.toFixed(1)}px, 0) scale(${currentScale.toFixed(3)})`;

    if (websiteTierContainer) {
      if (stickyDocked) {
        websiteTierContainer.style.opacity = '1';
        websiteTierContainer.style.pointerEvents = 'auto';
      } else {
        websiteTierContainer.style.opacity = '0';
        websiteTierContainer.style.pointerEvents = 'none';
      }
    }
  };

  const requestUpdate = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateTheater);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('bm:nav-visibility-changed', () => {
    navShiftAnimUntil = performance.now() + 420;
    requestUpdate();
  });
  updateTheater();
}

function initStackedTiers() {
  const DESKTOP_CARD_TOPS = [132, 144, 156, 168];
  const tiersSection = document.getElementById('tiers');
  const tiersStickyBar = document.querySelector('#tiers .tiers-sticky-bar');
  const narrativeSticky = document.querySelector('#tierDesktopDeck .tier-narrative-sticky');
  const tierGifDeck = document.getElementById('tierGifDeck');
  const deckCards = tierGifDeck ? tierGifDeck.querySelectorAll('.tier-gif-stack-card') : [];
  const finalCard = deckCards.length ? deckCards[deckCards.length - 1] : null;

  const tabButtons = document.querySelectorAll('#websiteTierContainer .penpot-tier-item');
  const tierGlider = document.getElementById('websiteTierGlider');
  const narrativePanels = document.querySelectorAll('.tier-narrative-panel');
  const desktopTriggers = document.querySelectorAll('.tier-scroll-trigger');
  const mobileTriggers = document.querySelectorAll('.tier-mobile-trigger');

  if (!tabButtons.length || (!desktopTriggers.length && !mobileTriggers.length)) return;

  let activeIndex = 0;
  let rafPending = false;
  let cachedBarTop = null;
  let cachedNarrativeTop = null;

  const setActiveTab = (index) => {
    if (index === activeIndex && tierGlider?.dataset.initialized === 'true') return;
    activeIndex = index;

    if (tierGlider) {
      tierGlider.dataset.initialized = 'true';
      tierGlider.style.transform = `translateX(calc(${index} * (100% + 4px)))`;
    }

    tabButtons.forEach((btn, i) => {
      if (i === index) {
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      }
    });

    narrativePanels.forEach((panel, i) => {
      if (i === index) {
        panel.classList.add('is-active');
        panel.classList.remove('is-hidden');
      } else {
        panel.classList.remove('is-active');
        panel.classList.add('is-hidden');
      }
    });
  };

  const updateStickyRelease = (isDesktop) => {
    if (!tiersStickyBar || !narrativeSticky) return;

    if (!isDesktop || !tiersSection || !tierGifDeck || !finalCard) {
      if (tiersStickyBar.classList.contains('is-tiers-released')) {
        tiersStickyBar.classList.remove('is-tiers-released');
        tiersStickyBar.style.top = '';
        narrativeSticky.classList.remove('is-tiers-released');
        narrativeSticky.style.top = '';
        cachedBarTop = null;
        cachedNarrativeTop = null;
      }
      return;
    }

    const deckRect = tierGifDeck.getBoundingClientRect();
    const finalCardHeight = finalCard.offsetHeight || 452;
    const finalStickTop = DESKTOP_CARD_TOPS[DESKTOP_CARD_TOPS.length - 1];
    const releaseEdge = finalStickTop + finalCardHeight;

    if (deckRect.bottom <= releaseEdge) {
      const tiersPadTop = parseFloat(getComputedStyle(tiersSection).paddingTop) || 0;
      const barTop = (deckRect.bottom - finalCardHeight - (finalStickTop - 20))
        - (tiersSection.getBoundingClientRect().top + tiersPadTop);
      const narrativeTop = deckRect.height - finalCardHeight - (finalStickTop - DESKTOP_CARD_TOPS[0]);

      if (!tiersStickyBar.classList.contains('is-tiers-released')) {
        tiersStickyBar.classList.add('is-tiers-released');
        narrativeSticky.classList.add('is-tiers-released');
      }
      if (cachedBarTop === null || Math.abs(cachedBarTop - barTop) > 0.5) {
        cachedBarTop = barTop;
        tiersStickyBar.style.top = `${barTop.toFixed(1)}px`;
      }
      if (cachedNarrativeTop === null || Math.abs(cachedNarrativeTop - narrativeTop) > 0.5) {
        cachedNarrativeTop = narrativeTop;
        narrativeSticky.style.top = `${narrativeTop.toFixed(1)}px`;
      }
    } else if (tiersStickyBar.classList.contains('is-tiers-released')) {
      tiersStickyBar.classList.remove('is-tiers-released');
      tiersStickyBar.style.top = '';
      narrativeSticky.classList.remove('is-tiers-released');
      narrativeSticky.style.top = '';
      cachedBarTop = null;
      cachedNarrativeTop = null;
    }
  };

  const syncFromScroll = () => {
    rafPending = false;
    const isDesktop = window.innerWidth >= 1024;
    const navHidden = document.body.classList.contains('nav-is-hidden');
    const activeTriggers = isDesktop ? desktopTriggers : mobileTriggers;
    let current = 0;

    if (isDesktop) {
      // Switch each tier strictly once its card finishes locking onto its stacked slot
      activeTriggers.forEach((trigger, i) => {
        const rect = trigger.getBoundingClientRect();
        const cardTop = DESKTOP_CARD_TOPS[i] ?? DESKTOP_CARD_TOPS[DESKTOP_CARD_TOPS.length - 1];
        if (rect.bottom <= cardTop + 2) {
          current = i;
        }
      });
    } else {
      const threshold = navHidden ? 160 : 220;
      activeTriggers.forEach((trigger, i) => {
        const rect = trigger.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = i;
        }
      });
    }

    updateStickyRelease(isDesktop);
    setActiveTab(current);
  };

  const requestSync = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(syncFromScroll);
    }
  };

  window.addEventListener('scroll', requestSync, { passive: true });
  window.addEventListener('resize', requestSync, { passive: true });
  window.addEventListener('bm:nav-visibility-changed', requestSync);

  // Clicking a tab in the Sticky Top Selector smoothly scrolls to that stacked tier
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-tier-index'), 10);
      const isDesktop = window.innerWidth >= 1024;
      const targetTrigger = (isDesktop ? desktopTriggers : mobileTriggers)[idx];
      if (!targetTrigger) return;

      let targetY;
      if (isDesktop) {
        const cardTop = DESKTOP_CARD_TOPS[idx] ?? DESKTOP_CARD_TOPS[DESKTOP_CARD_TOPS.length - 1];
        const stackSeatDepth = idx === 3 ? 40 : 24;
        targetY = window.scrollY + targetTrigger.getBoundingClientRect().bottom - (cardTop - stackSeatDepth);
      } else {
        const approxTargetY = window.scrollY + targetTrigger.getBoundingClientRect().top - 100;
        const isScrollingUp = approxTargetY < window.scrollY - 12;
        const stickyTopOffset = isScrollingUp ? 140 : 80;
        targetY = window.scrollY + targetTrigger.getBoundingClientRect().top - stickyTopOffset + 8;
      }

      window.scrollTo({
        top: targetY,
        behavior: 'smooth'
      });
    });
  });

  setActiveTab(0);
  syncFromScroll();
}
