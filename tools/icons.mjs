// Original crossover-curve app icon for HK Profits Tax vs PA.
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

function distSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.042;
  const x0 = n * 0.20;
  const x1 = n * 0.80;
  const crossX = n * 0.50;
  const crossY = n * 0.52;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Profits Tax curve (flatter slope: high start at y=0.68, gentle rise to y=0.38)
      const dSep = distSegment(px, py, x0, n * 0.68, x1, n * 0.36);
      // Personal Assessment curve (starts lower y=0.78, crosses at (0.50, 0.52), rises steeper to y=0.22)
      const dPa = Math.min(
        distSegment(px, py, x0, n * 0.78, crossX, crossY),
        distSegment(px, py, crossX, crossY, x1, n * 0.22)
      );
      const dCross = Math.hypot(px - crossX, py - crossY);

      let color = 0x2f5746; // deep emerald-forest background
      if (dCross < n * 0.075) color = 0xe8b954; // warm gold crossover node
      else if (dSep < stroke) color = 0xf5f3ec; // crisp off-white primary curve
      else if (dPa < stroke * 0.85) color = 0xb8d4c7; // soft sage secondary curve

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
