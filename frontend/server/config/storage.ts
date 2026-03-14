/**
 * Storage configuration.
 * Supports local disk (default), with env placeholders for AWS S3, Cloudinary, UploadThing.
 */

export type StorageProvider = 'local' | 's3' | 'cloudinary' | 'uploadthing';

export const storageConfig = {
  provider: (process.env.STORAGE_PROVIDER as StorageProvider) ?? 'local',
  local: {
    uploadDir: process.env.UPLOAD_DIR ?? './public/uploads',
    publicPath: process.env.UPLOAD_PUBLIC_PATH ?? '/uploads',
  },
  s3: {
    bucket: process.env.AWS_S3_BUCKET,
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  uploadthing: {
    token: process.env.UPLOADTHING_TOKEN,
  },
};
