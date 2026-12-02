// Генерация mipmap-иконок из логотипа РПДПГ (public/logo/IMG_20261202_155916_823.jpg).
// Разовый dev-инструмент: требует `npm i jpeg-js` (например, во временной папке) и запуск
// через JPEG_JS_PATH=<путь к jpeg-js>. Результат коммитится в android/res/mipmap-*.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { createRequire } from 'module';

const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const LOGO = path.join(ROOT, 'public/logo/IMG_20261202_155916_823.jpg');
const RES = path.join(ROOT, 'android/res');

const require = createRequire(import.meta.url);
const jpegJsPath = process.env.JPEG_JS_PATH;
if (!jpegJsPath) { console.error('Задайте JPEG_JS_PATH=<путь к модулю jpeg-js>'); process.exit(1); }
const { decode } = require(jpegJsPath);

const img = decode(fs.readFileSync(LOGO), { useTArray: true, formatAsRGBA: true });
const SW = img.width, SH = img.height;
console.log(`Логотип: ${SW}x${SH}`);

function resize(target) {
  const out = new Uint8Array(target * target * 4);
  const sx = SW / target, sy = SH / target;
  for (let y = 0; y < target; y++) {
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    for (let x = 0; x < target; x++) {
      const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const i = (yy * SW + xx) * 4;
          r += img.data[i]; g += img.data[i + 1]; b += img.data[i + 2]; a += img.data[i + 3]; n++;
        }
      }
      const o = (y * target + x) * 4;
      out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = a / n;
    }
  }
  return out;
}

function encodePng(px, size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    Buffer.from(px.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const chunks = [];
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    let crc = 0xffffffff;
    const table = [];
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
    for (const byte of body) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
    chunks.push(len, body, crcBuf);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  chunks.push(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  chunk('IHDR', ihdr);
  chunk('IDAT', idat);
  chunk('IEND', Buffer.alloc(0));
  return Buffer.concat(chunks);
}

const DENSITIES = [
  ['mipmap-mdpi', 48], ['mipmap-hdpi', 72], ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144], ['mipmap-xxxhdpi', 192],
];
for (const [dir, size] of DENSITIES) {
  const outDir = path.join(RES, dir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'ic_launcher.png'), encodePng(resize(size), size));
  console.log(`${dir}/ic_launcher.png ${size}px`);
}
