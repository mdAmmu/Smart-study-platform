import sharp from 'sharp';

export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
}

export async function parseImage(buffer: Buffer) {
  const metadata = await sharp(buffer).metadata();
  
  return {
    layers: [
      {
        type: 'image',
        content: '', // Placeholder or URL after upload to storage
        x: 0,
        y: 0,
        width: metadata.width || 0,
        height: metadata.height || 0,
      }
    ]
  };
}
