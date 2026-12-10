import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

async function generateFavicon() {
  const logoPath = join(process.cwd(), 'public/images/bhakti-yoga-foundation-nepal-seal.webp');
  const outputPath = join(process.cwd(), 'app/favicon.ico');

  console.log('Converting WebP logo to multi-resolution favicon.ico...');

  // Generate three sizes: 16x16, 32x32, 48x48
  const sizes = [16, 32, 48];
  const pngBuffers = [];

  for (const size of sizes) {
    console.log(`Generating ${size}x${size} PNG...`);
    const buffer = await sharp(logoPath)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .ensureAlpha()
      .png({
        compressionLevel: 9,
        palette: false
      })
      .toBuffer();
    pngBuffers.push(buffer);
  }

  // ICO file format structure
  // Header: 6 bytes
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);     // Reserved (must be 0)
  header.writeUInt16LE(1, 2);     // Type (1 for ICO)
  header.writeUInt16LE(sizes.length, 4); // Number of images

  // Directory entries: 16 bytes each
  const directorySize = 6 + (16 * sizes.length);
  let imageOffset = directorySize;
  const directories = [];

  for (let i = 0; i < sizes.length; i++) {
    const size = sizes[i];
    const imageData = pngBuffers[i];
    const directory = Buffer.alloc(16);
    
    directory.writeUInt8(size === 256 ? 0 : size, 0);  // Width
    directory.writeUInt8(size === 256 ? 0 : size, 1);  // Height
    directory.writeUInt8(0, 2);                         // Color palette
    directory.writeUInt8(0, 3);                         // Reserved
    directory.writeUInt16LE(1, 4);                      // Color planes
    directory.writeUInt16LE(32, 6);                     // Bits per pixel
    directory.writeUInt32LE(imageData.length, 8);       // Image size
    directory.writeUInt32LE(imageOffset, 12);           // Image offset
    
    directories.push(directory);
    imageOffset += imageData.length;
  }

  // Combine all parts
  const icoBuffer = Buffer.concat([
    header,
    ...directories,
    ...pngBuffers
  ]);

  writeFileSync(outputPath, icoBuffer);
  console.log(`✓ Favicon generated successfully at ${outputPath}`);
  console.log(`  Sizes included: ${sizes.join('×, ')}×`);
}

generateFavicon().catch(err => {
  console.error('Error generating favicon:', err);
  process.exit(1);
});
