# Portfolio

Brian An's portfolio, built with Next.js, React, and Tailwind CSS.

- `/` - About, work, and GitHub contributions
- `/projects` - Software projects
- `/photography` - Photography
- `/lab` and `/writing` - Coming soon

## Development

```sh
npm ci
npm run dev
```

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests cover desktop and mobile navigation, link highlights, project carousels, photo captions, keyboard access, the bus stop scene, website previews, and social links.

The home contribution calendar loads Brian-An's past year of activity from the public [GitHub Contributions API](https://github.com/grubersjoe/github-contributions-api).
The service caches data for one hour; if it is unavailable, the rest of the page and the GitHub profile link remain usable.
Narrow screens show the most recent months of the calendar, while the total still covers the whole year.

Photo dates and locations are maintained in `constants/gallery.ts`.
The `date` field supplies the caption and image labels.

Projects, their bullet points, and their carousel media are maintained in `constants/projects.ts`, with media files in `public/projects/`.
Clips are muted MP4s with a poster frame; a carousel advances after each clip ends and every few seconds on images, and pauses on hover, focus, and reduced motion.
Arrows, dots, and horizontal swipes move between slides.

The bus stop scene in the bottom-right corner is drawn on a canvas by `components/BusStop.tsx`, with sprites in `lib/bus-stop-sprites.ts`.
Its sky follows the visitor's local time: morning, day, dusk with the shelter lamp on, and night with stars.
An LED departure board under the shelter roof shows that local time in the visitor's 12- or 24-hour format.
