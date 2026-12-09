# Hero Media Asset Notes

## Current implementation

Homepage hero is a single synchronized carousel. Text slides and visual slides share the same active index; the implementation does not create a second carousel. Slide 1 is prepared for an HTML5 video background. Slides 2 and 3 use published documentation photographs.

## Required local footage

**Expected path:** `assets/videos/hero-kalbar.mp4`

No local footage was included in the repository state or the accessible reference archive. The video is therefore not fabricated and the current page remains fully usable with the poster image.

When an official video is supplied:

1. Confirm the footage owner and written reuse permission.
2. Place the approved file at `assets/videos/hero-kalbar.mp4`.
3. Keep the current `data-local-video` attribute and test playback on Safari/iOS, Chromium, and Firefox.
4. Prefer a 16:9 landscape export with H.264 video; no audio track is required for the background experience.
5. Keep a poster image in the `poster` attribute so the page remains useful before playback and when playback is unavailable.
6. Do not replace the poster with a generated or unrelated image and do not describe the video as available until the file is committed.

The loader checks the local path only when the video slide is active. It does not download a video while the visitor is viewing the photo slides. Unsupported, missing, or failed video playback leaves the poster visible.

## Visual sources used now

| Purpose | Image / source | Notes |
|---|---|---|
| Poster and building visual | [Gedung DPRD Kalimantan Barat — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gedung_DPRD_Kalimantan_Barat.jpg) | Photographer: SingkawangTELADAN. CC BY-SA 4.0. Retain attribution and license link. |
| Documentation slide | [Pidato perdana Gubernur — Sekretariat DPRD](https://dprd.kalbarprov.go.id/berita/pidato-perdana-gubernur-kalimantan-barat-periode-2025-2030/) | Published photo; reuse permission not confirmed. Source is linked in the hero. |
| Documentation slide | [Penyampaian laporan kegiatan reses — Sekretariat DPRD](https://dprd.kalbarprov.go.id/berita/paripurna-penyampaian-laporan-kegiatan-reses/) | Published photo; reuse permission not confirmed. Source is linked in the hero. |
| Related video archive | [Adpim Prov Kalbar — Rapat Paripurna dan Penetapan Raperda, 9 Desember 2025](https://www.youtube.com/watch?v=y1F5LUtmVvc) | Optional source link, not embedded as the hero background. It is not a replacement for the required local MP4. |

## Interaction and accessibility

- Autoplay is muted, inline, and optional. The hero copy and CTA communicate the page without sound.
- Inactive media slides are hidden; the video is paused when the video slide is not active.
- A missing video keeps the poster visible.
- Reduced-motion mode does not request or autoplay the video and disables media transitions.
- Previous/next, direct slide indicators, keyboard arrows, swipe, and pause/resume all update the same carousel state.
- The media source link always follows the active visual.

## Permission and editorial limits

The website is an independent concept, not the official DPRD website. Source attribution does not itself grant reuse permission. Obtain approvals before copying photos or video into a public repository or deploying the site as an institutional channel.
