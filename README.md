# Bhakti Yog Foundation Nepal

Modern website for Bhakti Yog Foundation Nepal, built with Next.js 16 and deployed on Cloudflare Pages.

## 🚀 Quick Start

Use Node.js 24 and install dependencies with `npm ci`. Start the local site with `npm run dev`.

```bash
# Install dependencies
npm ci

# Run development server
npm run dev

# Build for production
npm run build

# Start production server locally
npm start
```

## 📦 Deployment

### Cloudflare Pages (Recommended)

This site is configured for Cloudflare Pages with Node.js runtime for secure server-side admin authentication.

**See [CLOUDFLARE_DEPLOYMENT.md](./CLOUDFLARE_DEPLOYMENT.md) for complete deployment instructions.**

Quick summary:
1. Push code to GitHub
2. Connect repository to Cloudflare Pages
3. Set environment variables as encrypted secrets
4. Deploy automatically on every push to `main`

### Traditional Next.js Hosting

For other hosting platforms (Vercel, Netlify, etc.):
```bash
npm run build
npm start
```

## Environment Setup

The admin authentication system requires environment variables. Copy `.env.example` to `.env.local` and configure:

```bash
cp .env.example .env.local
```

Then set your admin credentials:

1. **ADMIN_EMAIL**: Your admin email address
2. **ADMIN_SALT**: Generate with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
   ```
3. **ADMIN_HASH**: Generate with your salt and desired password:
   ```bash
   node -e "const crypto = require('crypto'); const salt = 'YOUR_SALT'; const password = 'YOUR_PASSWORD'; console.log(crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex'));"
   ```
4. **ADMIN_SESSION_KEY**: Generate with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

⚠️ **Never commit `.env.local`** - it's already in `.gitignore`.

## GitHub Pages

Select **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The [Pages workflow](.github/workflows/pages.yml) builds and deploys on pushes
to `main`, or can be run manually. It uses the Pages URL to set the repository
base path. No generated output needs to be committed.

The public foundation pages are static. Login requires a separately hosted
HTTPS API: set the repository Actions variable `NEXT_PUBLIC_API_URL` to the
public API URL before building, and configure that backend to allow credentialed
requests from the Pages origin. Pages does not host the backend.

To reproduce the Pages export locally (PowerShell):

```powershell
$env:GITHUB_PAGES = "true"
$env:NEXT_PUBLIC_BASE_PATH = "/project_bhaktiyog_client"
npm run build
```

The generated site is in `out/`. Serve it **under the configured base path** to
test it, or build with an empty base path for a domain-root static preview.
