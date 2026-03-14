import { prisma } from '../database/client';
import { logger } from '../utils/logger';

export interface CreateProjectInput {
  name: string;
  userId?: string;
}

export async function createProject(input: CreateProjectInput): Promise<{ projectId: string }> {
  const project = await prisma.project.create({
    data: {
      name: input.name,
      userId: input.userId ?? null,
    },
  });
  logger.info('Project created', { projectId: project.id, name: project.name });
  return { projectId: project.id };
}
