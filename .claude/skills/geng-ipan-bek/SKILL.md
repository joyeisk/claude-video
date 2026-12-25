---
name: geng-ipan-bek
description: Edit TikTok LIVE recordings of Ipan Bek (split screen, Ipan on the left and his opponent on the right) into a ready-to-post 9:16 TikTok in the approved Itik Replay (formerly Geng Ipan Bek) style, with song-gift alerts, big lyric captions, punch-ins on both people's reactions, a centre watermark, a cover image and Malay captions. Use this whenever the user uploads a LIVE or PK clip and asks to edit it, or mentions Ipan, Itik Replay, Geng Ipan Bek, gift lagu, opponent, video reaksi, FYP or "edit macam hari tu" / "macam video Ipan", even if they only say "edit video ni" about this kind of footage.
---

# Itik Replay: TikTok LIVE reaction edit (Ipan Bek)

The account is **ITIK REPLAY 🦆** (@itikreplay; it used to be Geng Ipan Bek, a name the user dropped, so never put it on anything). Its videos show
**Ipan's reaction when a viewer sends him a song gift** during LIVE, and the opponent's reaction to it.
The user approved one edit after several corrections; `assets/template/` is that edit. Reuse its look and
only change the per-video data in `src/edit.json`.

The user writes casual Malay with short forms ("bg" = bagi/give, "gmbr" = gambar, "acc" = account).
Reply the same way: short, casual, "aku/kau". They want the finished thing, so decide yourself and deliver
video + cover + captions in one go rather than asking for approval at each step.

## What they corrected, so don't repeat it

- **It is a reaction video, not a game.** No "jangan gelak" challenge, laugh meter, levels or scores.
- **Keep the opponent.** Their reaction matters as much as Ipan's. Alternate Ipan, opponent and split shots.
- **Keep every song in the source**, including religious ones such as "Allahu Allah". Raise a concern in the
  message if there is one, but drop a song only when they ask.
- **Watermark "Itik Replay 🦆"** in the middle of the frame, see-through, for the whole video.
- **Not too fast; let each song play out.** A 38 s cut with 5 s per song was rejected: "laju sgt", the song was
  cut just as it got good, and the raw clip felt better. Each song runs from the talk before the gift until
  the source itself moves on. Length follows from that (six songs came to about 51 s); never trim a song to hit a length.
- **Always include the cover image and captions**, without being asked.

If the clip is not a song-gift moment, keep the look but change the hook, title, alert and outro text to say
what actually happens in it. A wrong premise was the costliest mistake last time, so when the footage does not
make the premise clear, ask that one question before editing.

## Workflow

`SK` is this skill's folder. Work in scratch or a git-ignored folder: the footage shows real people's faces,
so never commit it.

1. **Inspect.** `$SK/scripts/inspect.sh <video> <dir>` prints the picture strip and silent stretches and writes
   contact sheets. Read every sheet. Note for each song: when the gift's coloured lyric card appears by Ipan's
   cap (that is the `gift` time), the words on the card, and each strong reaction from either person.
2. **Set up.** `$SK/scripts/setup.sh <project-dir>`, a new folder for each video.
3. **Write `src/edit.json`** (next section).
4. **Prepare media.** `<project-dir>/build/venv/bin/python -I $SK/scripts/prep.py <video> <project-dir>`.
   Re-run it after any change to clips, gift times or cover; the slow part is skipped. Use `--force` if `band` changed.
5. **Draft.** `$SK/scripts/render.sh <project-dir> draft`, then Read `build/check_*.jpg` and fix what the checklist finds.
6. **Final.** `render.sh <project-dir> final` and `render.sh <project-dir> cover`. A 35 to 50 s video takes about
   3 to 5 minutes, so run the final in the background. Read the new check sheets and the cover before sending.
7. **Send** `out/video.mp4` and `out/cover.png` with SendUserFile, captions in the message.

## edit.json

The shipped file is the approved video, a worked example. All times are **seconds in the source video**, and
`clip` is a zero-based index into `clips`.

| Key | Meaning |
|---|---|
| `band` | Picture strip inside the black bars, plus `leftEnd` / `rightStart`: the divider, in pixels from the strip's left edge |
| `clips` | Pieces to keep, in order. The first is the hook, the last is the outro; those between carry `song` (1, 2, 3...). `mute` silences a clip. `tail` lets its sound run on, fading, under the next clip. `guests: true` blurs the LIVE guest tiles at the bottom in zoomed shots |
| `clips[].shots` | `[end, mode, zoomFrom?, zoomTo?, [focusX, focusY]?]`. Mode `L` = Ipan full screen, `R` = opponent, `S` = split. The last `end` must equal the clip's end. Use a focus point (in 3x panel pixels) with zoom 1.5 or more when a face sits low or off-centre |
| `songs` | `title` for the now-playing bar, and `clip` + `gift` for when the card lands |
| `lyrics` | Lines from the lyric card, with a start time per word. `high: true` moves the line to the top in full-screen shots, for a face low in the frame |
| `notes` | Small reaction labels. `high: true` puts the label at the top, for `L` shots |
| `cover` | Frame time, position and zoom for each half, and the text |

How the approved cut is built:

- **Hook, about 1.7 s:** a split shot of the funniest moment where both are reacting, with the title.
- **Each song, the whole stretch the source has of it:** Ipan just before the gift, then **split when the gift lands** (the alert uses the
  title area, which only a split shot has), then Ipan, opponent, split, ending on the best reaction. Shots last about 1.5 to 4 s.
- **Cut** silent stretches and the source's own transitions (cube, zoom-out, black frames).
- **Outro, about 2.5 s:** a split shot asking which song to gift next.
- **Song endings:** set the clip's `tail` (seconds, usually 0.25 to 0.5, up to the middle of the source's transition)
  so the song fades under the next clip instead of stopping dead.
- **Last song:** start the outro clip exactly where the last song's clip ends, not muted, so the music carries on under the outro.

## Check before sending

- No text over anyone's eyes or mouth. Reactions are the whole point of the video.
- Nothing cut off at the edges, and no two labels on screen in the same spot, especially just after the gift alert.
- Nothing important below y = 1550 or at the far right, where TikTok's own buttons sit.
- Labels stay friendly to Ipan and the opponent; no jokes about looks. Over religious lyrics keep labels neutral,
  and don't put that text beside a laughing face taken from another clip, on the cover included.
- The labels must match what the person is visibly doing at that moment.
- Frame count matches, loudness is near -14 LUFS, no black frames.

## Message to send with it

Casual Malay: one line on what the video is, two caption choices ending in a question that invites comments, about
five hashtags starting `#itikreplay #ipanbek`, and how to set the cover (Edit cover → Upload). Then only the
caveats that apply: you can't hear audio, so lyric timing is estimated and worth one listen; and the opponent's
permission if their face is shown large. Don't promise FYP.
