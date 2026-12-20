# Karaoke Mobile Video Player — Full Code (Vercel)

Static site. No build step, no backend, no dependencies.
Videos are auto-detected at runtime from GitHub:
https://github.com/Smile-Wifi/karaoke-auto

## Structure
```
index.html        player page
css/style.css     all styles
js/config.js      <-- edit repo URL / logo URL / title here
js/app.js         GitHub auto-detect, playlist, controls, swipe
public/logo.svg   fallback logo asset
vercel.json       Vercel config (clean URLs, cache headers)
package.json      dev / deploy scripts
```

## Features
- Hamburger menu: searchable playlist, settings (repo URL, logo URL, title)
- Logo URL (empty = repo owner GitHub avatar), saved in localStorage
- Auto-detect mp4/webm/mov/m4v, recurses subfolders, refresh button rescans
- Tap video = play/pause with audio, swipe up/down = next/prev
- Seek, time, shuffle, repeat, mute, fullscreen, autoplay next

## Deploy to Vercel
Option A — GitHub import:
1. Push this folder to a GitHub repo
2. vercel.com > Add New > Project > Import that repo
3. Framework Preset: Other | Build Command: (empty) | Output Directory: (empty)
4. Deploy

Option B — CLI (PowerShell):
```powershell
cd karaoke-player-vercel-full
npm i -g vercel
vercel --prod
```

## Add songs
Push .mp4 files to Smile-Wifi/karaoke-auto (root or subfolders), then tap refresh in the app. No redeploy needed.
