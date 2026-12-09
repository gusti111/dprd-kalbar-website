# UI/UX Review Notes

Date: 9 December 2026  
Scope: Home, Profil DPRD, Pimpinan, Berita, Baca Berita, Informasi Publik (plus the existing agenda and legislation directories)

## Existing design system

The website already has a shared visual language. The redesign keeps it rather than introducing a new government-site template:

- Forest Green `#173F2C` and Deep Forest `#102B1F` remain the structural colors.
- Gold `#C9A354` remains the accent; Paper `#F5F4EE` remains the page surface; Civic Blue `#356A89` is exposed as a named token for information-oriented accents.
- Newsreader provides the editorial display type; DM Sans remains the interface/body family.
- Shared `.container`, header/navigation, buttons, cards, and footer remain the common layout primitives.

## Page-by-page review

| Page | Existing hierarchy retained | Review focus |
|---|---|---|
| Home | Institutional introduction, mandate summary, shortcuts, news and documentation | Hero media is now the first focal point; copy/CTA remains readable above the visual |
| Profil DPRD | Page introduction, functional sections, legal references | Keep long-form text width controlled and preserve direct source links |
| Pimpinan | Leadership introduction and attributed photo cards | Keep photo crops consistent; retain individual source attribution and role/date context |
| Berita | Current publications, dated archive, video records | Keep publication date distinct from event date and avoid competing card treatments |
| Baca Berita | Editorial summary with separate original-source action | Keep reading column narrow enough for long-form readability; source action remains clear |
| Informasi Publik | Source directory and practical access guidance | Preserve clear separation between official channels and the independent concept site |

The change intentionally does not replace page structures, navigation, article routing, or content data. Those remain outside the hero-specific scope.

## Hero composition

- Full-width media stage spans the complete hero canvas; the text and calls to action sit above it.
- Each visual slide is paired with one content slide through the existing carousel index.
- Video uses an HTML5 `video` element, cover cropping, muted autoplay, loop, inline playback, lazy source detection, and a poster fallback.
- Photo slides use published DPRD documentation; the media credit and source link change with the active slide.
- The gradient is stronger behind the content and fades toward the visual side, keeping text contrast without making the image disappear.
- Desktop uses left-aligned editorial copy and bottom-aligned controls. Mobile increases vertical breathing room, stacks the media-credit action, and moves controls into a compact lower rail.

## Interaction and accessibility

- Previous/next, slide dots, pause/resume, keyboard arrows, and touch swipe operate one shared carousel state.
- The active slide is exposed with `aria-hidden` state; inactive media is not presented as current.
- The local video is paused when its slide is inactive, when the tab is hidden, or when the carousel is paused.
- `prefers-reduced-motion` prevents video loading/autoplay and removes hero transitions.
- Video audio is not needed to understand the page; the source recording remains an optional link.

## Remaining limitations

1. The official local video file has not been supplied. The expected path is `assets/videos/hero-kalbar.mp4`; until then, the licensed building photograph remains the poster and fallback.
2. Reuse permission for the two DPRD publication photographs has not been established by their source pages. Source attribution remains visible, but permission should be obtained before institutional reuse or copying the files into the repository.
3. The reference ZIP/HTML archive mentioned in the brief was not discoverable in the currently available conversation/library files. The layout direction was implemented from the detailed structure and behavior described in the brief.
4. This is an independent website concept, not the official DPRD Kalimantan Barat website.

## Verification

The existing Playwright coverage already iterates 15 viewport widths (320–2560 CSS px) across eight pages including the internal news reader and captures full-page evidence at 390 px and 1440 px. The hero-specific browser assertion is updated to validate HTML5 media attributes, media/content synchronization, poster fallback, and source-link switching. The workflow change only publishes the already captured homepage screenshots as a short-lived artifact; test runner, viewport matrix, and test execution are unchanged.
