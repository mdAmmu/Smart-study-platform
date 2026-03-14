import { NextRequest, NextResponse } from 'next/server';

/**
 * Gemini AI API route (future use).
 * Keep GEMINI_API_KEY in env and call this from the client.
 */
export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Gemini API key not configured' },
      { status: 503 }
    );
  }
  // TODO: integrate @google/generative-ai and forward requests
  return NextResponse.json({ message: 'Gemini endpoint placeholder' });
}
