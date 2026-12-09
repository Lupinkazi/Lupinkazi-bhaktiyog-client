# Cloudflare KV and R2 Setup for Admin Dashboard

The admin dashboard now uses Cloudflare KV (for content data) and R2 (for images) instead of filesystem operations. Follow these steps to set up the required resources.

## 1. Create KV Namespace

```bash
# Create production KV namespace
wrangler kv namespace create "ADMIN_CONTENT"

# Create preview KV namespace for development
wrangler kv namespace create "ADMIN_CONTENT" --preview
```

This will output something like:
```
{ binding = "ADMIN_CONTENT", id = "abc123def456..." }
{ binding = "ADMIN_CONTENT", preview_id = "xyz789uvw012..." }
```

## 2. Create R2 Bucket

```bash
# Create R2 bucket for production
wrangler r2 bucket create bhaktiyog-admin-images

# Create R2 bucket for preview/development
wrangler r2 bucket create bhaktiyog-admin-images-preview
```

## 3. Update wrangler.toml

Replace the placeholder IDs in `wrangler.toml`:

```toml
[[kv_namespaces]]
binding = "ADMIN_CONTENT"
id = "YOUR_PRODUCTION_KV_ID_HERE"  # Replace with the actual ID from step 1
preview_id = "YOUR_PREVIEW_KV_ID_HERE"  # Replace with the actual preview_id from step 1

[[r2_buckets]]
binding = "ADMIN_IMAGES"
bucket_name = "bhaktiyog-admin-images"
preview_bucket_name = "bhaktiyog-admin-images-preview"
```

## 4. Deploy

After updating the IDs:

```bash
npm run deploy:cloudflare
```

Or if using GitHub Actions, just push to main:

```bash
git push origin main
```

## 5. Verify

1. Go to your admin dashboard: `https://your-domain.workers.dev/admin`
2. Try adding a new ज्योतिष परामर्श entry
3. Try uploading images in gallery, publications, or programs sections

## Troubleshooting

### "KV namespace not found" error
- Make sure you've created the KV namespace with the exact binding name `ADMIN_CONTENT`
- Verify the IDs in `wrangler.toml` match the ones from `wrangler kv namespace create`

### "R2 bucket not found" error
- Make sure you've created both R2 buckets: `bhaktiyog-admin-images` and `bhaktiyog-admin-images-preview`
- Verify the bucket names in `wrangler.toml` are correct

### Images not loading
- Check the R2 bucket contains the images at the correct paths: `covers/`, `gallery/`, `thumbnails/`
- Verify the API routes are working: `/api/admin/covers/[name]`, etc.

## Development

For local development, the app will fall back to in-memory storage for content and local filesystem for images. No KV or R2 is required for `npm run dev`.
