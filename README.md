# angoti.ir

Interactive 3D portfolio: React, three.js, Vite. Static, no backend.

    npm install
    npm run dev      # local preview
    npm run build    # output in dist/

- All text lives in `src/content.ts`.
- `public/wallpaper.webp`, `public/avatar.webp` and `public/resume.pdf` are the desktop picture, profile picture and downloadable resume.
- `public/favicon.ico`, `public/icon-192.png` and `public/apple-touch-icon.png` are the browser tab and home screen icons, cropped from the profile picture.
- The contact form sends messages through Formspree (`formEndpoint` in `src/content.ts`). Leave it empty to open the visitor's mail app instead.
- The desktop's apps: `Finder.tsx`, `Safari.tsx`, `Terminal.tsx`, and `Apps.tsx` (VS Code, Claude, Telegram, Spotify, Postman). Finder and the terminal share the read-only folder in `fs.ts`, generated from `content.ts`. Safari's favorites are `bookmarks` in `content.ts`; the Spotify songs are in `music.ts`.
- Right-click menus: `Menu.tsx` draws them; `Desktop.tsx` decides what a click on a window, link, picture, Dock icon or the desktop offers.
- Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`). In the repository, set Settings → Pages → Source to "GitHub Actions" and the custom domain to `angoti.ir`.

On screens up to 820 px wide the desktop becomes an iPhone: `src/Phone.tsx` and `src/phone.css` hold the Home Screen, full-screen apps, Dynamic Island and Control Center. The apps themselves are the same components. The 3D MacBook becomes an iPhone 15 Pro Max there; `site.iphone` in `src/content.ts` sets its titanium colour.

The fonts (Inter and Space Grotesk, SIL Open Font License) are in `src/fonts`, so the site needs nothing from Google.
