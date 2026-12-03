# Wajid Iqbal & Engineering

The Next.js website is configured at the repository root. Site images are organized under `public/images/` by brand, people, project, service, and section.

## Local development

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` in `.env.local` to the canonical production URL before building.

## MongoDB, Cloudinary, and admin project editing

The public contact form saves inquiries to MongoDB and shows an on-page confirmation. New and changed project records are stored in MongoDB, while project images are uploaded directly to a Cloudinary folder. Existing Markdown projects remain the initial public portfolio and can be overridden or removed from the dashboard.

1. Create a MongoDB database and a Cloudinary account.
2. Copy the database URI, database name, Cloudinary cloud name, API key, and API secret into `.env.local` using `.env.example` as a reference.
3. Generate a private secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` and set it as `ADMIN_DASHBOARD_SECRET` in `.env.local` (at least 24 characters). Restart the development server after changing environment variables. Keep all values except `NEXT_PUBLIC_SITE_URL` server-side; never add a `NEXT_PUBLIC_` prefix to credentials.
4. Open `/admin` and sign in with `ADMIN_DASHBOARD_SECRET`. The overview links to separate `/admin/inquiries`, `/admin/projects`, and `/admin/services` pages. Inquiries support New, In progress, and Resolved statuses; projects and services can be added, edited, and removed. An HTTP-only session protects admin actions for up to 12 hours.

Add these environment variables to the Vercel project settings for production. Contact inquiry submission returns an error if MongoDB is unavailable. The project list continues to use its Markdown content when `MONGODB_URI` is not configured.
Services continue to use their Markdown content as a fallback; admin changes are stored as MongoDB overrides and appear on the public home and services pages.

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
- Use Node.js 20.19 or newer

The contact form saves inquiries to MongoDB and confirms submission on the page. If the database is unavailable, the form reports that the inquiry could not be saved.
