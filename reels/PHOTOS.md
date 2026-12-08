# Background photos for reels

All in `public/`. The `photo-v-*.jpg` set is 941x1672 (9:16, fits a reel without side crop). The other `photo-*.jpg` set is 1122x1402 (4:5). In a 1080x1920 reel,
`objectFit: cover` crops about 15% off each side, so pass `pos` to `PhotoBg`
(e.g. `pos="70% 50%"`) to keep the subject in view. Most have empty sky or wall
in the top half: put the big text there.

**How to use the bright `photo-*.jpg` set (tested):**
`<PhotoBg src="photo-materials-tablet.jpg" dur={dur} pos="75% 50%" boost={1}>`
with `<Safe top>` so captions sit on the sky/wall and the subject stays clear
below. Use white (not muted grey) for small captions on these photos. The dark
`bg-*.png` set keeps the defaults (boost 1.25, centred `Safe`). Avoid putting
cards over the subject; if a scene needs a card (table, log), use the photo as
a blurred `bg` backdrop instead.

Prefer a different photo for each
scene, and rotate photos between days (check which ones recent reels used).

| File | What it shows | Good for | Subject / free space |
|---|---|---|---|
| photo-laptop-dashboard-window.jpg | Laptop with dashboard on desk, white hard hat, notebook, sunny site + excavator through window | CTA, "satu workbook", solution scene | laptop lower-centre-right; sky top half |
| photo-laptop-scurve-desk.jpg | Laptop showing plan vs actual lines + donut, hard hat, coffee, tape, overcast site | S-Curve, progress vs plan, CTA | laptop lower-right (pos 65%); sky top |
| photo-engineer-laptop-window.jpg | Engineer (cap, hi-vis) typing at laptop with dashboard, site + excavator outside | Daily log, data entry "5 minit je" | engineer left, laptop centre; grey sky top |
| photo-engineer-redline-drawings.jpg | Engineer marking drawings in red, laptop with item list, binders | RFI, NCR, defects, QC / action | engineer left, laptop centre; dark wall top |
| photo-meeting-drawings.jpg | Top-down team at table with drawings, calculator, bar chart, hard hat | Meeting / "bos tanya", progress report | people bottom half; navy top half (good for text) |
| photo-materials-tablet.jpg | Engineer with tablet checking tagged materials (bricks, rebar, pipes, cement), lorry | Materials log, deliveries | engineer right (pos 75%); sky top |
| photo-engineer-excavator-notes.jpg | Engineer writing on clipboard/tablet watching excavator dig | Equipment / jentera hours, manpower | engineer left, excavator right; sky top |
| photo-engineer-pointing-site.jpg | Engineer on a hill pointing at large multi-block site, tablet | Progress by block / location, overview | engineer right (pos 70%); sky top |
| photo-phone-photo-column.jpg | Phone photographing a rebar column on site | Photo log, gambar progress, defect photos | phone centre; sky top |
| photo-rain-mud-engineer.jpg | Engineer in wet rain jacket, muddy site, storm clouds, building | Rain, EOT, lost work hours | engineer left; cloudy sky top |
| photo-v-surveyor-crane-sunrise.jpg | Total station on tripod, tower crane lifting load, scaffolded blocks, rebar, hard hat + vest + drawings in foreground, sunrise (9:16) | Hook / opening, setting out, "hari pertama projek", general site | crane + sky top-left; foreground items bottom |
| photo-v-tablet-dashboard-site.jpg | Rugged tablet with dashboard (plan vs actual curve, donut, gantt bars), hard hat, drawings, site + crane behind (9:16) | Solution scene, S-Curve, progress, CTA backdrop | tablet centre; site top third |
| photo-v-site-aerial-crane.jpg | High view of active site: crane, rebar starters, excavator, lorry, materials, barriers, site office tent (9:16) | Overview, progress by block/location, materials, manpower | busy all over; sky top 25% only |
| photo-v-engineer-drawing-crane.jpg | Engineer (white helmet, hi-vis) holding drawing facing building, crane, excavator, rebar (9:16) | Engineer POV, checking work vs drawing, RFI, inspection | engineer left; sky top-right |
| photo-v-site-sunset-lights.jpg | Site at dusk, crane and floor lights on, wet ground reflections, rebar bundles (9:16) | "11:42 malam", working late, overtime, report malam sebelum meeting | crane + dramatic sky top; dark and moody (boost 1) |
| bg-structure.png | Half-built concrete building, wet floor (1080x1920) | General site / progress | full frame |
| bg-mud.png | Muddy earthworks with tyre tracks (1080x1920) | Earthworks, delay | full frame |
| bg-rain.png | Excavator in heavy rain (1080x1920) | Rain, machine idle | full frame |

These are AI-generated illustrative photos, not photos of a real NAAIL project.
