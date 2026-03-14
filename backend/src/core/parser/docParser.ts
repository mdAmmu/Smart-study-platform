import mammoth from 'mammoth';

export async function parseDoc(buffer: Buffer) {
  const result = await mammoth.extractRawText({ buffer });
  const lines = result.value.split('\n').filter(line => line.trim() !== '');
  
  // For DOCX, we'll start with a simple text layer for each non-empty line
  // Mammoth doesn't give us layout/coordinates, so we'll stack them.
  const layers = lines.map((line, index) => ({
    type: 'text',
    content: line,
    x: 100,
    y: 100 + (index * 30),
    width: 600,
    height: 25,
    fontSize: 16,
    fontFamily: 'serif'
  }));

  return { layers };
}
