# Wajid Iqbal & Engineering

The Next.js website is configured at the repository root. Site images are organized under `public/images/` by brand, people, project, service, and section.

## Local development

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` in `.env.local` to the canonical production URL before building.

## Production build

```powershell
npm run lint
npm run build
npm start
```

The build generates `robots.txt` and `sitemap.xml`. Preview deployments disallow crawling; production deployments allow public pages.

## Vercel project settings

- Root Directory: `.` (repository root)
- Framework Preset: Next.js
- Install Command: `npm ci`
- Build Command: `npm run build`
- Environment Variable: `NEXT_PUBLIC_SITE_URL` set to the final production domain
- Use Node.js 20 or newer

The contact form opens a prefilled WhatsApp message until a Formspree endpoint is configured in `src/data/app.json`.
