# angoti.ir

Interactive 3D portfolio: React, three.js, Vite. Static, no backend.

    npm install
    npm run dev      # local preview
    npm run build    # output in dist/

- All text lives in `src/content.ts`.
- `public/wallpaper.webp`, `public/avatar.webp` and `public/resume.pdf` are the desktop picture, profile picture and downloadable resume.
- The contact form opens the visitor's mail app. To send messages directly, set `formEndpoint` in `src/content.ts` (for example a Formspree URL).
- Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`). In the repository, set Settings → Pages → Source to "GitHub Actions" and the custom domain to `angoti.ir`.
