# Mehwar website: V1 Classic and V2 Soft

A static website for Mehwar (SKYLINK GROUP), a digital media agency in Karachi. It holds two complete designs of the same 13 pages so they can be compared before one is chosen.

- `index.html`: review hub with links to both versions
- `compare.html`: both versions side by side, pages kept in sync
- `v1/`: V1 Classic design
- `v2/`: V2 Soft design
- `libs/`: GSAP 3.15.1 and ScrollTrigger (GSAP standard licence), Lenis 1.3 (MIT), morphdom 2.7.8 (MIT), and `dc-lite.js`, a small runtime that renders the pages

Every page has a bar at the bottom left to switch between V1 and V2 on the same page.

## Run it
No build step. Open it through any static web server, for example `python3 -m http.server`, then visit http://localhost:8000. On GitHub, turn on Pages (Settings › Pages › Deploy from branch › main / root).

## Before launch
Replace the placeholders in square brackets (address, email, phone, prices, team names, languages). The contact form, chat assistant and price estimator are prototypes and send nothing; a developer must connect them to a real email, WhatsApp or CRM service. The legal pages are drafts for a lawyer to review.
