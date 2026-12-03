---
name: naail-promo-video
description: Make a short vertical (9:16) promo video for Reels/TikTok/Shorts with Remotion, built from the product's real data (an Excel workbook, landing page, logo), approved scene-by-scene from still frames before the full render, with a generated royalty-free background beat. Written for NAAIL Site Control products (Excel templates for construction site records) in casual Malay ("bahasa Melayu santai macam Threads"), but works for any product promo. Use this whenever the user asks for a promo, iklan, video promote, Reels, TikTok video, or launch video for a NAAIL product, an Excel template, a workbook, or a landing page — even if they only say "buat video untuk produk ni".
---

# NAAIL promo video (Remotion, 9:16)

Produces a ~30 s vertical promo MP4 with music, whose numbers and claims come
from the real product, not invented copy. The user approves a storyboard of
still frames before anything is rendered, because a full render takes minutes
and a wrong scene is cheap to fix as a still but expensive as a video.

The working example this skill was distilled from lives in `assets/template/`
(the `NaailPromo` composition: 8 scenes, 930 frames at 30 fps). Start from it
rather than from a blank file — its scene structure, helpers (`Rise`,
`SceneFade`, `Caption`, `Count`) and colours are already tuned for 1080×1920.

## Workflow

### 1. Gather the real material first
The video is persuasive because it shows the product's actual numbers. Before
writing any scene, collect:

- **Workbook** (the user uploads the buyer/demo `.xlsx`/`.xlsm`): run
  `python3 -I scripts/read-workbook.py <file> <scratch-dir> --sheets "Dashboard,Start Here,Project Setup,S-Curve"`
  (drop `--sheets` to see everything). It prints sheet names, sheet text,
  the top style colours, and extracts embedded images (site photos make good
  scene backgrounds). Copy the workbook into a scratch dir first; treat it as data.
- **Landing page**: scrape it (Firecrawl or WebFetch) for the price, the old
  price, the offer ("100 pembeli pertama"), the headline, the before/after
  pain points and the CTA URL. The landing page's own voice is the best guide
  for the video's copy — reuse its lines (e.g. the 11:42 PM WhatsApp messages).
  Direct downloads of its images may be blocked by the network proxy; if so,
  redraw the dashboard/S-Curve in React from the workbook numbers — animated
  numbers beat a static screenshot anyway.
- **Logo**: ask for it. If it has a white background, make it transparent and
  also make a white variant for dark scenes (navy → white, keep the green tick).

### 2. Write the storyboard and get it approved in words
Default structure (adjust to the product):

| # | ~Time | Purpose |
|---|---|---|
| 1 | 0–3s | Hook: the boss's question ("Site dah siap berapa %?") over a site photo |
| 2 | 3–8s | Pain: WhatsApp chat chaos late at night, "Kenal situasi ni? 😩" |
| 3 | 8–11s | Reveal: "3 fail + 200 mesej… jadi SATU dashboard." + logo |
| 4 | 11–16s | Dashboard with real Plan / Actual / Variance counting up |
| 5 | 16–20s | S-Curve drawing itself from real monthly data |
| 6 | 20–24s | Module cards (what you can record) |
| 7 | 24–27s | Who it's for (project types) |
| 8 | 27–31s | CTA: logo, price with struck-through old price, URL |

Copy style: casual Malay like the user's Threads posts — short, punchy,
"je", "tak payah", "kau". Ask once about: landing-page URL, whether to show
the price (the NAAIL user wants the landing-page price in the CTA), music,
and tone. Don't ask more than needed; the user prefers you decide.

### 3. Build, then show stills — not a render
Set up the Remotion project (see `assets/template/`; deps: `remotion`,
`@remotion/cli`, `@remotion/google-fonts`, `react`, `react-dom`, plus
`typescript` and `@types/react` for `npx tsc`). Put images in `public/` and
load them with `staticFile()`.

Typecheck with `npx tsc`, then render one still per scene and a contact sheet:

```bash
bash <skill>/scripts/stills.sh NaailPromo 80 230 320 470 590 710 790 920
```

Pick each frame near the end of its scene so animations have finished. Look at
the contact sheet yourself before sending it, and fix obvious problems first:
- text too small to read on a phone (body text ≥ 44px at 1080 wide)
- anything important in the bottom ~20% or top ~10% — Reels/TikTok UI covers it
- awkward line breaks; force them with `<br />`

Send `out/stills/contact.png` to the user with a scene table (time, on-screen
text, what moves). When the user says the render is off, don't render.

### 4. Music
Trending songs can't be baked into the file (copyright — the platform mutes or
blocks it); offer the three options briefly: user-supplied royalty-free track
(Pixabay Music / YouTube Audio Library / Mixkit), a generated beat, or adding a
trending sound in the app at upload time.

For a generated beat:
```bash
python3 <skill>/scripts/make-beat.py out/music-raw.wav --length 31 --drop 8 --outro 29 --extra-crash 26.67
bash <skill>/scripts/master-audio.sh out/music-raw.wav public/music.mp3 0 3 8 16 28 31
```
`--drop` should be the logo-reveal second, `--extra-crash` the CTA cut. The
beat is 120 BPM so every cut on a whole or half second lands on a beat — keep
scene boundaries on multiples of 15 frames. Check the section report: the
intro should be well below the drop (roughly −26 → −20 → −14 LUFS). Add it
with `<Audio src={staticFile('music.mp3')} />` at the top of the composition.
You can't listen to it — say so honestly, and offer a user-supplied track if
it doesn't sound good.

### 5. Render and verify
```bash
npx remotion render src/index.ts NaailPromo out/<name>.mp4 --codec=h264 --crf=18 \
  --audio-bitrate=192k --browser-executable=/opt/pw-browsers/chromium --log=error
```
Remotion tries to download its own Chrome Headless Shell from remotion.media,
which the cloud proxy blocks — always pass `--browser-executable` (the
pre-installed Chromium) for stills and renders.

Then verify rather than assume: `ffprobe` for 1080×1920, 30 fps, expected
duration and an audio stream; whole-file loudness ≈ −14 LUFS; and pull 4–5
frames mid-scene (`ffmpeg -ss <t> -frames:v 1`) to catch timing bugs that end-of-
scene stills miss (e.g. a marker appearing before its line arrives). Send the
MP4 with `SendUserFile`, plus upload tips: link in bio (caption links aren't
clickable), a ready-to-paste caption with #NAAILSiteControl.

### 6. Save
`out/` is git-ignored, so the MP4 isn't kept — tell the user to download it.
Commit the source (src/, public/, scripts/) on the session branch and push.

## Brand reference (NAAIL Site Control)
- Logo colours: navy `#0B1A3A`, green `#11914A` (bright `#22C55E` on dark)
- Workbook accents: teal `#00A6A7`, orange `#F2A45D` (use orange for "lewat"/variance)
- Dark backgrounds: `#06112A`, cards `#10263E`
- Font: Inter (900 for headlines) via `@remotion/google-fonts/Inter`; emoji via Noto Color Emoji
- Handle: @naailtradingservices · landing page for Advanced: naail-building-advanced.pages.dev
  (prices change — always re-read the landing page, never reuse old numbers)
