# Test report

Run: 2026-12-14T12:54:54.917Z

## Horizontal overflow
- [PASS] 320px viewport: scrollWidth 320 <= clientWidth 320
- [PASS] 640px viewport: scrollWidth 640 <= clientWidth 640 (this is a 1280px window at 200% browser zoom)
- [PASS] 768px viewport: scrollWidth 768 <= clientWidth 768
- [PASS] 1280px viewport: scrollWidth 1280 <= clientWidth 1280
- [PASS] 320px viewport with root font-size 200%: scrollWidth 320 <= clientWidth 320
- [PASS] 320px reflow check (equals 1280px window at 400% zoom): no horizontal scroll

## Breakpoint (md = 48rem = 768px)
- event grid at 767px: 1 column(s)
- event grid at 768px: 2 column(s)
- [PASS] Event grid switches 1 -> 2 columns exactly at 768px
- [PASS] Navigation flex-direction switches column -> row at 768px

## Typography at 200% zoom (640px viewport)
- p: 18px computed
- label: 16px computed
- h1: 48px computed
- [PASS] Body/label text >= 16px CSS, headline >= 32px

## Semantics
- [PASS] Landmarks: {"header":1,"nav":1,"main":1,"footer":1}
- [PASS] Heading levels in order, one h1: 1,2,3,3,3,3,2,2
- [PASS] Every form control has an explicit <label for>. Unlabelled: 0
- [PASS] No duplicate ids
- Accessibility tree saved to docs/accessibility-tree.txt

## Keyboard focus (Tab through the page at 1280px)
- 15 focus stops:

  1. a "Skip to main content" outline 3px solid rgb(27, 79, 209)
  2. a "Loopback Tech Club" outline 3px solid rgb(27, 79, 209)
  3. a "Events" outline 3px solid rgb(27, 79, 209)
  4. a "Join" outline 3px solid rgb(27, 79, 209)
  5. a "Contact" outline 3px solid rgb(27, 79, 209)
  6. a "Join the club" outline 3px solid rgb(15, 27, 45)
  7. a "See upcoming events" outline 3px solid rgb(15, 27, 45)
  8. a "Save a spot for Git and GitHub from zero" outline 3px solid rgb(27, 79, 209)
  9. a "Save a spot for Hack the Quad" outline 3px solid rgb(27, 79, 209)
  10. a "Save a spot for Soldering 101" outline 3px solid rgb(27, 79, 209)
  11. a "Save a spot for the alumni talk" outline 3px solid rgb(27, 79, 209)
  12. input "name" outline 3px solid rgb(27, 79, 209)
  13. input "email" outline 3px solid rgb(27, 79, 209)
  14. button "Join the club" outline 3px solid rgb(255, 255, 255)
  15. a "loopback@eastbrook.example" outline 3px solid rgb(255, 210, 63)
- [PASS] Every focus stop shows a >=3px outline
- [PASS] First Tab stop is the skip link
- [PASS] Form: name, email and submit are all reachable
- [PASS] Every focus target is at least 24px tall (WCAG 2.5.8)

## Form mockup behaviour
- [PASS] Submit message: "Looks good, but this is a mockup. Nothing was saved or sent."
- [PASS] No network request is made on submit

**All checks passed.**
