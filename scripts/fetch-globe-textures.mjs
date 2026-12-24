/**
 * Downloads the Global Presence earth textures into public/textures/ and
 * converts day/bump/water to WebP (clouds stay PNG alpha). Source maps are
 * the NASA Blue Marble derivatives long shipped with three.js examples
 * (public domain imagery). Run once to regenerate; the outputs are committed.
 * Usage: node scripts/fetch-globe-textures.mjs
 */
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const SRC = 'https://threejs.org/examples/textures/planets';
const jobs = [
  { from: 'earth_atmos_2048.jpg', to: 'public/textures/earth-day.webp', webp: true },
  { from: 'earth_normal_2048.jpg', to: 'public/textures/earth-bump.webp', webp: true },
  { from: 'earth_specular_2048.jpg', to: 'public/textures/earth-water.webp', webp: true },
  { from: 'earth_clouds_1024.png', to: 'public/textures/earth-clouds.png', webp: false },
];

await mkdir('public/textures', { recursive: true });
for (const j of jobs) {
  const res = await fetch(`${SRC}/${j.from}`);
  if (!res.ok) throw new Error(`${j.from}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const pipe = sharp(buf);
  await (j.webp ? pipe.webp({ quality: 82 }) : pipe.png()).toFile(j.to);
  console.log('wrote', j.to);
}
// Poster: centre crop of the day map (Africa/Europe), slightly darkened.
const day = await (await fetch(`${SRC}/earth_atmos_2048.jpg`)).arrayBuffer();
await sharp(Buffer.from(day))
  .extract({ left: 512, top: 112, width: 1024, height: 800 })
  .resize(1200, 938)
  .modulate({ brightness: 0.92 })
  .jpeg({ quality: 85 })
  .toFile('public/textures/earth-poster.jpg');
console.log('wrote public/textures/earth-poster.jpg');
