import { NextRequest, NextResponse } from 'next/server';
import { uploadFile } from '@/server/services/uploadService';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const projectId = formData.get('projectId') as string | null;

    if (!file || !projectId || typeof projectId !== 'string') {
      return NextResponse.json(
        { error: 'Missing file or projectId' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const metadata = await uploadFile({
      projectId,
      buffer,
      originalFilename: file.name ?? 'unknown',
    });

    return NextResponse.json(metadata);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Upload failed';
    if (message === 'Project not found') {
      return NextResponse.json({ error: message }, { status: 404 });
    }
    console.error('Upload error:', e);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}
