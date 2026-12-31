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
  const titleRowEl = document.getElementById('transitionTitleRow');
  const titleTailEl = document.getElementById('transitionTitleTail');
  const windowAnchor = document.getElementById('transitionWindowAnchor');
  const flipCard = document.getElementById('transitionFlipCard');
  const flipBackFace = flipCard ? flipCard.querySelector('.flip-face-back') : null;
  const liveWindow = document.getElementById('liveAppWindow');
  const cardShellFrame = document.getElementById('cardShellFrame');
  const cardTopHalf = document.getElementById('cardTopHalf');
  const cardBottomHalf = document.getElementById('cardBottomHalf');
  const cardInnerSelectorBar = document.getElementById('cardInnerSelectorBar');
  const dimElements = liveWindow ? liveWindow.querySelectorAll('.dim-on-extract') : [];
  const cardStrokeSvg = document.getElementById('cardStrokeSvg');
  const cardStrokeMeasure = document.getElementById('cardStrokeMeasurePath');
  const cardStrokePaths = cardStrokeSvg ? cardStrokeSvg.querySelectorAll('.card-stroke-path') : [];
  const cardRadialRimGrad = document.getElementById('cardRadialRimGrad');
  const cardRadialMidGrad = document.getElementById('cardRadialMidGrad');
  const cardRadialHaloGrad = document.getElementById('cardRadialHaloGrad');
  const cardRadialHalo = document.getElementById('cardRadialHalo');
  const cardRadialBloomGroup = document.getElementById('cardRadialBloomGroup');
  const tiersSection = document.getElementById('tiers');
  const websiteTierBar = document.querySelector('#tiers .tiers-sticky-bar');
  const websiteTierContainer = document.getElementById('websiteTierContainer');

  if (!track || !titleEl || !windowAnchor || !flipCard || !liveWindow) return;

  const buildCCWBottomRightPath = (xL, yT, xR, yB, r) => {
    const cr = Math.max(0, Math.min(r, (xR - xL) / 2, (yB - yT) / 2));
    return [
      `M ${xR.toFixed(2)} ${(yB - cr).toFixed(2)}`,
      `L ${xR.toFixed(2)} ${(yT + cr).toFixed(2)}`,
      `A ${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 0 ${(xR - cr).toFixed(2)} ${yT.toFixed(2)}`,
      `L ${(xL + cr).toFixed(2)} ${yT.toFixed(2)}`,
      `A ${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 0 ${xL.toFixed(2)} ${(yT + cr).toFixed(2)}`,
      `L ${xL.toFixed(2)} ${(yB - cr).toFixed(2)}`,
      `A ${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 0 ${(xL + cr).toFixed(2)} ${yB.toFixed(2)}`,
      `L ${(xR - cr).toFixed(2)} ${yB.toFixed(2)}`,
      `A ${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 0 ${xR.toFixed(2)} ${(yB - cr).toFixed(2)}`,
      'Z'
    ].join(' ');
  };

  let rafPending = false;
  let navShiftAnimUntil = 0;
  let cachedTailWidth = 0;
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const measureTailWidth = () => {
    cachedTailWidth = titleTailEl ? titleTailEl.offsetWidth || 0 : 0;
  };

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

    // On mobile / tablet (< 1024px), reset inline transforms for clean centered wrapping layout
    if (window.innerWidth < 1024) {
      titleEl.style.transform = '';
      titleEl.style.opacity = '';
      if (titleRowEl) titleRowEl.style.transform = '';
      if (titleTailEl) {
        titleTailEl.style.opacity = '';
        titleTailEl.style.visibility = '';
        titleTailEl.style.maskImage = '';
        titleTailEl.style.webkitMaskImage = '';
        titleTailEl.style.transform = '';
      }
      windowAnchor.style.transform = '';
      windowAnchor.style.opacity = '';
      windowAnchor.style.visibility = '';
      flipCard.style.transform = '';
      if (flipBackFace) flipBackFace.style.visibility = '';
      liveWindow.style.backgroundColor = '';
      liveWindow.style.removeProperty('--live-window-stroke-alpha');
      liveWindow.style.boxShadow = '';
      if (cardTopHalf) {
        cardTopHalf.style.transform = '';
        cardTopHalf.style.filter = '';
        cardTopHalf.style.opacity = '';
      }
      if (cardBottomHalf) {
        cardBottomHalf.style.transform = '';
        cardBottomHalf.style.filter = '';
        cardBottomHalf.style.opacity = '';
      }
      if (cardShellFrame) {
        cardShellFrame.style.top = '';
        cardShellFrame.style.right = '';
        cardShellFrame.style.bottom = '';
        cardShellFrame.style.left = '';
        cardShellFrame.style.borderRadius = '';
        cardShellFrame.style.boxShadow = '';
      }
      if (cardStrokeSvg) {
        cardStrokeSvg.style.clipPath = '';
        cardStrokeSvg.style.webkitClipPath = '';
      }
      if (cardInnerSelectorBar) cardInnerSelectorBar.style.boxShadow = '';
      dimElements.forEach((el) => {
        el.style.opacity = '';
      });
      if (websiteTierBar) websiteTierBar.classList.remove('is-selector-hidden');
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

    if (!cachedTailWidth && titleTailEl) {
      measureTailWidth();
    }

    // Phase 1 (0.00 -> 0.13): "4 Ways" rises into horizontal center, then glides left while " to Take a Break" unfolds rightward
    // Phase 2 (0.13 -> 0.21): Full centered headline "4 Ways to Take a Break" rests crisply
    // Phase 3 (0.19 -> 0.50): Headline softly fades out as live Timer Tab Screen 1 rises & flips 180deg into 0.62 center
    // Phase 4 (0.50 -> 0.59): Brief centered rest on compact live Timer Tab Screen 1
    // Phase 5 (0.59 -> 0.96): Parent card & child selector rise & scale 0.62 -> 1.00 together while card chrome dissolves into docked Tier Selector
    const reducedMotion = reducedMotionMq.matches;
    const unfoldT = Math.min(1, Math.max(0, (p - 0.01) / 0.12));
    const easeUnfold = reducedMotion ? 1 : 1 - Math.pow(1 - unfoldT, 3);

    if (titleRowEl && titleTailEl) {
      if (reducedMotion) {
        titleRowEl.style.transform = '';
        titleTailEl.style.opacity = '1';
        titleTailEl.style.visibility = 'visible';
        titleTailEl.style.maskImage = 'none';
        titleTailEl.style.webkitMaskImage = 'none';
        titleTailEl.style.transform = '';
      } else {
        const rowShiftX = (1 - easeUnfold) * (cachedTailWidth * 0.5);
        titleRowEl.style.transform = `translate3d(${rowShiftX.toFixed(1)}px, 0, 0)`;

        if (unfoldT <= 0.001) {
          titleTailEl.style.opacity = '0';
          titleTailEl.style.visibility = 'hidden';
          titleTailEl.style.maskImage = '';
          titleTailEl.style.webkitMaskImage = '';
          titleTailEl.style.transform = '';
        } else if (unfoldT >= 0.995) {
          titleTailEl.style.opacity = '1';
          titleTailEl.style.visibility = 'visible';
          titleTailEl.style.maskImage = 'none';
          titleTailEl.style.webkitMaskImage = 'none';
          titleTailEl.style.transform = '';
        } else {
          const slideDist = Math.min(92, Math.max(40, cachedTailWidth * 0.24));
          const slidePx = slideDist * (1 - easeUnfold);
          const overlapPct = (slidePx / Math.max(1, cachedTailWidth)) * 100;
          const leftZeroPct = Math.min(68, overlapPct + (1 - unfoldT) * 14);
          const fadeReachPct = Math.min(98, Math.max(leftZeroPct + 12, 82 - easeUnfold * 46));

          const rightAlpha = Math.min(1, unfoldT / 0.42);
          const leftPhase = Math.min(1, Math.max(0, (unfoldT - 0.52) / 0.46));
          const leftAlpha = leftPhase * leftPhase * (3 - 2 * leftPhase);

          const maskGrad = `linear-gradient(to right, rgba(0, 0, 0, ${leftAlpha.toFixed(3)}) 0%, rgba(0, 0, 0, ${leftAlpha.toFixed(3)}) ${leftZeroPct.toFixed(1)}%, rgba(0, 0, 0, ${rightAlpha.toFixed(3)}) ${fadeReachPct.toFixed(1)}%, rgba(0, 0, 0, ${rightAlpha.toFixed(3)}) 100%)`;

          titleTailEl.style.opacity = '1';
          titleTailEl.style.visibility = 'visible';
          titleTailEl.style.maskImage = maskGrad;
          titleTailEl.style.webkitMaskImage = maskGrad;
          titleTailEl.style.transform = `translate3d(${(-slidePx).toFixed(1)}px, 0, 0)`;
        }
      }
    }

    // Compact resting scale (~0.62) so the Timer Tab card feels well-proportioned
    const compactScale = Math.min(0.62, Math.max(0.45, (window.innerHeight - 150) / 669));

    const enterT = Math.min(1, Math.max(0, (p - 0.19) / 0.31));
    const easeEnter = 1 - Math.pow(1 - enterT, 3);
    const easeSpin = enterT < 0.5
      ? 2 * enterT * enterT
      : 1 - Math.pow(-2 * enterT + 2, 2) / 2;

    const extractT = Math.min(1, Math.max(0, (p - 0.59) / 0.37));
    const easeExtract = extractT < 0.5
      ? 4 * extractT * extractT * extractT
      : 1 - Math.pow(-2 * extractT + 2, 3) / 2;

    // Headline rests briefly as "4 Ways to Take a Break", then fades smoothly out as Timer card rises
    const fadeProgress = Math.min(1, Math.max(0, (p - 0.21) / 0.18));
    const titleFade = 1 - fadeProgress;
    const titleScale = 1 - fadeProgress * 0.08;
    const titleShiftY = -fadeProgress * 14;
    titleEl.style.opacity = titleFade.toFixed(3);
    titleEl.style.transform = `translate3d(0, ${titleShiftY.toFixed(1)}px, 0) scale(${titleScale.toFixed(3)})`;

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

    // Two-part physical tuck behind #cardInnerSelectorBar (split at its exact vertical midline)
    const dissolveT = Math.min(1, Math.max(0, (p - 0.59) / 0.37));
    const easeTuck = dissolveT < 0.5
      ? 2 * dissolveT * dissolveT
      : 1 - Math.pow(-2 * dissolveT + 2, 2) / 2;

    // Measure #cardInnerSelectorBar unscaled offsets relative to #liveAppWindow (520 x 669)
    let barTop = 295;
    let barLeft = 24;
    let barW = 472;
    let barH = 57;
    if (cardInnerSelectorBar) {
      let y = 0;
      let x = 0;
      let node = cardInnerSelectorBar;
      while (node && node !== liveWindow) {
        y += node.offsetTop;
        x += node.offsetLeft;
        node = node.offsetParent;
      }
      if (node === liveWindow && cardInnerSelectorBar.offsetHeight > 0) {
        barTop = y;
        barLeft = x;
        barW = cardInnerSelectorBar.offsetWidth || 472;
        barH = cardInnerSelectorBar.offsetHeight || 57;
      }
    }

    const barMidY = barTop + barH * 0.5;
    const topShiftY = barMidY * easeTuck;
    const bottomShiftY = -(669 - barMidY) * easeTuck;

    // Physically slide top half DOWN and bottom half UP behind the Intervention Tier bar
    // Deemphasize both halves by dimming brightness (1 -> 0.28) + gentle opacity dip (1 -> 0.50)
    const halfBright = 1 - easeTuck * 0.72;
    const halfOpacity = 1 - easeTuck * 0.50;
    const halfFilterStr = easeTuck <= 0.001 ? '' : `brightness(${halfBright.toFixed(3)})`;
    const halfOpacityStr = easeTuck <= 0.001 ? '' : halfOpacity.toFixed(3);
    if (cardTopHalf) {
      cardTopHalf.style.transform = easeTuck <= 0.001 ? '' : `translate3d(0, ${topShiftY.toFixed(1)}px, 0)`;
      cardTopHalf.style.filter = halfFilterStr;
      cardTopHalf.style.opacity = halfOpacityStr;
    }
    if (cardBottomHalf) {
      cardBottomHalf.style.transform = easeTuck <= 0.001 ? '' : `translate3d(0, ${bottomShiftY.toFixed(1)}px, 0)`;
      cardBottomHalf.style.filter = halfFilterStr;
      cardBottomHalf.style.opacity = halfOpacityStr;
    }

    // Shrink the card background & border frame in exact lockstep down to the selector bar bounds
    const frameTop = barTop * easeTuck;
    const frameBottom = Math.max(0, (669 - (barTop + barH)) * easeTuck);
    const frameLeft = barLeft * easeTuck;
    const frameRight = Math.max(0, (520 - (barLeft + barW)) * easeTuck);
    const frameRadius = 16 - 4 * easeTuck;

    if (cardShellFrame) {
      cardShellFrame.style.top = `${frameTop.toFixed(1)}px`;
      cardShellFrame.style.right = `${frameRight.toFixed(1)}px`;
      cardShellFrame.style.bottom = `${frameBottom.toFixed(1)}px`;
      cardShellFrame.style.left = `${frameLeft.toFixed(1)}px`;
      cardShellFrame.style.borderRadius = `${frameRadius.toFixed(1)}px`;
      const shadowAlpha = 1 - easeTuck * 0.45;
      cardShellFrame.style.boxShadow =
        `0 18px 54px rgba(0, 0, 0, ${(0.58 * shadowAlpha).toFixed(3)}), 0 0 46px rgba(255, 159, 32, ${(0.18 * (1 - easeTuck)).toFixed(3)}), 0 0 110px rgba(179, 113, 26, ${(0.13 * (1 - easeTuck)).toFixed(3)})`;
    }

    // Ensure #cardStrokeSvg is 100% UNCLIPPED (overflow: visible) and reshape its CCW bottom-right path live
    if (cardStrokeSvg) {
      cardStrokeSvg.style.clipPath = '';
      cardStrokeSvg.style.webkitClipPath = '';
    }

    if (cardStrokePaths.length) {
      const livePathD = buildCCWBottomRightPath(
        frameLeft + 0.75,
        frameTop + 0.75,
        520 - frameRight - 0.75,
        669 - frameBottom - 0.75,
        Math.max(0.75, frameRadius - 0.75)
      );
      cardStrokePaths.forEach((pEl) => pEl.setAttribute('d', livePathD));
    }

    // Scroll-driven counterclockwise specular stroke sweep starting at BOTTOM-RIGHT (p: 0.19 -> 0.96)
    if (cardRadialBloomGroup && cardRadialHalo) {
      if (reducedMotion || p < 0.19) {
        cardRadialBloomGroup.setAttribute('opacity', '0');
        cardRadialHalo.setAttribute('opacity', '0');
      } else {
        const sweepT = Math.min(1, Math.max(0, (p - 0.19) / 0.77));
        if (cardStrokeMeasure && typeof cardStrokeMeasure.getTotalLength === 'function') {
          const totalLen = cardStrokeMeasure.getTotalLength();
          if (totalLen > 0) {
            const pt = cardStrokeMeasure.getPointAtLength(sweepT * totalLen);
            const cxStr = pt.x.toFixed(1);
            const cyStr = pt.y.toFixed(1);

            if (cardRadialRimGrad) {
              cardRadialRimGrad.setAttribute('cx', cxStr);
              cardRadialRimGrad.setAttribute('cy', cyStr);
            }
            if (cardRadialMidGrad) {
              cardRadialMidGrad.setAttribute('cx', cxStr);
              cardRadialMidGrad.setAttribute('cy', cyStr);
            }
            if (cardRadialHaloGrad) {
              cardRadialHaloGrad.setAttribute('cx', cxStr);
              cardRadialHaloGrad.setAttribute('cy', cyStr);
            }
            cardRadialHalo.setAttribute('cx', cxStr);
            cardRadialHalo.setAttribute('cy', cyStr);
          }
        }

        // Stay bright through entry, center, and tuck; fade cleanly in the final 22% as bar docks
        const fadeIn = Math.min(1, sweepT / 0.10);
        const fadeOut = Math.min(1, (1 - dissolveT) / 0.22);
        const beamOpacity = Math.max(0, Math.min(fadeIn, fadeOut)) * 0.96;
        cardRadialBloomGroup.setAttribute('opacity', beamOpacity.toFixed(3));
        cardRadialHalo.setAttribute('opacity', (beamOpacity * 0.88).toFixed(3));
      }
    }

    if (cardInnerSelectorBar) {
      // Crisp dark elevation shadow + subtle warm drop glow that peaks during tuck and eases off on dock
      const darkElevAlpha = 0.85 * easeTuck;
      const tuckGlowPeak = Math.sin(Math.min(1, Math.max(0, dissolveT)) * Math.PI);
      cardInnerSelectorBar.style.boxShadow = easeTuck <= 0.01
        ? ''
        : `0 16px 40px rgba(0, 0, 0, ${darkElevAlpha.toFixed(3)}), 0 0 18px rgba(255, 228, 193, ${(0.16 * tuckGlowPeak).toFixed(3)}), 0 0 42px rgba(255, 159, 32, ${(0.26 * tuckGlowPeak).toFixed(3)}), 0 0 88px rgba(179, 113, 26, ${(0.16 * tuckGlowPeak).toFixed(3)})`;
    }

    dimElements.forEach((el) => {
      el.style.opacity = '1';
    });

    // Card enters at 100% solid opacity immediately when rising from bottom
    const enterOpacity = enterT <= 0.001 ? 0 : 1;
    const tiersLayoutTop = tiersSection ? tiersSection.getBoundingClientRect().top : 9999;
    const stickyDocked = tiersLayoutTop <= 21.5 || rawProgress >= 0.998;

    const finalAnchorOpacity = stickyDocked ? 0 : enterOpacity;
    windowAnchor.style.opacity = finalAnchorOpacity.toFixed(3);
    windowAnchor.style.visibility = finalAnchorOpacity <= 0.01 ? 'hidden' : 'visible';
    windowAnchor.style.transform =
      `translate3d(0, ${cardY.toFixed(1)}px, 0) scale(${currentScale.toFixed(3)})`;

    if (websiteTierBar) {
      websiteTierBar.classList.toggle('is-selector-hidden', !stickyDocked);
    }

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
  window.addEventListener('resize', () => {
    measureTailWidth();
    requestUpdate();
  }, { passive: true });
  window.addEventListener('bm:nav-visibility-changed', () => {
    navShiftAnimUntil = performance.now() + 420;
    requestUpdate();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureTailWidth();
      requestUpdate();
    }).catch(() => {});
  }
  measureTailWidth();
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
        const stackSeatDepth = idx === 3 ? 56 : 28;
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
