# Assets folder

Use this folder if you want to replace the current remote image/video URLs with local files.

Suggested swaps:

- creator portraits → transparent PNG/WebP cut-outs
- content thumbnails → 16:9 WebP/AVIF
- preview clips → muted MP4/WebM
- schedule covers → portrait crops around 4:5

After adding files here, update the matching paths in:

- `index.html`
- `js/modules/content.js`
- `js/modules/schedule.js`
