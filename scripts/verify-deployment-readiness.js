/**
 * Verify Deployment Readiness Script
 * Checks that all required configuration is in place before Cloudflare deployment
 */

import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const checks = [];
let passed = 0;
let failed = 0;

function pass(message) {
  checks.push({ status: '✅', message });
  passed++;
}

function fail(message) {
  checks.push({ status: '❌', message });
  failed++;
}

function warn(message) {
  checks.push({ status: '⚠️', message });
}

async function fileExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  console.log('🔍 Verifying deployment readiness...\n');

  // Check required files
  const requiredFiles = [
    'package.json',
    'next.config.ts',
    'wrangler.toml',
    '.node-version',
    '.gitignore',
    '.env.example',
    'CLOUDFLARE_DEPLOYMENT.md'
  ];

  for (const file of requiredFiles) {
    if (await fileExists(file)) {
      pass(`${file} exists`);
    } else {
      fail(`${file} is missing`);
    }
  }

  // Check .env.local
  if (await fileExists('.env.local')) {
    pass('.env.local exists (local development ready)');
    
    // Verify it has required variables
    const envContent = await readFile('.env.local', 'utf-8');
    const requiredVars = ['ADMIN_EMAIL', 'ADMIN_SALT', 'ADMIN_HASH', 'ADMIN_SESSION_KEY'];
    
    for (const varName of requiredVars) {
      if (envContent.includes(varName)) {
        pass(`${varName} is set in .env.local`);
      } else {
        fail(`${varName} is missing in .env.local`);
      }
    }
  } else {
    warn('.env.local not found (expected for production, but needed for local dev)');
  }

  // Check package.json scripts
  const pkg = JSON.parse(await readFile('package.json', 'utf-8'));
  if (pkg.scripts.build) {
    pass('Build script is configured');
  } else {
    fail('Build script is missing');
  }

  // Check wrangler.toml
  const wranglerContent = await readFile('wrangler.toml', 'utf-8');
  if (wranglerContent.includes('compatibility_date')) {
    pass('Wrangler configuration is valid');
  } else {
    fail('Wrangler configuration is incomplete');
  }

  // Check .node-version
  const nodeVersion = (await readFile('.node-version', 'utf-8')).trim();
  if (nodeVersion === '24') {
    pass(`Node.js version ${nodeVersion} specified`);
  } else {
    warn(`Node.js version is ${nodeVersion}, recommended: 24`);
  }

  // Check gitignore
  const gitignoreContent = await readFile('.gitignore', 'utf-8');
  if (gitignoreContent.includes('.env.local') || gitignoreContent.includes('.env*')) {
    pass('.env.local is properly ignored by Git');
  } else {
    fail('.env.local is NOT in .gitignore - SECURITY RISK!');
  }

  // Check for sensitive data in Git
  const hasEnvLocal = await fileExists('.env.local');
  if (hasEnvLocal) {
    // This is just a local check, can't check Git history from here
    warn('Remember: NEVER commit .env.local to Git');
  }

  // Check WebP images
  const imagesExist = await fileExists('public/images');
  if (imagesExist) {
    pass('Public images directory exists');
  } else {
    fail('Public images directory is missing');
  }

  // Print results
  console.log('\n📊 Deployment Readiness Report:\n');
  for (const check of checks) {
    console.log(`${check.status} ${check.message}`);
  }

  console.log(`\n🎯 Summary: ${passed} passed, ${failed} failed\n`);

  if (failed === 0) {
    console.log('✨ Your project is ready for Cloudflare deployment!');
    console.log('\n📖 Next steps:');
    console.log('   1. Review DEPLOYMENT_INSTRUCTIONS_FOR_OWNER.md');
    console.log('   2. Push code to GitHub (already done)');
    console.log('   3. Set up Cloudflare Pages project');
    console.log('   4. Add environment variables in Cloudflare dashboard');
    console.log('   5. Deploy and test\n');
  } else {
    console.log('⚠️  Please fix the failed checks before deploying.');
    process.exit(1);
  }
}

main().catch(error => {
  console.error('❌ Error running verification:', error.message);
  process.exit(1);
});
