// Usage: node scripts/optimize-images.mjs <srcDir> <outDir> [file ...]
// Resizes photos to max 1600px and writes WebP (q80) into public/<outDir>.
// Videos (.mp4/.webm) are copied as-is. HEIC is skipped (export JPG/PNG first).
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'

const [srcDir, outDir, ...only] = process.argv.slice(2)
if (!srcDir || !outDir) {
  console.error('usage: node scripts/optimize-images.mjs <srcDir> <outDir> [file ...]')
  process.exit(1)
}
const out = path.resolve('public', outDir)
fs.mkdirSync(out, { recursive: true })
const files = only.length ? only : fs.readdirSync(srcDir)
for (const f of files) {
  const src = path.join(srcDir, f)
  const ext = path.extname(f).toLowerCase()
  const base = path.basename(f, path.extname(f)).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  if (['.mp4', '.webm'].includes(ext)) {
    fs.copyFileSync(src, path.join(out, base + ext))
    console.log('copied', f)
  } else if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    const dest = path.join(out, base + '.webp')
    const info = await sharp(src).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest)
    console.log(`${f} -> ${path.relative('public', dest)} ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`)
  }
}
