# Wajid Iqbal & Engineering

The Next.js website is in `builty/`. Site images are organized under `builty/public/images/` by brand, people, project, service, and section.

## Local development

```powershell
cd builty
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` in `.env.local` to the canonical production URL before building.

## Production build

```powershell
cd builty
npm run lint
npm run build
npm start
```

The build generates `robots.txt` and `sitemap.xml`. Preview deployments disallow crawling; production deployments allow public pages.

## Vercel project settings

- Root Directory: `builty`
- Framework Preset: Next.js
- Install Command: `npm ci`
- Build Command: `npm run build`
- Environment Variable: `NEXT_PUBLIC_SITE_URL` set to the final production domain
- Use Node.js 20 or newer

The contact form opens a prefilled WhatsApp message until a Formspree endpoint is configured in `builty/src/data/app.json`.
