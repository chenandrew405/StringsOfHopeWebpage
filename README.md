# Strings of Hope

A responsive website for a nonprofit that introduces young children to string instruments. Built with React, Vite, and Lucide icons.

## Run the website

Requires Node.js 20.19+ or 22+.

```sh
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://127.0.0.1:5173`.

```sh
npm run build
npm run preview
```

The production website is generated in `dist/`. Deploy that directory to any static website host, such as Netlify, Vercel, or Cloudflare Pages. The build includes an HTML entry for each page (`about/index.html`, `schedule/index.html`, and `gallery/index.html`), so direct links and refreshes work on hosts that serve directory index files. No single-page-app rewrite is required. A `404.html` page is also included for hosts that support custom error pages.

## Pages

- `/` — a welcome, a short About preview, the next two events, three gallery photos, and ways to join.
- `/about` — the complete mission, approach, leadership biographies, and instrument overview.
- `/schedule` — all upcoming events, category filters, event details, and calendar downloads.
- `/gallery` — the full photo gallery and keyboard-accessible lightbox.

Every page includes the same navigation and footer, with links back to Home. Join links return to `/#join`. The mobile navigation and active page indicator work on every page.

## Update the event schedule without editing code

```sh
npm run schedule
```

Open `http://127.0.0.1:4174` to add, edit, or remove events. Click **Save schedule**, refresh the development site, and rebuild/redeploy when ready to publish. The editor runs locally; it is not a public admin page.

See [the schedule guide](docs/SCHEDULE.md) for event fields, time zones, calendar downloads, and contact configuration.

## What is included

- Sticky desktop navigation and a mobile menu, with Home, About, Schedule, Gallery, and Join links.
- Responsive hero, mission, instrument overview, and footer.
- A text-only serif wordmark in the header and compact Strings of Hope × UstartTeaching branding in the footer of every page, using the supplied partner artwork.
- Leadership cards show cropped portraits, names, and roles; opening a card reveals the full portrait and proofread biography. Edit `src/data/leadership.js` to update the displayed bios. The proofread source is also saved in `Bios/bios.md`.
- Optimized copies of the supplied photos and a stock instrument photograph with a local fallback.
- Upcoming event filters, detail dialogs, and `.ics` calendar downloads.
- Three-photo homepage preview linking to a full six-photo gallery with keyboard navigation, Escape-to-close, and focus restoration.
- Join options for families, volunteers, and partners.
- A validated inquiry form that opens an email to `chenandrew405@gmail.com` in the visitor's email app. Update `contactEmail` in `public/data/site.json` to change the recipient.

## Content to replace before launch

The schedule starts empty, with `--` shown in blank calendar rows. Add real events through the editor; missing dates, times, venues, and descriptions are stored as `null` and displayed as `--`. Confirm the instrument offerings and organization copy in `src/App.jsx` before launch.

The inquiry form does not create registrations or send email through a server. For live online applications, connect a form service or backend before changing that behavior or claiming that applications were submitted.

## Structure

```text
src/App.jsx                 Header, hero, about, instruments, footer
src/components/             Schedule, gallery, join form, section styles
src/styles.css              Design system and responsive page styles
src/lib/events.js           Date formatting and calendar generation
src/lib/pages.js            Page paths, labels, and metadata
vite.config.js              Build configuration and static page entries
public/data/events.json     Editable event calendar
public/data/site.json       Contact configuration
public/images/              Optimized photos used by the site
scripts/edit-events.mjs     Local event editor
Images/                     Original user-supplied photos, preserved
```

Google Fonts supplies DM Sans and DM Serif Display, with system font fallbacks. The instrument image uses Unsplash with a local photo fallback when offline. See [photo credits](docs/PHOTO-CREDITS.md).
