# Design System — DPRD Kalbar Website Concept

## Brand direction
**West Kalimantan Civic Identity** — editorial, grounded, informative, restrained. This is an independent visual interpretation, not an approved DPRD brand guideline.

## Colour tokens
| Token | Value | Role |
|---|---|---|
| Forest 950 | #102B1F | Deep text/footer |
| Forest 900 | #173F2C | Primary institutional green |
| Forest 800 | #225B3D | Buttons and links |
| Forest 700 | #2D704A | Secondary green |
| Gold | #C9A354 / #E2C983 | Accent |
| Red | #BA483A | Restrained accent |
| Civic blue | #356A89 | Secondary utility accent |
| Civic orange | #D77C3E | Secondary identity reference |
| Paper | #F5F4EE | Main background |
| Surface | #FFFEFA | Content surface |

Green, gold, white, red, and black are inspired by the regional emblem colour set in Perda Kalbar No. 4/1964. This is not an official DPRD web palette.

## Type and layout
- Newsreader for editorial headings; DM Sans for body; Manrope for labels/navigation.
- Max width 1216px; responsive single-column mobile flow.
- 4/8-point spacing rhythm, generous section spacing, thin rules, modest elevation.

## Motion
- Hero carousel: 7.2 seconds, manual controls, pause/resume, touch swipe.
- Scroll reveal: opacity + 18px translate, 700ms easing.
- Navigation/search: 200–250ms.
- Respect prefers-reduced-motion; autoplay disabled when reduced motion is enabled.

## Data visualization
No numeric KPI or charts are included because the prototype has no verified time series or comparable dataset. Three statutory functions are shown as editorial content, not fabricated statistics.

## Accessibility
- Supporting text on the paper and white surfaces uses a darker muted token (#626E65) to reach at least 4.5:1 contrast.
- Metadata text on the dark hero uses a light solid token (#D6DECE) rather than low-opacity white.
- Focus-visible outlines, keyboard controls, image alt text, viewport metadata, and reduced-motion support are included.
- Motion is progressive enhancement; the content remains available when JavaScript is disabled.

## Responsive QA coverage

The Playwright suite checks page layout at 15 viewport widths: 320, 360, 375, 390, 430, 540, 620, 768, 820, 861, 1024, 1280, 1440, 1920, and 2560 CSS pixels. It verifies the five public pages, mobile navigation, local search, hero carousel controls, and reduced-motion preference. Automated viewport checks do not replace physical-device checks for touch, operating-system zoom, orientation, and network conditions.
