# Minecraft Achievement Image Generator

**English** | [简体中文](readme/README_ZH_HANS.md) | [梗体中文](readme/README_ZH_MEME.md) | [繁體中文](readme/README_ZH_HANT.md) | [粵語](readme/README_YUE.md) | [日本語](readme/README_JA.md) | [한국어](readme/README_KO.md) | [Русский](readme/README_RU.md) | [Bahasa Indonesia](readme/README_ID.md) | [Deutsch](readme/README_DE.md)

**Online demo**: <https://www.mcneko.com/tools/achievement/>

A pure frontend Minecraft achievement image generator: search items and mobs in your browser, build the achievement pop-up, adjust colors and fonts, and export a transparent achievement image ready to overlay on game screenshots — no installation required, and nothing is uploaded to a server.

## Features

- **1,685 items and 82 mobs** — Search built-in item and mob icons by ID, English name, or Chinese name; item and mob images are served from jsDelivr (`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`), with the local copies in `static/images/` as fallback.
- **Vanilla advancement presets** — 127 vanilla advancements grouped into Story, Nether, The End, Adventure, and Husbandry; one click fills in the icon, title, and description, and challenge advancements get a light purple title (`#ff55ff`).
- **Custom icon** — Upload your own image; it keeps its original resolution without re-encoding and scales proportionally inside the icon slot.
- **Text editing** — Achievement title (up to 40 characters) and body (up to 120 characters) with custom colors; the body wraps automatically and the canvas height grows with the line count.
- **Rich fonts** — 13 built-in fonts, plus custom font URLs and local font files; bold can be toggled.
- **Export** — Transparent PNG at 1x (320 px wide), 2x (640 px wide), 3x (960 px wide), 4x (1280 px wide), 5x (1600 px wide), or 6x (1920 px wide), with the height adapting to the number of body lines.
- **12 UI languages** — Simplified Chinese, Chinese (meme), Traditional Chinese, Cantonese, Literary Chinese, Japanese, Korean, English, Russian, Bahasa Indonesia, German, etc., with `?lang=` URL support and automatic browser-language detection.
- **AI-friendly** — Bundled AI skill documents and the `window.mcAchievement` automation API render achievement images in one call.

## Usage

1. Open the page in a browser (https or localhost is recommended).
2. Search for an item or mob, or upload a custom icon.
3. Optionally pick a vanilla advancement preset to fill in its icon, title, and description.
4. Edit the title and body, choose colors and a font, and toggle bold if needed.
5. Choose the export size (1x to 6x) and export the achievement image.

## Local Development

```powershell
node server.js              # Starts https://localhost:58585 and http://localhost:58584 (HTTP redirects to HTTPS by hostname)
node --check server.js      # Syntax check
node server.js --self-test  # Runs the built-in offline self-test
```

Local HTTPS uses the mkcert certificates `D:\mkcert\localhost.pem` and `D:\mkcert\localhost-key.pem`; if they are missing, the server falls back to HTTP only. Other scripts:

```powershell
node scripts/download-textures.js   # Re-fetch item list, CDN map, item PNGs and mob faces
node scripts/check-seo.js           # Static SEO self-check
node scripts/generate-skill-docs.js # Regenerate the AI skill documents
```

## Tech Stack

- [MDUI 2](https://www.mdui.org/) — Material Design 3 UI components
- Canvas 2D rendering pipeline — pure frontend, all rendering happens in the browser
- Native HTML + CSS + JavaScript, no build step and no runtime dependencies; `server.js` only uses the Node.js standard library
- Item data in `static/data/` and textures in `static/images/`; item and mob images load from jsDelivr (`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`), with local files as fallback

## Links

- Repository: <https://github.com/MCNeko-Forum/mc-achievement-generator>
