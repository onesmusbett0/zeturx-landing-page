const contentItems = [
  {
    id: 'night-queue',
    category: 'highlights',
    featured: true,
    duration: '18:42',
    title: 'Night Queue Chaos — the comeback that broke the lobby',
    platform: 'YouTube',
    views: '1.3M views',
    href: 'https://www.youtube.com',
    image:
      'https://images.pexels.com/photos/35730071/pexels-photo-35730071.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280',
    video: 'https://videos.pexels.com/video-files/9071224/9071224-uhd_3840_2160_25fps.mp4',
  },
  {
    id: 'rig-review',
    category: 'reviews',
    duration: '09:14',
    title: 'This new controller actually fixes my worst aim habit',
    platform: 'YouTube',
    views: '284K views',
    href: 'https://www.youtube.com',
    image:
      'https://images.pexels.com/photos/9794458/pexels-photo-9794458.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280',
    video: 'https://videos.pexels.com/video-files/9070659/9070659-uhd_3840_2160_25fps.mp4',
  },
  {
    id: 'squad-wipe',
    category: 'gameplay',
    duration: '12:03',
    title: 'Rank push with no comms, all instincts, zero mercy',
    platform: 'Twitch VOD',
    views: '412K views',
    href: 'https://www.youtube.com',
    image:
      'https://images.pexels.com/photos/9071735/pexels-photo-9071735.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280',
    video: 'https://videos.pexels.com/video-files/8128222/8128222-uhd_3840_2160_25fps.mp4',
  },
  {
    id: 'patch-talk',
    category: 'reviews',
    duration: '07:51',
    title: 'Patch notes that actually matter before your next drop-in',
    platform: 'YouTube',
    views: '96K views',
    href: 'https://www.youtube.com',
    image:
      'https://images.pexels.com/photos/7238759/pexels-photo-7238759.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280',
    video: 'https://videos.pexels.com/video-files/9070659/9070659-uhd_3840_2160_25fps.mp4',
  },
  {
    id: 'clip-dump',
    category: 'highlights',
    duration: '05:28',
    title: 'Five clips. Two clutches. One teammate losing his voice.',
    platform: 'Shorts',
    views: '638K views',
    href: 'https://www.youtube.com',
    image:
      'https://images.pexels.com/photos/15367435/pexels-photo-15367435.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280',
    video: 'https://videos.pexels.com/video-files/8128428/8128428-uhd_3840_2160_25fps.mp4',
  },
  {
    id: 'late-run',
    category: 'gameplay',
    duration: '16:20',
    title: 'Late-night ranked run with the stream calling every play',
    platform: 'Twitch VOD',
    views: '204K views',
    href: 'https://www.youtube.com',
    image:
      'https://images.pexels.com/photos/10350851/pexels-photo-10350851.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280',
    video: 'https://videos.pexels.com/video-files/9071224/9071224-uhd_3840_2160_25fps.mp4',
  },
];

function cardTemplate(item, index) {
  return `
    <article
      class="content-card ${item.featured ? 'is-featured' : ''}"
      data-id="${item.id}"
      data-category="${item.category}"
      data-reveal="up"
      data-delay="${Math.min(index * 60, 240)}"
    >
      <a class="content-card__link" href="${item.href}" target="_blank" rel="noreferrer" aria-label="Open ${item.title}">
        <div class="content-card__thumb">
          <img
            src="${item.image}"
            alt="${item.title}"
            width="1280"
            height="720"
            loading="lazy"
            sizes="(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw"
          />
          <video
            class="content-card__preview"
            muted
            loop
            playsinline
            preload="none"
            aria-hidden="true"
          >
            <source src="${item.video}" type="video/mp4" />
          </video>
          <span class="content-card__duration">${item.duration}</span>
        </div>
        <div class="content-card__body">
          <h3 class="content-card__title">${item.title}</h3>
          <div class="content-card__meta">
            <span class="content-card__tag">${item.platform}</span>
            <span>${item.views}</span>
          </div>
        </div>
        <span class="content-card__outline" aria-hidden="true"></span>
      </a>
    </article>
  `;
}

function playPreview(card) {
  const video = card.querySelector('video');
  if (!video) return;
  card.classList.add('is-previewing');
  video.play().catch(() => {});
}

function stopPreview(card) {
  const video = card.querySelector('video');
  if (!video) return;
  card.classList.remove('is-previewing');
  video.pause();
  video.currentTime = 0;
}

function stopAllPreviews(cards, exceptId = '') {
  cards.forEach((card) => {
    if (card.dataset.id === exceptId) return;
    stopPreview(card);
    delete card.dataset.primed;
  });
}

function animateFilter(container, filter) {
  const cards = [...container.querySelectorAll('.content-card')];
  const firstRects = new Map();

  cards.forEach((card) => {
    if (!card.classList.contains('is-hidden')) {
      firstRects.set(card.dataset.id, card.getBoundingClientRect());
    }
  });

  cards.forEach((card) => {
    const matches = filter === 'all' || card.dataset.category === filter;
    card.classList.toggle('is-hidden', !matches);
    if (!matches) {
      stopPreview(card);
      delete card.dataset.primed;
    }
  });

  requestAnimationFrame(() => {
    cards.forEach((card) => {
      if (card.classList.contains('is-hidden')) return;

      const lastRect = card.getBoundingClientRect();
      const firstRect = firstRects.get(card.dataset.id);

      if (firstRect) {
        const deltaX = firstRect.left - lastRect.left;
        const deltaY = firstRect.top - lastRect.top;

        card.animate(
          [
            { transform: `translate(${deltaX}px, ${deltaY}px)` },
            { transform: 'translate(0, 0)' },
          ],
          {
            duration: 420,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }
        );
      } else {
        card.animate(
          [
            { opacity: 0, transform: 'translateY(20px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 360,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }
        );
      }
    });
  });
}

export function initContent() {
  const container = document.getElementById('contentGrid');
  const filterButtons = [...document.querySelectorAll('.filter-pill')];
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!container) return;

  container.innerHTML = contentItems.map(cardTemplate).join('');
  document.dispatchEvent(new Event('app:reveal-refresh'));

  const cards = [...container.querySelectorAll('.content-card')];

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter || 'all';
      filterButtons.forEach((pill) => {
        const active = pill === button;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-pressed', String(active));
      });
      animateFilter(container, filter);
    });
  });

  cards.forEach((card) => {
    const link = card.querySelector('.content-card__link');

    if (finePointer) {
      card.addEventListener('mouseenter', () => {
        stopAllPreviews(cards, card.dataset.id);
        playPreview(card);
        document.body.classList.add('show-play-cursor');
      });

      card.addEventListener('mouseleave', () => {
        stopPreview(card);
        document.body.classList.remove('show-play-cursor');
      });

      link.addEventListener('focus', () => playPreview(card));
      link.addEventListener('blur', () => stopPreview(card));
    } else {
      link.addEventListener('click', (event) => {
        if (card.dataset.primed === 'true') return;

        event.preventDefault();
        stopAllPreviews(cards, card.dataset.id);
        playPreview(card);
        card.dataset.primed = 'true';

        window.setTimeout(() => {
          delete card.dataset.primed;
          stopPreview(card);
        }, 3500);
      });
    }
  });
}

export { contentItems };
