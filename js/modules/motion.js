const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

const lerp = (start, end, amount) => start + (end - start) * amount;

export function initMotion() {
  const body = document.body;
  const root = document.documentElement;
  const progressLine = document.querySelector('.progress-bar__line');
  const playCursor = document.querySelector('.play-cursor');

  body.classList.toggle('is-reduced-motion', reducedMotionQuery.matches);
  body.classList.toggle('has-fine-pointer', finePointerQuery.matches);

  if (reducedMotionQuery.matches) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable <= 0 ? 0 : window.scrollY / scrollable;
      if (progressLine) {
        progressLine.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
      }
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return;
  }

  const parallaxWrappers = finePointerQuery.matches
    ? [...document.querySelectorAll('[data-parallax]')]
    : [];
  const tiltCards = finePointerQuery.matches ? [...document.querySelectorAll('[data-tilt]')] : [];

  const state = {
    scrollCurrent: window.scrollY,
    scrollTarget: window.scrollY,
    speedCurrent: 1,
    speedTarget: 1,
    pointerX: window.innerWidth / 2,
    pointerY: window.innerHeight / 2,
    cursorX: window.innerWidth / 2,
    cursorY: window.innerHeight / 2,
  };

  let viewportWidth = window.innerWidth;
  let viewportHeight = window.innerHeight;
  let lastScrollY = window.scrollY;
  let lastTime = performance.now();
  let resizeTimer = 0;
  let rafId = 0;

  const updateScrollState = () => {
    const now = performance.now();
    const delta = Math.abs(window.scrollY - lastScrollY);
    const deltaTime = Math.max(now - lastTime, 16);
    const velocity = Math.min(0.42, delta / deltaTime / 10);

    state.scrollTarget = window.scrollY;
    state.speedTarget = 1 + velocity;
    lastScrollY = window.scrollY;
    lastTime = now;
  };

  const updatePointerState = (event) => {
    state.pointerX = event.clientX;
    state.pointerY = event.clientY;
    state.cursorX = event.clientX;
    state.cursorY = event.clientY;
  };

  tiltCards.forEach((card) => {
    card.addEventListener('pointerenter', () => {
      card.dataset.hovered = 'true';
    });

    card.addEventListener('pointerleave', () => {
      card.dataset.hovered = 'false';
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  const tick = () => {
    rafId = window.requestAnimationFrame(tick);

    state.scrollCurrent = lerp(state.scrollCurrent, state.scrollTarget, 0.12);
    state.speedCurrent = lerp(state.speedCurrent, state.speedTarget, 0.08);
    state.speedTarget = lerp(state.speedTarget, 1, 0.06);

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable <= 0 ? 0 : state.scrollCurrent / scrollable;

    if (progressLine) {
      progressLine.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
    }

    root.style.setProperty('--ticker-speed-mult', state.speedCurrent.toFixed(3));

    if (playCursor) {
      playCursor.style.transform = `translate3d(${state.cursorX}px, ${state.cursorY}px, 0) translate(-50%, -50%) scale(${body.classList.contains('show-play-cursor') ? 1 : 0.8})`;
    }

    if (finePointerQuery.matches) {
      const normalisedX = (state.pointerX / viewportWidth - 0.5) * 2;
      const normalisedY = (state.pointerY / viewportHeight - 0.5) * 2;

      parallaxWrappers.forEach((wrapper) => {
        const target = wrapper.querySelector('img, video, .parallax-layer');
        if (!target) return;

        const max = Number(wrapper.dataset.parallax || 12);
        const x = normalisedX * max;
        const y = normalisedY * max;
        target.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });

      tiltCards.forEach((card) => {
        if (card.dataset.hovered !== 'true') return;

        const rect = card.getBoundingClientRect();
        const relativeX = ((state.pointerX - rect.left) / rect.width - 0.5) * 2;
        const relativeY = ((state.pointerY - rect.top) / rect.height - 0.5) * 2;

        card.style.setProperty('--tilt-x', `${(relativeX * 6).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(relativeY * -6).toFixed(2)}deg`);
      });
    }
  };

  const stopLoop = () => {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const startLoop = () => {
    if (rafId) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('pointermove', updatePointerState, { passive: true });
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        viewportWidth = window.innerWidth;
        viewportHeight = window.innerHeight;
      }, 120);
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  startLoop();
}
