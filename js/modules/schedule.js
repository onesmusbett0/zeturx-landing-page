const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;
const EAT_ZONE = 'Africa/Nairobi';

const scheduleData = [
  {
    day: 'Mon',
    weekday: 1,
    time: '19:00',
    duration: 120,
    game: 'Warzone Ranked',
    cover:
      'https://images.pexels.com/photos/9071735/pexels-photo-9071735.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=720',
  },
  {
    day: 'Tue',
    weekday: 2,
    time: '20:30',
    duration: 90,
    game: 'Review Lab',
    cover:
      'https://images.pexels.com/photos/9794458/pexels-photo-9794458.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=720',
  },
  {
    day: 'Wed',
    weekday: 3,
    time: '18:00',
    duration: 120,
    game: 'Apex Grind',
    cover:
      'https://images.pexels.com/photos/15367435/pexels-photo-15367435.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=720',
  },
  {
    day: 'Thu',
    weekday: 4,
    time: '21:00',
    duration: 105,
    game: 'Patch Breakdown',
    cover:
      'https://images.pexels.com/photos/7238759/pexels-photo-7238759.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=720',
  },
  {
    day: 'Fri',
    weekday: 5,
    time: '19:30',
    duration: 150,
    game: 'Friday Drop',
    cover:
      'https://images.pexels.com/photos/35730071/pexels-photo-35730071.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=720',
  },
  {
    day: 'Sat',
    weekday: 6,
    time: '16:00',
    duration: 180,
    game: 'Community Customs',
    cover:
      'https://images.pexels.com/photos/10350851/pexels-photo-10350851.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=720',
  },
  {
    day: 'Sun',
    weekday: 0,
    time: '17:00',
    duration: 180,
    game: 'Sunday Live',
    cover:
      'https://images.pexels.com/photos/9072377/pexels-photo-9072377.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=720',
  },
];

const countdownFormatter = (value) => String(value).padStart(2, '0');

function getEatNow(baseDate = new Date()) {
  return new Date(baseDate.getTime() + EAT_OFFSET_MS);
}

function getSlotMinutes(slot) {
  const [hours, minutes] = slot.time.split(':').map(Number);
  return hours * 60 + minutes;
}

function getNextOccurrence(slot, baseDate = new Date()) {
  const eatNow = getEatNow(baseDate);
  const today = eatNow.getUTCDay();
  const nowMinutes = eatNow.getUTCHours() * 60 + eatNow.getUTCMinutes();
  const slotMinutes = getSlotMinutes(slot);

  let dayOffset = slot.weekday - today;
  if (dayOffset < 0 || (dayOffset === 0 && slotMinutes <= nowMinutes)) {
    dayOffset += 7;
  }

  const eatMidnight = Date.UTC(
    eatNow.getUTCFullYear(),
    eatNow.getUTCMonth(),
    eatNow.getUTCDate(),
    0,
    0,
    0
  );

  const candidatePseudoMs = eatMidnight + dayOffset * DAY_MS + slotMinutes * MINUTE_MS;
  return candidatePseudoMs - EAT_OFFSET_MS;
}

function getLastOccurrence(slot, baseDate = new Date()) {
  const eatNow = getEatNow(baseDate);
  const today = eatNow.getUTCDay();
  const nowMinutes = eatNow.getUTCHours() * 60 + eatNow.getUTCMinutes();
  const slotMinutes = getSlotMinutes(slot);

  let dayOffset = slot.weekday - today;
  if (dayOffset > 0 || (dayOffset === 0 && slotMinutes > nowMinutes)) {
    dayOffset -= 7;
  }

  const eatMidnight = Date.UTC(
    eatNow.getUTCFullYear(),
    eatNow.getUTCMonth(),
    eatNow.getUTCDate(),
    0,
    0,
    0
  );

  const candidatePseudoMs = eatMidnight + dayOffset * DAY_MS + slotMinutes * MINUTE_MS;
  return candidatePseudoMs - EAT_OFFSET_MS;
}

function getNextEvent(baseDate = new Date()) {
  return scheduleData
    .map((slot) => ({
      ...slot,
      startMs: getNextOccurrence(slot, baseDate),
    }))
    .sort((a, b) => a.startMs - b.startMs)[0];
}

function getLiveEvent(baseDate = new Date()) {
  const now = baseDate.getTime();
  return scheduleData.find((slot) => {
    const startMs = getLastOccurrence(slot, baseDate);
    const endMs = startMs + slot.duration * MINUTE_MS;
    return now >= startMs && now < endMs;
  });
}

function formatEventTime(date, mode) {
  const options = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  };

  if (mode === 'eat') {
    return new Intl.DateTimeFormat('en-GB', {
      ...options,
      timeZone: EAT_ZONE,
    }).format(date);
  }

  return new Intl.DateTimeFormat(undefined, options).format(date);
}

function getCurrentWeekday(mode) {
  if (mode === 'eat') {
    return getEatNow().getUTCDay();
  }
  return new Date().getDay();
}

