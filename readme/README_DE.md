# Minecraft-Erfolgsbild-Generator

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | **Deutsch**

**Online-Demo**: <https://www.mcneko.com/tools/achievement/>

Ein reines Frontend-Tool für Minecraft-Erfolgsbilder: Durchsuche Gegenstände und Kreaturen direkt im Browser, gestalte das Erfolgs-Pop-up, passe Farben und Schriftarten an und exportiere ein Erfolgsbild mit transparentem Hintergrund, das du direkt über Spiel-Screenshots legen kannst – ohne Installation und ohne dass etwas auf einen Server hochgeladen wird.

## Funktionen

- **1.685 Gegenstände und 82 Kreaturen** — Durchsuche integrierte Gegenstands- und Kreaturen-Icons nach ID, englischem oder chinesischem Namen; Item- und Kreatur-Bilder kommen von jsDelivr (`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`), die lokalen Dateien in `static/images/` dienen als Fallback.
- **Vanilla-Erfolgsvorlagen** — 127 Vanilla-Fortschritte, gruppiert in Geschichte, Nether, Das Ende, Abenteuer und Tierhaltung; ein Klick füllt Icon, Titel und Beschreibung aus, und Herausforderungs-Titel werden hellviolett (`#ff55ff`).
- **Eigenes Icon** — Lade dein eigenes Bild hoch; es behält seine Originalauflösung ohne Neukodierung und wird proportional in den Icon-Slot eingepasst.
- **Textbearbeitung** — Erfolgstitel (bis 40 Zeichen) und Text (bis 120 Zeichen) mit anpassbaren Farben; der Text wird automatisch umbrochen und die Canvas-Höhe wächst mit der Zeilenzahl.
- **Viele Schriftarten** — 13 integrierte Schriftarten sowie eigene Schrift-URLs und lokale Schriftdateien; Fettdruck lässt sich umschalten.
- **Export** — Transparentes PNG in 1x (320 px breit), 2x (640 px breit), 3x (960 px breit), 4x (1280 px breit), 5x (1600 px breit) oder 6x (1920 px breit), die Höhe passt sich der Anzahl der Textzeilen an.
- **12 UI-Sprachen** — Vereinfachtes Chinesisch, Meme-Chinesisch, Traditionelles Chinesisch, Kantonesisch, Klassisches Chinesisch, Japanisch, Koreanisch, English, Русский, Bahasa Indonesia, Deutsch usw., mit `?lang=`-Parameter und automatischer Erkennung der Browsersprache.
- **KI-freundlich** — Integrierte KI-Skill-Dokumente und die Automatisierungs-API `window.mcAchievement` rendern ein Erfolgsbild mit einem einzigen Aufruf.

## Verwendung

1. Öffne die Seite in einem Browser (https- oder localhost-Umgebung empfohlen).
2. Suche einen Gegenstand oder eine Kreatur oder lade ein eigenes Icon hoch.
3. Wähle bei Bedarf eine Vanilla-Erfolgsvorlage aus, um Icon, Titel und Beschreibung automatisch auszufüllen.
4. Bearbeite Titel und Text, wähle Farben und eine Schriftart und aktiviere bei Bedarf Fettdruck.
5. Wähle die Exportgröße (1x–6x) und exportiere das Erfolgsbild.

## Lokale Entwicklung

```powershell
node server.js              # Startet https://localhost:58585 und http://localhost:58584 (HTTP leitet anhand des Hostnamens auf HTTPS um)
node --check server.js      # Syntaxprüfung
node server.js --self-test  # Führt den integrierten Offline-Selbsttest aus
```

Für lokales HTTPS werden die mkcert-Zertifikate `D:\mkcert\localhost.pem` und `D:\mkcert\localhost-key.pem` verwendet; fehlen sie, fällt der Server automatisch auf reines HTTP zurück. Weitere Skripte:

```powershell
node scripts/download-textures.js   # Gegenstandsliste, CDN-Zuordnung, Item-PNGs und Kreaturgesichter aktualisieren
node scripts/check-seo.js           # Statischer SEO-Selbsttest
node scripts/generate-skill-docs.js # KI-Skill-Dokumente neu generieren
```

## Technologie-Stack

- [MDUI 2](https://www.mdui.org/) — Material Design 3 UI-Komponenten
- Canvas-2D-Rendering-Pipeline — reines Frontend, das gesamte Rendering läuft im Browser
- Natives HTML + CSS + JavaScript, kein Build-Schritt und keine Laufzeitabhängigkeiten; `server.js` nutzt nur die Node.js-Standardbibliothek
- Gegenstandsdaten in `static/data/`, Texturen in `static/images/`; Item- und Kreatur-Bilder werden von jsDelivr geladen (`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`), lokale Dateien sind der Fallback

## Links

- Repository: <https://github.com/MCNeko-Forum/mc-achievement-generator>
