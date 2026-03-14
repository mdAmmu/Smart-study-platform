import { NextRequest, NextResponse } from 'next/server';
import { createProject } from '@/server/services/projectService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = body?.name;
    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid name' },
        { status: 400 }
      );
    }
    const { projectId } = await createProject({
      name: name.trim(),
      userId: body.userId ?? undefined,
    });
    return NextResponse.json({ projectId });
  } catch (e) {
    console.error('Create project error:', e);
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    );
  }
}
