import * as pdfjsLib from 'pdfjs-dist';

// Point to the worker source from cdn (standard for pdfjs-dist)
const pdfjsVersion = '4.10.38';
const workerUrl = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsVersion}/pdf.worker.min.mjs`;

export async function renderPDF(file: File): Promise<HTMLCanvasElement[]> {
  console.log('PDF Renderer: Version', pdfjsVersion);
  
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    console.log('PDF Renderer: Setting up worker...', workerUrl);
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
  }

  const arrayBuffer = await file.arrayBuffer();
  console.log('PDF Renderer: File loaded, starting document parse...', file.size, 'bytes');
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: HTMLCanvasElement[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    // Use a higher scale for better editing quality (retina-like)
    const scale = 1.5; 
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) continue;

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport,
    }).promise;

    pages.push(canvas);
  }

  return pages;
}
