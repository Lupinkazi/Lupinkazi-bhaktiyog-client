#!/usr/bin/env node
/**
 * Safe Cloudflare build script that temporarily removes Sharp
 * to prevent Windows symlink issues and Cloudflare Workers incompatibility
 */
import { execSync } from 'node:child_process';
import { existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const sharpPath = join(process.cwd(), 'node_modules', 'sharp');
const sharpBackup = join(process.cwd(), 'node_modules', '.sharp-backup');

try {
  // Backup Sharp if it exists
  if (existsSync(sharpPath)) {
    console.log('📦 Temporarily moving Sharp module for Cloudflare build...');
    renameSync(sharpPath, sharpBackup);
  }

  // Run the actual OpenNext build
  console.log('🏗️  Building for Cloudflare...');
  execSync('npx opennextjs-cloudflare build', { stdio: 'inherit' });

  console.log('✅ Cloudflare build completed successfully!');
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
} finally {
  // Restore Sharp
  if (existsSync(sharpBackup)) {
    console.log('📦 Restoring Sharp module...');
    if (existsSync(sharpPath)) {
      // If sharp was recreated during build, remove it first
      renameSync(sharpPath, sharpPath + '.tmp');
    }
    renameSync(sharpBackup, sharpPath);
    if (existsSync(sharpPath + '.tmp')) {
      import('fs').then(({ rmSync }) => {
        rmSync(sharpPath + '.tmp', { recursive: true, force: true });
      });
    }
  }
}
