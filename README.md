# Vishwajeet Singh Jhala · Portfolio

A single-page portfolio for an embedded software engineer, designed around hardware: a QFP chip the portrait
breaks out of, a logic-analyser strip decoding a live UART stream, a DIP-24 pinout of skills, a changelog-style
work history, oscilloscope screens for each project, and a serial console that answers AT commands.

Plain HTML, CSS and JavaScript. No framework, no build step, no third-party requests (fonts are self-hosted).
Drop the folder on any static host and it works.

## Run locally

```bash
cd ~/vishwajeet-portfolio
python3 -m http.server 8080
```

Open <http://localhost:8080>. Stop with `Ctrl + C`.
Use the server rather than double-clicking `index.html`: browsers block fonts and the clipboard on `file://` pages.

## Before you deploy

1. **Set the domain.** Social previews need absolute URLs. Replace the placeholder everywhere:

   ```bash
   # macOS (on Linux use `sed -i` without '')
   grep -rl "https://your-domain.com" . | xargs sed -i '' 's#https://your-domain.com#https://YOUR-REAL-DOMAIN#g'
   ```

2. **Check the facts that were inferred, not copied, from the résumé:**
   - Location shows **Hyderabad** (the Qualcomm office) and "from Udaipur, open to relocate". The résumé lists Udaipur.
   - Years of experience are **calculated from October 2021**, so the site says 5+ while the résumé PDF still says 3+.
   - The PDF header still reads "Embedded Software Developer–E1"; the site uses the current title.
3. **Privacy.** The phone number is deliberately *not* on the web page, but it is inside the downloadable PDF
   (`assets/docs/Vishwajeet-Singh-Jhala-Resume.pdf`). Swap in a PDF without it if it shouldn't be public.

## Deploy: pick one

| Host | How |
| --- | --- |
| **Netlify** (no Git) | Drag the folder onto <https://app.netlify.com/drop>. `_headers` adds the security headers. |
| **Cloudflare Pages** | Create a project → upload the folder (or connect a repo, no build command). `_headers` applies. |
| **Azure Static Web Apps** | Push to GitHub → Static Web App → Free plan → App location `/`, no API, no output. `staticwebapp.config.json` adds headers and the 404 page. |
| **GitHub Pages** | Push to a repo → Settings → Pages → deploy from `main` / root. For a project repo (`user.github.io/repo/`), change the `/assets/…` paths in `404.html` to `/repo/assets/…`. |
| **Vercel** | `npx vercel --prod` from the folder. |

Then point the custom domain at the host (each one issues free HTTPS).

## Editing

| What | Where |
| --- | --- |
| Text, roles, bullets, projects | `index.html` (each section is commented: `0x01 OVERVIEW` … `0x07 CONTACT`) |
| Email, LinkedIn, résumé path, career start date | constants at the top of `assets/js/main.js` |
| Skill pins (name, description, where used) | `PINS` in `assets/js/main.js` and the matching `<button class="pin">` in `index.html` |
| Hero typing phrases | `phrases` in `assets/js/main.js` |
| Console commands | `COMMANDS` in `assets/js/main.js` |
| Logic-analyser message | `MSG` in `assets/js/main.js` |
| Colours for both themes | tokens at the top of `assets/css/styles.css` (`:root` = dark board, `[data-theme="light"]` = datasheet) |
| Company logos | `assets/img/logos/` (icon marks only, no wordmarks) |
| Résumé | replace `assets/docs/Vishwajeet-Singh-Jhala-Resume.pdf`, keep the name |

**Replacing the photo:** export a transparent cut-out (head to mid-chest, head roughly centred) as
`assets/img/portrait-830.webp` (830×800) and `assets/img/portrait-480.webp`. The current one was cut out with
the BiRefNet-portrait model, edge-cleaned, colour-graded and cropped from the original 868×1160 photo.

## What's inside

```
vishwajeet-portfolio/
├── index.html                 # all content
├── 404.html                   # "HardFault" page
├── assets/
│   ├── css/styles.css
│   ├── js/theme-init.js       # theme before first paint; one-per-session boot screen
│   ├── js/main.js             # all interactions
│   ├── img/                   # portrait cut-outs, logos, favicons, social card
│   ├── fonts/                 # Archivo, JetBrains Mono (self-hosted, SIL OFL)
│   └── docs/                  # résumé PDF
├── site.webmanifest, robots.txt, sitemap.xml
├── staticwebapp.config.json   # Azure Static Web Apps
└── _headers                   # Netlify / Cloudflare Pages
```

## Features

- Boot sequence on first visit per session (skippable with any key, never shown with reduced motion)
- Two designed themes: matte-black PCB (default) and printed datasheet (light); remembered per visitor
- Scroll progress shown as a charging battery in the nav
- Interactive DIP-24 pinout: every pin is a skill, with its name drawn as a real UART 8N1 waveform
- Project screens: CC/CV charge curve with live SOC, NB-IoT state machine, stepper motor drive, CoAP header decoder
- Serial console with AT commands (`AT+HELP`, `ATI`, `AT+SKILLS?`, `AT+EXP?`, `AT+CSQ`, `AT+RESUME`, …)
- Contact form that opens the visitor's email app pre-filled (no backend, nothing stored)
- Animations pause when off-screen; `prefers-reduced-motion` respected throughout
- Accessible: landmarks, skip link, keyboard-operable pins and console, visible focus, screen-reader text for visuals
- Strict Content-Security-Policy, no trackers, no external requests
- SEO: description, Open Graph / Twitter card (1200×630), JSON-LD `Person`, sitemap, manifest

Company marks belong to their owners and are shown only to identify employers. Fonts: Archivo and JetBrains
Mono, SIL Open Font License.
