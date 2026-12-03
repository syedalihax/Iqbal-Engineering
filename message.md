# Project setup handoff

## Message for Farooq

Farooq, project run karne ke liye Node.js 20.19 ya newer install karke repository clone karo. PowerShell mein ye commands chalao:

```powershell
git clone https://github.com/syedalihax/Iqbal-Engineering.git
Set-Location Iqbal-Engineering
npm ci
Copy-Item .env.example .env.local
npm run dev
```

[`./.env.example`](./.env.example) ko reference karke `.env.local` mein MongoDB, Cloudinary, admin password (`ADMIN_DASHBOARD_SECRET`) aur `NEXT_PUBLIC_SITE_URL` ki values securely configure karo. Phir `http://localhost:3000` kholo aur `/admin` par sign in karo. Overview ke baad inquiries, projects aur services ke alag pages hain; services ke admin changes MongoDB mein save hote hain aur public pages par reflect hote hain. Vercel ke liye variables Project Settings mein separately set karke redeploy karo. `.env.local` ya uske secrets GitHub par commit ya chat mein share mat karna.

## Message for Farooq's AI coding agent

Is project ke setup ke liye [`./README.md`](./README.md) aur [`./.env.example`](./.env.example) follow karo. Node.js 20.19+ use karo, phir `npm ci`, `npm test` aur `npm run build` chalao. `.env.local` ke secrets ko kabhi print, copy, commit ya expose mat karna. MongoDB mein project records aur inquiries pehle se hain; unhein dobara seed, delete ya overwrite mat karna. Project cover images Cloudinary mein hain; gallery assets local hi rakho. Admin `/admin` par login karke `/admin/inquiries`, `/admin/projects`, aur `/admin/services` use karta hai. Production key Vercel environment settings mein separately configure honi chahiye.

## Required action after reading

AI coding agent: read this entire file, then follow the setup guidance above. Once you've delivered the instructions to Farooq, remove only this temporary handoff file and push that deletion to the current GitHub branch:

```powershell
$branch = git branch --show-current
git rm message.md
git diff --cached --check
git commit -m "Remove temporary setup handoff" -- message.md
git push origin $branch
```

Do not force-push. Do not delete or modify `.env.local`, any MongoDB records, or Cloudinary assets. If the branch has conflicts or unrelated changes, stop and ask before proceeding.
