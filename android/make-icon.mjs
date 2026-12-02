import zlib from 'zlib';
import fs from 'fs';

const S = 192;
const px = Buffer.alloc(S * S * 4);

function set(x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= S || y >= S) return;
  const i = (y * S + x) * 4;
  px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = a;
}

for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const dx = x - 96, dy = y - 96;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 88) { set(x, y, 16, 19, 26); continue; }
    let r = 30, g = 86, b = 200;
    if (Math.abs(dy) < 3) { r = 216, g = 31, b = 42; }
    const stripe = Math.abs((x + y) % 48 - 24) < 2;
    if (stripe && d < 70) { r = 30; g = 160; b = 56; }
    if (Math.abs(d - 60) < 3) { r = 255; g = 214; b = 0; }
    if (d < 40 && Math.abs((x - y) % 24 - 12) < 2) { r = 120; g = 200; b = 255; }
    set(x, y, r, g, b);
  }
}

const raw = Buffer.alloc((S * 4 + 1) * S);
for (let y = 0; y < S; y++) {
  raw[y * (S * 4 + 1)] = 0;
  px.copy(raw, y * (S * 4 + 1) + 1, y * S * 4, (y + 1) * S * 4);
}
const idat = zlib.deflateSync(raw, { level: 9 });
const chunks = [];
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crcTable = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c >>> 0; }
  let crc = 0xffffffff;
  for (const byte of body) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  crc = (crc ^ 0xffffffff) >>> 0;
  const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE(crc);
  return Buffer.concat([len, body, crcBuf]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4);
ihdr[8] = 8; ihdr[9] = 6;
chunks.push(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
chunks.push(chunk('IHDR', ihdr));
chunks.push(chunk('IDAT', idat));
chunks.push(chunk('IEND', Buffer.alloc(0)));
fs.writeFileSync(process.argv[2] || 'ic_launcher.png', Buffer.concat(chunks));
console.log('icon written');
