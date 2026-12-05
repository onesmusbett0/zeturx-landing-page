const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function createMaskedSpan(className, value, index) {
  const mask = document.createElement('span');
  mask.className = 'mask-line';
  mask.style.display = 'inline-block';

  const inner = document.createElement('span');
  inner.className = className;
  inner.style.setProperty('--i', index);
  inner.textContent = value;

  mask.append(inner);
  return mask;
}

function splitTextNode(node, mode, indexRef) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || '';
    if (!text.trim()) return;

    const fragment = document.createDocumentFragment();

    if (mode === 'letters') {
      for (const char of text) {
        if (char === ' ') {
          fragment.append(document.createTextNode(' '));
        } else {
          fragment.append(createMaskedSpan('split-letter', char, indexRef.value));
          indexRef.value += 1;
        }
      }
    } else {
      const parts = text.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/\s+/.test(part)) {
          fragment.append(document.createTextNode(part));
        } else {
          fragment.append(createMaskedSpan('split-word', part, indexRef.value));
          indexRef.value += 1;
        }
      });
    }

    node.replaceWith(fragment);
    return;
  }

  if (node.nodeType === Node.ELEMENT_NODE) {
    Array.from(node.childNodes).forEach((child) => splitTextNode(child, mode, indexRef));
  }
}

export function splitText(selector = '[data-split]') {
  document.querySelectorAll(selector).forEach((element) => {
    if (element.dataset.splitReady === 'true') return;

    const mode = element.dataset.split === 'letters' ? 'letters' : 'words';
    splitTextNode(element, mode, { value: 0 });
    element.dataset.splitReady = 'true';
  });
}

export function initReveals() {
  const observed = new WeakSet();
  const targetsSelector = '[data-reveal], .hero, .cta';

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.18,
      rootMargin: '0px 0px -8% 0px',
    }
  );

  const observeTargets = (scope = document) => {
    scope.querySelectorAll(targetsSelector).forEach((element) => {
      if (observed.has(element)) return;
      if (element.dataset.delay) {
        element.style.setProperty('--delay', `${element.dataset.delay}ms`);
      }
      revealObserver.observe(element);
      observed.add(element);
    });
  };

  observeTargets();
  document.addEventListener('app:reveal-refresh', () => observeTargets());
}

function easeOutExpo(value) {
  return value === 1 ? 1 : 1 - 2 ** (-10 * value);
}

function formatCount(value, target) {
  if (target >= 1000000) {
    return `${(value / 1000000).toFixed(2).replace(/\.00$/, '').replace(/0$/, '')}M`;
  }

  if (target >= 100000) {
    return `${(value / 1000).toFixed(0)}K`;
  }

  if (target >= 10000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }

  if (target >= 1000) {
    return new Intl.NumberFormat('en-US').format(value);
  }

  return String(value);
}

export function initCountUps() {
  const counters = document.querySelectorAll('[data-count-to]');

  if (!counters.length) return;

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || entry.target.dataset.counted === 'true') return;

        const element = entry.target;
        const target = Number(element.dataset.countTo || 0);
        const duration = 1400;

        if (reducedMotionQuery.matches) {
          element.textContent = formatCount(target, target);
          element.dataset.counted = 'true';
          counterObserver.unobserve(element);
          return;
        }

        const start = performance.now();

        const update = (time) => {
          const elapsed = Math.min((time - start) / duration, 1);
          const eased = easeOutExpo(elapsed);
          const current = Math.round(target * eased);

          element.textContent = formatCount(current, target);

          if (elapsed < 1) {
            requestAnimationFrame(update);
          } else {
            element.textContent = formatCount(target, target);
            element.dataset.counted = 'true';
            counterObserver.unobserve(element);
          }
        };

        requestAnimationFrame(update);
      });
    },
    {
      threshold: 0.4,
    }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}
