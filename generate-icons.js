/**
 * Node.js script to generate PixelDrop PNG icons using raw PNG encoding.
 * Run: node generate-icons.js
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createIcon(size) {
  const width = size;
  const height = size;
  const pixels = new Uint8Array(width * height * 4);

  const cx = width / 2;
  const cy = height / 2;
  const r1 = size * 0.48; // outer hex
  const r2 = size * 0.18; // center circle
  const strokeW = Math.max(1, size * 0.07);

  function setPixel(x, y, r, g, b, a) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const i = (y * width + x) * 4;
    pixels[i]     = r;
    pixels[i + 1] = g;
    pixels[i + 2] = b;
    pixels[i + 3] = a;
  }

  function blendPixel(x, y, r, g, b, a) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const i = (y * width + x) * 4;
    const alpha = a / 255;
    const invAlpha = 1 - alpha;
    pixels[i]     = Math.round(r * alpha + pixels[i]     * invAlpha);
    pixels[i + 1] = Math.round(g * alpha + pixels[i + 1] * invAlpha);
    pixels[i + 2] = Math.round(b * alpha + pixels[i + 2] * invAlpha);
    pixels[i + 3] = Math.min(255, pixels[i + 3] + a);
  }

  // Draw filled circle with anti-aliasing
  function fillCircleAA(px, py, radius, r, g, b) {
    const rx = Math.ceil(radius);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const dist = Math.sqrt(x * x + y * y);
        const alpha = Math.max(0, Math.min(1, radius - dist + 0.5));
        blendPixel(Math.round(px + x), Math.round(py + y), r, g, b, Math.round(alpha * 255));
      }
    }
  }

  // Draw ring
  function drawRingAA(px, py, outerR, innerR, r, g, b) {
    const rx = Math.ceil(outerR);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const dist = Math.sqrt(x * x + y * y);
        const outerAlpha = Math.max(0, Math.min(1, outerR - dist + 0.5));
        const innerAlpha = Math.max(0, Math.min(1, dist - innerR + 0.5));
        const alpha = outerAlpha * innerAlpha;
        blendPixel(Math.round(px + x), Math.round(py + y), r, g, b, Math.round(alpha * 255));
      }
    }
  }

  // Background gradient (dark purple)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const rx = size * 0.14;
      // Rounded rectangle check
      const dx = Math.max(0, Math.abs(x - cx) - (width / 2 - rx));
      const dy = Math.max(0, Math.abs(y - cy) - (height / 2 - rx));
      const dist = Math.sqrt(dx * dx + dy * dy);
      const alpha = Math.max(0, Math.min(1, rx - dist));
      if (alpha > 0) {
        // gradient: top-left lighter purple → bottom-right darker
        const t = (x + y) / (width + height);
        const pr = Math.round(100 + t * 24);
        const pg = Math.round(80 + t * 10);
        const pb = Math.round(220 - t * 20);
        blendPixel(x, y, pr, pg, pb, Math.round(alpha * 255));
      }
    }
  }

  // Outer ring
  drawRingAA(cx, cy, r1, r1 - strokeW, 255, 255, 255);

  // Inner filled circle (white)
  fillCircleAA(cx, cy, r2, 255, 255, 255);

  // Cross-hair lines (white)
  const lineLen = size * 0.18;
  const gap = r2 + strokeW;
  const hw = Math.max(1, size * 0.025);

  // Horizontal line left
  for (let x = Math.round(cx - gap - lineLen); x < Math.round(cx - gap); x++) {
    for (let y = Math.round(cy - hw); y <= Math.round(cy + hw); y++) {
      setPixel(x, y, 255, 255, 255, 255);
    }
  }
  // Horizontal line right
  for (let x = Math.round(cx + gap); x < Math.round(cx + gap + lineLen); x++) {
    for (let y = Math.round(cy - hw); y <= Math.round(cy + hw); y++) {
      setPixel(x, y, 255, 255, 255, 255);
    }
  }
  // Vertical line top
  for (let y = Math.round(cy - gap - lineLen); y < Math.round(cy - gap); y++) {
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      setPixel(x, y, 255, 255, 255, 255);
    }
  }
  // Vertical line bottom
  for (let y = Math.round(cy + gap); y < Math.round(cy + gap + lineLen); y++) {
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      setPixel(x, y, 255, 255, 255, 255);
    }
  }

  return encodePNG(pixels, width, height);
}

function encodePNG(pixels, width, height) {
  function crc32(buf) {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c;
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function chunk(type, data) {
    const typeBytes = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const crcBuf = Buffer.concat([typeBytes, data]);
    const crcVal = Buffer.alloc(4);
    crcVal.writeUInt32BE(crc32(crcBuf));
    return Buffer.concat([len, typeBytes, data, crcVal]);
  }

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  // Raw image data with filter bytes
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // None filter
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = y * (1 + width * 4) + 1 + x * 4;
      raw[dst]     = pixels[src];
      raw[dst + 1] = pixels[src + 1];
      raw[dst + 2] = pixels[src + 2];
      raw[dst + 3] = pixels[src + 3];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir);

[16, 48, 128].forEach((size) => {
  const buf = createIcon(size);
  const outPath = path.join(assetsDir, `icon${size}.png`);
  fs.writeFileSync(outPath, buf);
  console.log(`✓ Generated ${outPath} (${buf.length} bytes)`);
});

console.log('Icons generated successfully!');
