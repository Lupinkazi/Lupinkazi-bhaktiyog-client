#!/bin/bash
# Cloudflare build diagnostic script
echo "================================================"
echo "🔍 Cloudflare Build Diagnostics"
echo "================================================"
echo "Branch: ${CF_PAGES_BRANCH:-$WORKERS_CI_BRANCH}"
echo "Commit: ${CF_PAGES_COMMIT_SHA:-$WORKERS_CI_COMMIT_SHA}"
echo "Working Directory: $(pwd)"
echo "================================================"
echo "📦 Available npm scripts:"
npm pkg get scripts
echo "================================================"
echo "✅ Starting build..."
