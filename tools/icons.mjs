// Custom minimalist stepped tax-bracket icon for sg-income-tax (#f5f3ec ink + #d9a441 accent on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, x0, y0, w, h, r) {
  if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return false;
  const cx = Math.max(x0 + r, Math.min(x0 + w - r, x));
  const cy = Math.max(y0 + r, Math.min(y0 + h - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const r = n * 0.03;
  const barW = n * 0.13;
  const gap = n * 0.05;
  const startX = n * 0.21;
  const bottom = n * 0.78;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      const b1 = inRoundedRect(u, v, startX, bottom - n * 0.18, barW, n * 0.18, r);
      const b2 = inRoundedRect(u, v, startX + (barW + gap), bottom - n * 0.30, barW, n * 0.30, r);
      const b3 = inRoundedRect(u, v, startX + 2 * (barW + gap), bottom - n * 0.44, barW, n * 0.44, r);
      const b4 = inRoundedRect(u, v, startX + 3 * (barW + gap), bottom - n * 0.58, barW, n * 0.58, r);
      const capLine = inRoundedRect(u, v, n * 0.18, n * 0.20, n * 0.64, n * 0.045, r * 0.6);

      const color = capLine ? 0xd9a441 : (b1 || b2 || b3 || b4) ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
