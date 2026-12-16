import type { SfntInspectionResult } from '../types/keyboard';

function readUint16BE(view: DataView, offset: number): number {
  return offset + 2 <= view.byteLength ? view.getUint16(offset, false) : 0;
}

function readUint32BE(view: DataView, offset: number): number {
  return offset + 4 <= view.byteLength ? view.getUint32(offset, false) : 0;
}

function readTag(bytes: Uint8Array, offset: number): string {
  if (offset + 4 > bytes.length) return '';
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3]
  );
}

function decodeUtf16BE(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i + 1 < bytes.length; i += 2) {
    const code = (bytes[i] << 8) | bytes[i + 1];
    if (code !== 0) out += String.fromCharCode(code);
  }
  return out;
}

function decodeLatin1(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] !== 0) out += String.fromCharCode(bytes[i]);
  }
  return out;
}

export function inspectSfntBuffer(
  buffer: ArrayBuffer | Uint8Array,
  fileName: string
): SfntInspectionResult {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  const emptyResult = (error: string): SfntInspectionResult => ({
    fileName,
    fileSizeBytes: bytes.length,
    validSfnt: false,
    sfntFormat: 'Unknown',
    numTables: 0,
    numGlyphs: 0,
    tables: [],
    names: {
      family: '',
      subfamily: '',
      fullName: '',
      version: '',
      copyright: '',
    },
    hasCbdtCblcEmoji: false,
    hasOutlineGlyphs: false,
    mappedCodepoints: 0,
    hasAsciiLetters: false,
    sampleCodepointRanges: [],
    error,
  });

  if (bytes.length < 12) {
    return emptyResult('File is too small to be a valid TrueType or OpenType font.');
  }

  const sfntVersion = readUint32BE(view, 0);
  let sfntFormat: SfntInspectionResult['sfntFormat'] = 'Unknown';
  if (sfntVersion === 0x00010000 || sfntVersion === 0x74727565) {
    sfntFormat = 'TrueType';
  } else if (sfntVersion === 0x4f54544f) {
    sfntFormat = 'OpenType CFF';
  } else {
    return emptyResult(
      `Unsupported font signature (0x${sfntVersion.toString(16).padStart(8, '0')}). Expected TrueType or OpenType SFNT header.`
    );
  }

  const numTables = readUint16BE(view, 4);
  if (numTables === 0 || 12 + numTables * 16 > bytes.length) {
    return emptyResult('Corrupted SFNT table directory.');
  }

  const tables: Array<{ tag: string; offset: number; length: number }> = [];
  for (let i = 0; i < numTables; i++) {
    const recOffset = 12 + i * 16;
    const tag = readTag(bytes, recOffset);
    const offset = readUint32BE(view, recOffset + 8);
    const length = readUint32BE(view, recOffset + 12);
    tables.push({ tag, offset, length });
  }

  const tableMap = new Map(tables.map((t) => [t.tag, t]));
  const hasCbdtCblcEmoji = tableMap.has('CBDT') && tableMap.has('CBLC');
  const hasOutlineGlyphs = tableMap.has('glyf') || tableMap.has('CFF ') || tableMap.has('CFF2');

  let numGlyphs = 0;
  const maxp = tableMap.get('maxp');
  if (maxp && maxp.offset + 6 <= bytes.length) {
    numGlyphs = readUint16BE(view, maxp.offset + 4);
  }

  const names = {
    family: '',
    subfamily: '',
    fullName: '',
    version: '',
    copyright: '',
  };

  const nameTbl = tableMap.get('name');
  if (nameTbl && nameTbl.offset + 6 <= bytes.length) {
    const count = readUint16BE(view, nameTbl.offset + 2);
    const stringOffset = readUint16BE(view, nameTbl.offset + 4);
    for (let i = 0; i < count; i++) {
      const rec = nameTbl.offset + 6 + i * 12;
      if (rec + 12 > bytes.length) break;
      const platformId = readUint16BE(view, rec);
      const nameId = readUint16BE(view, rec + 6);
      const len = readUint16BE(view, rec + 8);
      const off = readUint16BE(view, rec + 10);
      const absStart = nameTbl.offset + stringOffset + off;
      if (absStart + len > bytes.length) continue;
      const slice = bytes.subarray(absStart, absStart + len);
      const text =
        platformId === 3 || platformId === 0
          ? decodeUtf16BE(slice)
          : decodeLatin1(slice);
      if (nameId === 0 && !names.copyright) names.copyright = text;
      if (nameId === 1 && !names.family) names.family = text;
      if (nameId === 2 && !names.subfamily) names.subfamily = text;
      if (nameId === 4 && !names.fullName) names.fullName = text;
      if (nameId === 5 && !names.version) names.version = text;
    }
  }

  let mappedCodepoints = 0;
  let hasAsciiLetters = false;
  const sampleCodepointRanges: string[] = [];

  const cmapTbl = tableMap.get('cmap');
  if (cmapTbl && cmapTbl.offset + 4 <= bytes.length) {
    const numSubtables = readUint16BE(view, cmapTbl.offset + 2);
    for (let i = 0; i < numSubtables; i++) {
      const rec = cmapTbl.offset + 4 + i * 8;
      if (rec + 8 > bytes.length) break;
      const subOff = cmapTbl.offset + readUint32BE(view, rec + 4);
      if (subOff + 16 > bytes.length) continue;
      const format = readUint16BE(view, subOff);

      if (format === 12) {
        const nGroups = readUint32BE(view, subOff + 12);
        let total = 0;
        for (let g = 0; g < nGroups; g++) {
          const goff = subOff + 16 + g * 12;
          if (goff + 12 > bytes.length) break;
          const start = readUint32BE(view, goff);
          const end = readUint32BE(view, goff + 4);
          total += end - start + 1;
          if (start <= 0x41 && end >= 0x5a) hasAsciiLetters = true;
          if (sampleCodepointRanges.length < 10 && start >= 0x1f000) {
            sampleCodepointRanges.push(
              `U+${start.toString(16).toUpperCase()}–U+${end.toString(16).toUpperCase()}`
            );
          }
        }
        mappedCodepoints = Math.max(mappedCodepoints, total);
      } else if (format === 4) {
        const segCountX2 = readUint16BE(view, subOff + 6);
        const segCount = segCountX2 / 2;
        const endCodesStart = subOff + 14;
        const startCodesStart = endCodesStart + segCountX2 + 2;
        if (startCodesStart + segCountX2 <= bytes.length) {
          let total = 0;
          for (let s = 0; s < segCount; s++) {
            const end = readUint16BE(view, endCodesStart + s * 2);
            const start = readUint16BE(view, startCodesStart + s * 2);
            if (start <= end && start !== 0xffff) {
              total += end - start + 1;
              if (start <= 0x41 && end >= 0x5a) hasAsciiLetters = true;
            }
          }
          mappedCodepoints = Math.max(mappedCodepoints, total);
        }
      }
    }
  }

  return {
    fileName,
    fileSizeBytes: bytes.length,
    validSfnt: true,
    sfntFormat,
    numTables,
    numGlyphs,
    tables: tables.map((t) => ({ tag: t.tag, length: t.length })),
    names,
    hasCbdtCblcEmoji,
    hasOutlineGlyphs,
    mappedCodepoints,
    hasAsciiLetters,
    sampleCodepointRanges,
  };
}
