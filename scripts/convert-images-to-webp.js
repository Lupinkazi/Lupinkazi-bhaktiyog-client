/**
 * Convert all JPG, JPEG, and PNG images in public/images to WebP format
 * This script preserves the original files and creates .webp versions
 */

import { readdir, stat } from 'node:fs/promises';
import { join, extname, basename } from 'node:path';
import sharp from 'sharp';

const imagesDir = join(process.cwd(), 'public', 'images');
const extensionsToConvert = ['.jpg', '.jpeg', '.png'];

async function convertImage(filePath) {
  const ext = extname(filePath).toLowerCase();
  const name = basename(filePath, ext);
  const outputPath = join(imagesDir, name + '.webp');
  
  try {
    await sharp(filePath)
      .webp({ quality: 85, effort: 6 })
      .toFile(outputPath);
    console.log(`✓ Converted: ${basename(filePath)} → ${name}.webp`);
    return true;
  } catch (error) {
    console.error(`✗ Failed to convert ${basename(filePath)}:`, error.message);
    return false;
  }
}

async function processDirectory(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const conversions = [];
  
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    
    if (entry.isDirectory()) {
      conversions.push(...await processDirectory(fullPath));
    } else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase();
      if (extensionsToConvert.includes(ext)) {
        conversions.push(convertImage(fullPath));
      }
    }
  }
  
  return conversions;
}

async function main() {
  console.log('🔄 Converting images to WebP format...\n');
  
  try {
    const conversions = await processDirectory(imagesDir);
    const results = await Promise.all(conversions);
    const successCount = results.filter(r => r).length;
    
    console.log(`\n✨ Conversion complete: ${successCount}/${conversions.length} images converted`);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
