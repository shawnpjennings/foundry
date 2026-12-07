// A zip archive writer for the Get Code drawer's "Download bundle" (U4 AC 4). Stored entries (no compression):
// the export is a few hundred KB of text, every unzip tool reads method 0, and it keeps the studio free of a zip
// dependency. Names are UTF-8 (general-purpose flag bit 11); entries get Unix 0644 permissions; no directory
// entries are written (unzip creates the folders from the paths). No Zip64: the export is far below 4 GB and
// 65,535 entries.

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

/** CRC-32 (IEEE 802.3), as zip stores it. crc32("123456789") = 0xcbf43926. */
export function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** MS-DOS time and date fields (2-second resolution, local time, 1980 at the earliest). */
function dosDateTime(d: Date): { time: number; date: number } {
  const year = Math.max(1980, d.getFullYear());
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

const UTF8_NAMES = 0x0800;
const MADE_BY_UNIX = (3 << 8) | 20; // host 3 (Unix), spec version 2.0
const NEEDED = 20;
const FILE_MODE = 0o100644;

/** A zip archive holding `files` (path → text or bytes), in the given order. */
export function zipFiles(files: Record<string, string | Uint8Array>, when: Date = new Date()): Uint8Array {
  const enc = new TextEncoder();
  const { time, date } = dosDateTime(when);
  const entries = Object.entries(files).map(([path, body]) => {
    const name = enc.encode(path.replace(/^\/+/, ""));
    const data = typeof body === "string" ? enc.encode(body) : body;
    return { name, data, crc: crc32(data), offset: 0 };
  });

  const localSize = entries.reduce((n, e) => n + 30 + e.name.length + e.data.length, 0);
  const centralSize = entries.reduce((n, e) => n + 46 + e.name.length, 0);
  const out = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(out.buffer);
  let p = 0;
  const u16 = (v: number) => {
    view.setUint16(p, v, true);
    p += 2;
  };
  const u32 = (v: number) => {
    view.setUint32(p, v >>> 0, true);
    p += 4;
  };
  const bytes = (b: Uint8Array) => {
    out.set(b, p);
    p += b.length;
  };

  for (const e of entries) {
    e.offset = p;
    u32(0x04034b50); // local file header
    u16(NEEDED);
    u16(UTF8_NAMES);
    u16(0); // stored
    u16(time);
    u16(date);
    u32(e.crc);
    u32(e.data.length); // compressed size
    u32(e.data.length); // uncompressed size
    u16(e.name.length);
    u16(0); // extra field length
    bytes(e.name);
    bytes(e.data);
  }

  const centralStart = p;
  for (const e of entries) {
    u32(0x02014b50); // central directory header
    u16(MADE_BY_UNIX);
    u16(NEEDED);
    u16(UTF8_NAMES);
    u16(0);
    u16(time);
    u16(date);
    u32(e.crc);
    u32(e.data.length);
    u32(e.data.length);
    u16(e.name.length);
    u16(0); // extra
    u16(0); // comment
    u16(0); // disk number start
    u16(0); // internal attributes
    u32(FILE_MODE << 16); // external attributes: Unix mode in the high half
    u32(e.offset);
    bytes(e.name);
  }

  u32(0x06054b50); // end of central directory
  u16(0);
  u16(0);
  u16(entries.length);
  u16(entries.length);
  u32(centralSize);
  u32(centralStart);
  u16(0); // comment length
  return out;
}
