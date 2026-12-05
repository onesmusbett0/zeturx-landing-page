const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileQuery = window.matchMedia('(max-width: 899px)');
const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initNavigation() {
  const body = document.body;
  const menu = document.getElementById('mobile-menu');
  const toggle = document.querySelector('.menu-toggle');
  const closeButton = document.querySelector('.mobile-menu__close');
  const menuLinks = [...document.querySelectorAll('[data-menu-link]')];
  const navLinks = [...document.querySelectorAll('[data-nav-link], [data-menu-link]')];
  const backToTop = document.getElementById('backToTop');
  const stickyCta = document.querySelector('.mobile-sticky-cta');
  const hero = document.getElementById('hero');

  let lastFocused = null;
  let savedScroll = { x: 0, y: 0 };

  const closeMenu = (restoreFocus = true) => {
    if (!menu || !toggle) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    body.classList.remove('nav-open');

    if (window.scrollX !== Math.max(0, savedScroll.x)) {
      window.scrollTo(Math.max(0, savedScroll.x), window.scrollY);
    }

    window.setTimeout(() => {
      if (!menu.classList.contains('is-open')) menu.hidden = true;
    }, 240);

    if (restoreFocus) lastFocused?.focus();
  };

  const openMenu = () => {
    if (!menu || !toggle) return;
    lastFocused = document.activeElement;
    savedScroll = { x: window.scrollX, y: window.scrollY };
    menu.hidden = false;
    body.classList.add('nav-open');
    toggle.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => menu.classList.add('is-open'));
    const firstFocusable = menu.querySelector(focusableSelector);
    firstFocusable?.focus({ preventScroll: true });
  };

  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    if (expanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeButton?.addEventListener('click', () => closeMenu());
  menuLinks.forEach((link) => link.addEventListener('click', () => closeMenu(false)));

  menu?.addEventListener('click', (event) => {
    if (event.target === menu) closeMenu(false);
  });

  menu?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusableElements = [...menu.querySelectorAll(focusableSelector)].filter(
      (element) => !element.hasAttribute('hidden')
    );

    if (!focusableElements.length) return;

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }

    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries.find((entry) => entry.isIntersecting);
      if (!visibleEntry) return;

      const activeHref = `#${visibleEntry.target.id}`;
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
      });
    },
    {
      threshold: 0.1,
      rootMargin: '-45% 0px -45% 0px',
    }
  );

  document
    .querySelectorAll('main section[id]')
    .forEach((section) => {
      if (section.id === 'hero' || section.id === 'ticker' || section.id === 'cta') return;
      sectionObserver.observe(section);
    });

  const updateBackToTop = () => {
    backToTop?.classList.toggle('is-visible', window.scrollY > 600);
  };

  backToTop?.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
    });
  });

  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();

  let heroVisible = true;

  const updateStickyCta = () => {
    if (!stickyCta) return;
    stickyCta.classList.toggle('is-visible', mobileQuery.matches && !heroVisible);
  };

  if (hero && stickyCta) {
    const stickyObserver = new IntersectionObserver(
      (entries) => {
        heroVisible = Boolean(entries[0]?.isIntersecting);
        updateStickyCta();
      },
      {
        threshold: 0.25,
      }
    );

    stickyObserver.observe(hero);
  }

  mobileQuery.addEventListener('change', () => {
    if (!mobileQuery.matches) {
      closeMenu(false);
    }
    updateStickyCta();
  });

  updateStickyCta();
}
