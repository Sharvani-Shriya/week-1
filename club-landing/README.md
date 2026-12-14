# Loopback Tech Club: responsive landing page

A static, mobile-first landing page for a (fictional) college technical club:
navigation bar, event cards, membership form mockup and contact information.
Built with plain HTML and Tailwind CSS v4, compiled locally with the Tailwind CLI.
No framework, no CDN, no external requests (the font is self-hosted).

![1280px](screenshots/1280.png)

## Build instructions

Requires Node.js 18 or newer.

```bash
npm install          # installs Tailwind CLI, the font and Playwright (for tests)
npm run build        # compiles src/input.css -> dist/styles.css, copies HTML + font into dist/
npm run serve        # optional: serves dist/ at http://localhost:8080
```

Open `dist/index.html` directly, or use the server above.
While editing, run `npm run watch` in one terminal; it recompiles the CSS on every change
(re-run `npm run build` to copy the HTML).

### Tests and screenshots

```bash
npm test             # overflow, breakpoint, semantics, keyboard-focus and form checks
npm run screenshots  # writes screenshots/320.png, 768.png, 1280.png
```

These use Playwright's Chromium. If Playwright cannot download a browser on your machine, run
`npx playwright install chromium`, or set `CHROMIUM_PATH` to an existing Chrome/Chromium binary.

## Folder layout

```
src/index.html        page source (edit this)
src/input.css         Tailwind entry: theme tokens, font-face, focus style, reduced-motion rule
dist/                 build output (index.html, styles.css, fonts/)
scripts/              copy-static, browser launcher, screenshots, audit
screenshots/          320.png  768.png  1280.png  (full page)
docs/test-report.md   output of the latest `npm test`
docs/accessibility-tree.txt   Chromium accessibility tree of the page
```

## Layout choices

**One documented breakpoint: `md` = 48rem (768px).** Everything is mobile-first; only
`md:` variants change the layout.

| Area | Below 768px | 768px and up | Technique |
|---|---|---|---|
| Navigation | Brand on one row, links wrap beneath it | Brand left, links right on one row | Flexbox (`flex-col` to `md:flex-row`, `flex-wrap` on the link list) |
| Hero | Headline, then the Build Night panel | Two columns | Grid |
| Event cards | One column | Two columns | Grid (`grid-cols-1 md:grid-cols-2`) |
| Membership | Pitch, then form | Pitch left, form right | Grid |
| Contact | Stacked | Two columns | Grid |

Why 768px: it is where a tablet in portrait gets enough width for two columns of cards
(about 340px each) with comfortable line lengths. Below it, two columns would leave cards too
narrow for their text. Four events make a tidy 2 x 2 grid, so I did not add a third-column
breakpoint.

**No hamburger menu.** There are only three links, so they wrap onto a second row on phones.
That avoids JavaScript, keeps every link visible and keeps the tab order simple.

**Reflow and zoom.** Sizes use `rem` and the content never uses fixed widths. Grid children
have `min-w-0` and the body uses `overflow-wrap: anywhere`, so long words and the email address
wrap instead of forcing sideways scroll. A 1280px window at 200% zoom is a 640px viewport, and
a 320px viewport is the same as 1280px at 400%; both are tested.

**Visual direction.** Graph-paper hero, hard 2px ink borders, one hi-vis yellow accent
(`#ffd23f`) used for event dates and the mockup notice, and Space Grotesk as the single typeface.
Colours and font are Tailwind theme tokens in `src/input.css`.

**Motion.** There is no animation. The only transitions are button colour changes, and a
`prefers-reduced-motion: reduce` rule switches them off.

## Accessibility

- Landmarks: skip link, `header`, `nav` (labelled "Main"), `main`, `footer`.
- Headings: one `h1`, `h2` for Upcoming events, Become a member and Contact, `h3` for each event. No levels skipped.
- Each event is an `<article>` in a list with a `<time datetime>`. "Save a spot" links carry a
  visually hidden suffix naming the event so link text is unique out of context.
- Form: every control has an explicit `<label for>`, `autocomplete` values, `required`, and the
  email control is described by a hint via `aria-describedby`. Status text uses `role="status"`.
- Focus: all interactive elements get a 3px outline with a 6px halo, in blue on light
  surfaces and yellow on the dark footer.
- Colour contrast: ink on white/paper/yellow, white on ink, and blue (#1b4fd1) on white all exceed 4.5:1.

## Membership form is a mockup

The form has labelled **Full name** and **College email** fields and a submit button, but
**registration is not persisted**. There is no `action`, no `method` and no network request.
The submit handler only runs the browser's own validation and then shows
"Looks good, but this is a mockup. Nothing was saved or sent." A visible notice above the
fields says the same. To make it real, add a backend endpoint, set the form's `action`/`method`
(or `fetch` to it), and remove the `preventDefault` script at the bottom of `src/index.html`.

## Test results

Latest run is in [docs/test-report.md](docs/test-report.md). All checks pass:

- No horizontal overflow at 320, 640 (1280 at 200% zoom), 768 and 1280px, and at 320px with root text enlarged to 200%.
- Grid goes 1 to 2 columns, and nav goes column to row, exactly between 767px and 768px.
- 15 keyboard stops in logical order; each shows a 3px outline; the skip link is first.
- Landmarks, heading order, labels and unique ids verified; accessibility tree saved.

What I did **not** do: test with a real screen reader (NVDA, VoiceOver) or on physical devices.
Keyboard and accessibility-tree checks were run through Playwright's Chromium
(Tab key, `ariaSnapshot`), not by hand in DevTools. Worth a manual pass before you publish.

## Placeholder content

Club name, college, room numbers, dates and email address are invented sample content.
