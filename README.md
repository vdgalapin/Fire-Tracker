# FIRE Tracker

A personal net-worth and early-retirement (FIRE) tracker: log balances and
monthly contributions per account (401k, Roth IRA, brokerage, crypto, MP2,
investment property, or any custom account), mark which ones are penalty-free
before 59½, set a target retirement location and cost of living, and see a
projected timeline to financial independence.

## Run it locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
```

Output goes to `dist/`, which you can deploy anywhere that serves static
files (Vercel, Netlify, GitHub Pages, etc.).

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial FIRE tracker"
git branch -M main
git remote add origin https://github.com/<your-username>/fire-tracker.git
git push -u origin main
```

## Deploy to GitHub Pages

A workflow at `.github/workflows/deploy.yml` builds and deploys automatically
on every push to `main`. One-time setup after your first push:

1. On GitHub, go to the repo's **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or re-run the workflow from the **Actions** tab). The
   site will publish to `https://<your-username>.github.io/fire-tracker/`.

If you name the repo something other than `fire-tracker`, update the `base`
path in `vite.config.js` to match (`/your-repo-name/`), or the built page
will load with broken asset paths.

## Project structure

```
fire-tracker/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx        # mounts the app
    └── FireTracker.jsx # the tracker itself
```
