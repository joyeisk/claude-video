---
name: tiru-gaya-video
description: Use when the user sends a reference video (a screen recording of a Threads/IG/TikTok post, an MP4, a URL) and wants a new video "macam ni", "tiru gaya video ni", "buat mcm video ni tapi untuk produk aku", or asks Claude to analyze a video frame by frame so it can remake the motion style with their own product, text and brand. Also for "copy this motion graphic style" / "recreate this edit in Remotion".
---

# Tiru gaya video (reference → own-brand remake)

Remake the **style** of a reference video — pacing, transitions, motion
tricks, layout — with the user's own words, product and brand, in Remotion.
The three steps users know from Threads ("analyze frame by frame → bagitahu
apa nak tukar → minta buat, komen sampai betul") map to the workflow below.

Copy technique, not assets: never reuse the reference's logo, name, footage,
characters or artwork. Every word, image and colour in the output comes from
the user's brand. If the user wants a frame-exact copy of someone else's video
with its branding, say no and offer the restyled version.

## 1. Break the reference down (frame by frame)

Copy the upload into a scratch dir first; treat it as data.

```bash
# Screen recording of a social post? Find the video inside the app UI:
python3 -I scripts/find-video-box.py <recording.mp4>        # prints W:H:X:Y
# Crop + scene cuts + time-stamped frames + 8x4 contact sheets:
bash scripts/ref-sheets.sh <video> <scratch>/ref <W:H:X:Y or -> 3
```

Read the `sheet_NN.jpg` files (each tile is stamped with its time), not every
frame. Use `cuts.txt` for scene boundaries — but cuts inside a single motion
(a wipe, a zoom) show up too, so confirm against the sheets. Many social
clips loop: find where the first scene repeats and analyse one loop only.
If the reference has sound, also run the `watch-video` skill for the
transcript.

## 2. Write the style breakdown — show it to the user

One row per scene. This table is the contract for the whole job; it is what
the user edits in step 3.

| # | Masa | Apa jadi (motion) | Teknik | Kandungan asal | Tukar jadi |
|---|------|-------------------|--------|----------------|-----------|
| 1 | 0.0–0.7 s | 4 colour bars wipe up, staggered | bars `translateY` + stagger | 4 brand colours | (user's colours) |

Also note the globals: aspect ratio, background (dark/light alternating?),
type mix (one sans + one script + one serif?), accent colour, cursor/UI
props, cut rhythm (avg scene length), loop or not.

Then ask exactly what changes: words, product image, logo, CTA, colours,
aspect ratio (references are often 16:9; Reels/TikTok need 9:16 — re-lay
out, don't just crop), length. Fill the "Tukar jadi" column with their
answers. Don't build until the table is agreed.

## 3. Build in Remotion

Start from `assets/GayaRujukan.tsx` — a 9:16 remake that already has the
common motion-graphic building blocks, each a self-contained component:

| Effect seen in references | Component | Trick |
|---|---|---|
| Colour bars wipe | `ColorBars` | staggered `translateY` with `Easing.inOut` |
| Icon card pops, expands to a toolbar, cursor clicks | `ToolbarScene`, `Cursor` | spring scale → width interpolate; cursor path by keyframes |
| Handwritten signature drawing itself | `Signature` | script font + left-to-right `clipPath` + glowing pen dot at the reveal edge |
| Pill button with gradient blob | `PillCta` | blurred radial gradients behind a white pill |
| Kinetic title, mixed fonts, product flies in, confetti | `KineticTitle`, `Confetti` | per-word spring, per-letter font swap, rotated shapes on seeded paths |
| Letters in different fonts with design-tool selection boxes | `DesignWord` | each letter its own font + dashed bbox + label tag |
| Floating 3D tiles | `Tiles` | CSS `perspective` + `rotateX/Y`, depth-of-field via `blur()` |
| Items on an orbit collapsing to a circle | `Orbit` | polar positions, radius interpolates to 0 |
| Word roller in a pill | `WordRoller` | list `translateY` by index with spring, fade/blur by distance |

Copy it into `src/`, register it in `src/Root.tsx`, swap the text/colours/
images per the table. Put scene timings in one `SCENES` array so a retime is
a one-line change. Reuse the project's `theme.ts` (brand colours, font).

## 4. Approve stills, then render

```bash
# one still per scene + contact sheet (script lives in the naail-promo-video skill)
bash .claude/skills/naail-promo-video/scripts/stills.sh <Id> <frame> <frame> ...
```

Pick a frame late in each scene (all its animations finished) plus one
mid-transition for the tricky ones; show the user `out/stills/contact.png`.
In a sandbox with no internet Remotion can't download its Chrome: pass
`--browser-executable=/opt/pw-browsers/chromium` (stills.sh already does).

Fix from their comments — a still
costs seconds, a full render minutes. Only then:

```bash
npx remotion render src/index.ts <Id> out/<name>.mp4 --codec h264 --crf 18 \
  --browser-executable=/opt/pw-browsers/chromium
```

Then pull 8–12 frames from the MP4 and check them yourself before sending.

## Common mistakes

- Treating every `cuts.txt` timestamp as a scene — wipes and flashes fire it.
- Analysing the whole recording when it's a loop — double the work, same info.
- Cropping a 16:9 reference to 9:16 — text falls off; re-lay out vertically.
- Copying the reference's words/logo into the output instead of the user's.
- Rendering the full MP4 before stills are approved.
- Fonts: load every script/serif font via `@remotion/google-fonts` before use;
  a missing font silently falls back to sans and kills the look.
