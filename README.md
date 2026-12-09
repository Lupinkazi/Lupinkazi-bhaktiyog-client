# Bhakti Yog Foundation Nepal

Use Node.js 24 and install dependencies with `npm ci`. Start the local site with
`npm run dev`. For ordinary Next.js hosting use `npm run build` and `npm start`.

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
