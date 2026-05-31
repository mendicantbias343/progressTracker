// Generates public/icon-192.png and public/icon-512.png
// Brand green #22c55e on surface-900 #0f172a background, with "PT" text via SVG→PNG
// Uses only Node built-ins (zlib, fs, crypto)

const zlib = require('node:zlib');
const fs = require('node:fs');
const path = require('node:path');

// CRC32 table
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (const b of buf) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeB = Buffer.from(type, 'ascii');
  const lenB = Buffer.alloc(4);
  lenB.writeUInt32BE(data.length);
  const crcB = Buffer.alloc(4);
  crcB.writeUInt32BE(crc32(Buffer.concat([typeB, data])));
  return Buffer.concat([lenB, typeB, data, crcB]);
}

function makePNG(pixels, w, h) {
  // pixels: Uint8Array of RGBA, row-major
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  // Build raw rows with filter byte 0 (None) prepended
  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 4)] = 0; // filter None
    for (let x = 0; x < w; x++) {
      const src = (y * w + x) * 4;
      const dst = y * (1 + w * 4) + 1 + x * 4;
      raw[dst]     = pixels[src];
      raw[dst + 1] = pixels[src + 1];
      raw[dst + 2] = pixels[src + 2];
      raw[dst + 3] = pixels[src + 3];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', compressed), pngChunk('IEND', Buffer.alloc(0))]);
}

function drawIcon(size) {
  const pixels = new Uint8Array(size * size * 4);

  const bg = [15, 23, 42, 255];    // #0f172a (surface-900)
  const green = [34, 197, 94, 255]; // #22c55e (brand-500)

  // Fill background
  for (let i = 0; i < size * size; i++) {
    pixels[i * 4]     = bg[0];
    pixels[i * 4 + 1] = bg[1];
    pixels[i * 4 + 2] = bg[2];
    pixels[i * 4 + 3] = bg[3];
  }

  // Draw rounded rectangle in green (inset by 15% each side)
  const pad = Math.round(size * 0.15);
  const r = Math.round(size * 0.18); // corner radius

  function inRoundRect(x, y) {
    const x0 = pad, y0 = pad, x1 = size - pad - 1, y1 = size - pad - 1;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    // Check corners
    const corners = [[x0 + r, y0 + r], [x1 - r, y0 + r], [x0 + r, y1 - r], [x1 - r, y1 - r]];
    for (const [cx, cy] of corners) {
      if (x < cx - r || x > cx + r) continue; // not in corner x-range, fine
      if (y < cy - r || y > cy + r) continue;
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > r * r) {
        // Check if actually in corner zone
        if ((x < x0 + r || x > x1 - r) && (y < y0 + r || y > y1 - r)) return false;
      }
    }
    return true;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (inRoundRect(x, y)) {
        const i = (y * size + x) * 4;
        pixels[i]     = green[0];
        pixels[i + 1] = green[1];
        pixels[i + 2] = green[2];
        pixels[i + 3] = green[3];
      }
    }
  }

  // Draw a simple "play/check" shape: thick checkmark in white
  const stroke = Math.max(2, Math.round(size * 0.06));
  const cx = size / 2, cy = size / 2;
  const s = size * 0.22;

  // Checkmark points: start, mid, end
  const pts = [
    [cx - s * 0.8, cy],
    [cx - s * 0.1, cy + s * 0.7],
    [cx + s * 0.9, cy - s * 0.7],
  ];

  function drawLine(x1, y1, x2, y2, w, r, g, b) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.ceil(len * 2);
    for (let t = 0; t <= steps; t++) {
      const px = x1 + dx * t / steps;
      const py = y1 + dy * t / steps;
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) {
          if (ox * ox + oy * oy <= w * w) {
            const ix = Math.round(px + ox), iy = Math.round(py + oy);
            if (ix >= 0 && ix < size && iy >= 0 && iy < size) {
              const i = (iy * size + ix) * 4;
              pixels[i] = r; pixels[i+1] = g; pixels[i+2] = b; pixels[i+3] = 255;
            }
          }
        }
      }
    }
  }

  drawLine(pts[0][0], pts[0][1], pts[1][0], pts[1][1], stroke, 255, 255, 255);
  drawLine(pts[1][0], pts[1][1], pts[2][0], pts[2][1], stroke, 255, 255, 255);

  return makePNG(pixels, size, size);
}

const outDir = path.join(__dirname, 'public');
fs.writeFileSync(path.join(outDir, 'icon-192.png'), drawIcon(192));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), drawIcon(512));
console.log('Generated public/icon-192.png and public/icon-512.png');
