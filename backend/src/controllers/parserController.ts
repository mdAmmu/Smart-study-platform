import { Request, Response } from 'express';
import { parsePDF } from '../core/parser/pdfParser.js';
import { parseImage } from '../core/parser/imageParser.js';
import { parseDoc } from '../core/parser/docParser.js';
import { parsePPT } from '../core/parser/pptParser.js';

export const parseFile = async (req: Request, res: Response): Promise<void> => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const mimeType = file.mimetype;
    let result;

    if (mimeType === 'application/pdf') {
      result = await parsePDF(file.buffer);
    } else if (mimeType.startsWith('image/')) {
      result = await parseImage(file.buffer);
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      result = await parseDoc(file.buffer);
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
      result = await parsePPT(file.buffer);
    } else {
      res.status(400).json({ error: `Unsupported file type: ${mimeType}` });
      return;
    }

    res.json(result);
  } catch (error: any) {
    console.error('Parsing error:', error);
    res.status(500).json({ error: 'Internal server error during parsing', details: error.message });
  }
};
