import sharp from 'sharp';
// Default social preview card 1200x630: brand night gradient + wordmark + tagline.
const W = 1200, H = 630;
const bg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14507A"/><stop offset="0.55" stop-color="#0B1F2A"/><stop offset="1" stop-color="#060F16"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0B6FB8"/><stop offset="1" stop-color="#0B7A5F"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect y="${H - 10}" width="${W}" height="10" fill="url(#bar)"/>
  <text x="${W / 2}" y="478" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="27" font-weight="600" letter-spacing="8" fill="#7FD1AE">INTERNATIONAL PROPERTY &amp; BUSINESS ADVISORY</text>
  <text x="${W / 2}" y="528" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#F5F2EC" opacity="0.85">Türkiye · UAE · United Kingdom · Greece</text>
</svg>`;
const logoW = 680;
const logo = await sharp('public/logo-light.png').resize({ width: logoW }).png().toBuffer();
const logoH = Math.round((logoW * 257) / 1200);
await sharp(Buffer.from(bg))
  .composite([{ input: logo, left: Math.round((W - logoW) / 2), top: 150 }])
  .jpeg({ quality: 88 })
  .toFile('public/og-default.jpg');
console.log('wrote public/og-default.jpg logo', logoW + 'x' + logoH);
