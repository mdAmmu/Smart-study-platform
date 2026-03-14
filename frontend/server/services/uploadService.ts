import path from 'path';
import fs from 'fs/promises';
import { prisma } from '../database/client';
import { logger } from '../utils/logger';
import { detectFileType } from '../utils/fileDetector';
import { storageConfig } from '../config/storage';

export interface FileMetadata {
  fileId: string;
  projectId: string;
  url: string;
  type: string;
  size: number;
  createdAt: Date;
}

export interface UploadInput {
  projectId: string;
  buffer: Buffer;
  originalFilename: string;
}

async function saveLocal(buffer: Buffer, relativePath: string): Promise<string> {
  const baseDir = process.cwd();
  const fullPath = path.join(baseDir, storageConfig.local.uploadDir, relativePath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);
  return `${storageConfig.local.publicPath}/${relativePath}`.replace(/\/+/g, '/');
}

export async function uploadFile(input: UploadInput): Promise<FileMetadata> {
  const { projectId, buffer, originalFilename } = input;

  // Verify project exists
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    throw new Error('Project not found');
  }

  const { type } = detectFileType(buffer, originalFilename);
  const size = buffer.length;

  // Generate safe filename: projectId/fileId.ext
  const fileId = `file_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const ext = path.extname(originalFilename) || '';
  const relativePath = `${projectId}/${fileId}${ext}`;

  const url = await saveLocal(buffer, relativePath);

  const file = await prisma.file.create({
    data: {
      fileId,
      projectId,
      url,
      type,
      size,
    },
  });

  logger.info('File uploaded', { fileId: file.fileId, projectId, type, size });

  return {
    fileId: file.fileId,
    projectId: file.projectId,
    url: file.url,
    type: file.type,
    size: file.size,
    createdAt: file.createdAt,
  };
}
