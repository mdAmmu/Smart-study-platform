/**
 * Detect file type from buffer (magic bytes) and/or filename/mime.
 * Supports PDF, images, DOCX, and common types.
 */

// Magic bytes (first few bytes) for common types
const SIGNATURES: Array<{ type: string; mime: string; bytes: number[]; offset?: number }> = [
  { type: 'pdf', mime: 'application/pdf', bytes: [0x25, 0x50, 0x44, 0x46] },
  { type: 'png', mime: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { type: 'jpeg', mime: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { type: 'gif', mime: 'image/gif', bytes: [0x47, 0x49, 0x46, 0x38], offset: 0 },
  { type: 'webp', mime: 'image/webp', bytes: [0x52, 0x49, 0x46, 0x46], offset: 0 }, // RIFF - need to check further for WEBP
  { type: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0 },
  { type: 'pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0 },
  { type: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0 },
];

// DOCX/PPTX/XLSX are all ZIP-based; we use extension or [Content_Types].xml to distinguish if needed
const EXTENSION_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.txt': 'text/plain',
};

export interface DetectedFileType {
  type: string;
  mime: string;
}

export function detectFileType(buffer: Buffer, filename?: string): DetectedFileType {
  // 1. Try magic bytes
  for (const sig of SIGNATURES) {
    const offset = sig.offset ?? 0;
    if (buffer.length < offset + sig.bytes.length) continue;
    const match = sig.bytes.every((b, i) => buffer[offset + i] === b);
    if (match) {
      // WEBP: RIFF....WEBP
      if (sig.type === 'webp') {
        if (buffer.length >= 12 && buffer.toString('ascii', 8, 12) === 'WEBP') {
          return { type: 'webp', mime: 'image/webp' };
        }
        continue;
      }
      // ZIP-based: use extension to distinguish docx/pptx/xlsx
      if (sig.type === 'docx' && filename) {
        const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'));
        if (ext === '.pptx') return { type: 'pptx', mime: SIGNATURES.find(s => s.type === 'pptx')!.mime };
        if (ext === '.xlsx') return { type: 'xlsx', mime: SIGNATURES.find(s => s.type === 'xlsx')!.mime };
      }
      return { type: sig.type, mime: sig.mime };
    }
  }

  // 2. Fallback to extension
  if (filename) {
    const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'));
    const mime = EXTENSION_MIME[ext];
    if (mime) {
      const type = ext.slice(1).toLowerCase();
      return { type, mime };
    }
  }

  return { type: 'unknown', mime: 'application/octet-stream' };
}
