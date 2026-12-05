# ZETURX Landing Page

A static HTML/CSS/JavaScript landing page for ZETURX, built with semantic HTML, split CSS files, ES module JavaScript and no frameworks.

## File structure

- `index.html` — page structure, hero, sections, footer and feature mount points
- `css/base.css` — reset, variables, typography and base utilities
- `css/layout.css` — responsive layout and section/grid structure
- `css/components.css` — buttons, cards, forms, pills and shared UI
- `css/sections.css` — section styling, reveals and motion states
- `js/main.js` — bootstraps all modules
- `js/modules/reveal.js` — split text, reveal observer and count-up numbers
- `js/modules/motion.js` — shared requestAnimationFrame loop for progress, parallax, tilt and ticker speed
- `js/modules/content.js` — content card data, rendering, filtering and previews
- `js/modules/schedule.js` — weekly schedule data, rendering, timezone toggle, countdown and calendar export
- `js/modules/community.js` — community quote marquee content
- `js/modules/forms.js` — contact/newsletter validation and submit states
- `js/modules/navigation.js` — active nav, mobile menu, back-to-top and sticky mobile CTA
- `assets/README.md` — notes for swapping assets

## How to edit the schedule

Open `js/modules/schedule.js` and edit the `scheduleData` array near the top of the file.

Each item includes:

- `day` — short day label shown on the card
- `weekday` — JS weekday index (`0 = Sun`, `1 = Mon`, ... `6 = Sat`)
- `time` — stream start time in `HH:MM` using EAT as the base timezone
- `duration` — length in minutes
- `game` — stream title
- `cover` — image URL for the day card

## How to edit the content cards

Open `js/modules/content.js` and update the `contentItems` array.

Each card includes:

- `category` — `gameplay`, `reviews` or `highlights`
- `featured` — `true` if the card should span two columns on desktop
- `duration` — runtime badge
- `title` — card title
- `platform` — platform tag text
- `views` — view count label
- `href` — destination link
- `image` — thumbnail URL
- `video` — muted preview video URL

## How to swap images

Right now the project uses remote media URLs.

If you want local assets instead:

1. Put your files inside the `assets/` folder.
2. Replace the image/video URLs in `index.html`, `js/modules/content.js` and `js/modules/schedule.js`.
3. Keep width/height attributes on images to reduce layout shift.
4. Prefer WebP/AVIF for images and compressed MP4/WebM for previews.

## Running locally

You can open `index.html` directly, but some browsers handle ES modules more reliably through a simple static server.

Examples:

- VS Code Live Server
- `python -m http.server`
- any basic static file server

## Notes

- Countdown and schedule logic use EAT as the source timezone.
- Contact form posts to `https://jsonplaceholder.typicode.com/posts` as a placeholder endpoint.
- All reveal and pointer effects are reduced or disabled when `prefers-reduced-motion` is enabled.
