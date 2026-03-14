import { PDFDocument } from 'pdf-lib';

export async function exportToPDF(canvases: HTMLCanvasElement[]): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();

  for (const canvas of canvases) {
    // Current state of the canvas
    const dataUrl = canvas.toDataURL('image/png');
    const imageBytes = await fetch(dataUrl).then(res => res.arrayBuffer());
    
    // Embed the image
    const image = await pdfDoc.embedPng(imageBytes);
    const { width, height } = image.scale(1); 

    const page = pdfDoc.addPage([width, height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes.buffer], { type: 'application/pdf' });
}