function getLocalZoneShortName() {
  const parts = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(new Date());
  return parts.find((part) => part.type === 'timeZoneName')?.value || 'local time';
}

function createScheduleCard(slot, index, mode, currentDay, liveEvent) {
  const nextStart = new Date(getNextOccurrence(slot));
  const displayTime = formatEventTime(nextStart, mode);
  const isCurrentDay = slot.weekday === currentDay;
  const isLive = liveEvent?.day === slot.day;

  return `
    <article
      class="schedule-card ${isCurrentDay ? 'is-current' : ''}"
      tabindex="0"
      data-day-card
      data-day-index="${slot.weekday}"
      data-reveal="up"
      data-delay="${index * 60}"
    >
      <div class="schedule-card__day">
        <p class="schedule-card__name">${slot.day}</p>
        ${isLive ? '<span class="content-card__tag">Live</span>' : ''}
      </div>
      <figure class="schedule-card__cover">
        <img src="${slot.cover}" alt="${slot.game}" width="720" height="900" loading="lazy" />
      </figure>
      <p class="schedule-card__time">${displayTime}</p>
      <h3 class="schedule-card__game">${slot.game}</h3>
    </article>
  `;
}

function toICSDate(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function initSchedule() {
  const rail = document.getElementById('scheduleRail');
  const timezoneLabel = document.getElementById('timezoneLabel');
  const timezoneToggle = document.getElementById('timezoneToggle');
  const calendarButton = document.getElementById('calendarButton');
  const liveIndicator = document.getElementById('liveIndicator');
  const valueNodes = {
    hours: document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]'),
  };

  if (!rail) return;

  let mode = 'eat';

  const updateTimezoneLabel = () => {
    timezoneLabel.textContent = mode === 'eat' ? 'Times shown in EAT' : `Times shown in ${getLocalZoneShortName()}`;
    timezoneToggle.textContent = mode === 'eat' ? 'Show local time' : 'Show EAT';
  };

  const render = () => {
    const currentDay = getCurrentWeekday(mode);
    const liveEvent = getLiveEvent();

    rail.innerHTML = scheduleData
      .map((slot, index) => createScheduleCard(slot, index, mode, currentDay, liveEvent))
      .join('');

    document.dispatchEvent(new Event('app:reveal-refresh'));

    const currentCard = rail.querySelector('.schedule-card.is-current');
    if (window.innerWidth < 900 && currentCard) {
      const left = currentCard.offsetLeft - (rail.clientWidth - currentCard.offsetWidth) / 2;
      rail.scrollTo({
        left,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    }
  };

  const updateCountdownSegment = (unit, nextValue) => {
    const node = valueNodes[unit];
    if (!node || node.textContent === nextValue) return;
    node.textContent = nextValue;
    node.classList.remove('is-flipping');
    void node.offsetWidth;
    node.classList.add('is-flipping');
  };

  const updateCountdown = () => {
    const now = new Date();
    const nextEvent = getNextEvent(now);
    const liveEvent = getLiveEvent(now);
    const difference = Math.max(0, nextEvent.startMs - now.getTime());
    const totalSeconds = Math.floor(difference / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    updateCountdownSegment('hours', countdownFormatter(hours));
    updateCountdownSegment('minutes', countdownFormatter(minutes));
    updateCountdownSegment('seconds', countdownFormatter(seconds));

    liveIndicator.hidden = !liveEvent;

    const currentCard = rail.querySelector('.schedule-card.is-current .content-card__tag');
    if (liveEvent && currentCard) {
      currentCard.textContent = 'Live';
    }
  };

  timezoneToggle.addEventListener('click', () => {
    mode = mode === 'eat' ? 'local' : 'eat';
    updateTimezoneLabel();
    render();
  });

  calendarButton.addEventListener('click', () => {
    const nextEvent = getNextEvent(new Date());
    const start = new Date(nextEvent.startMs);
    const end = new Date(nextEvent.startMs + nextEvent.duration * MINUTE_MS);

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ZETURX//Weekly Stream//EN',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@zeturx.live`,
      `DTSTAMP:${toICSDate(new Date())}`,
      `DTSTART:${toICSDate(start)}`,
      `DTEND:${toICSDate(end)}`,
      `SUMMARY:ZETURX Live — ${nextEvent.game}`,
      'DESCRIPTION:Live session with ZETURX. Queue up early and bring the squad.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zeturx-${nextEvent.day.toLowerCase()}-stream.ics`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  rail.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;

    const cards = [...rail.querySelectorAll('[data-day-card]')];
    const active = document.activeElement.closest('[data-day-card]');
    const currentIndex = Math.max(cards.indexOf(active), 0);
    const nextIndex = event.key === 'ArrowRight' ? currentIndex + 1 : currentIndex - 1;
    const nextCard = cards[nextIndex];

    if (!nextCard) return;

    event.preventDefault();
    nextCard.focus();
    nextCard.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  });

  updateTimezoneLabel();
  render();
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
}

export { scheduleData };
