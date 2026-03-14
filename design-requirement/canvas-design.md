PDF Editor Implementation Plan
Goal

Open a PDF and render it exactly on canvas, allow editing, then export back to PDF.

Stack:

PDF.js   → render PDF pages
Fabric.js → editing layer
PDF-lib  → export edited PDF
1. Remove Old PDF Handling

Delete any previous logic that:

❌ converts PDF → images manually
❌ uses canvas without PDF parsing
❌ loads PDF as <img>
❌ tries to edit raw PDF bytes

Remove files if present:

/utils/pdfParser.ts
/services/pdfImageRenderer.ts

Keep only:

EditorCanvas.tsx
editorService.ts
layerManager.ts
2. Install Required Libraries
npm install pdfjs-dist fabric pdf-lib
3. Create PDF Renderer Service

Create:

src/services/pdfRenderer.ts
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export async function renderPDF(file: File) {
  const arrayBuffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);

    const viewport = page.getViewport({ scale: 1.5 });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport
    }).promise;

    pages.push(canvas);
  }

  return pages;
}

Purpose:

PDF → Canvas pages
4. Modify EditorCanvas

File:

EditorCanvas.tsx

Import:

import { renderPDF } from "@/services/pdfRenderer";

Load PDF:

async function openPDF(file: File) {
  const pages = await renderPDF(file);

  pages.forEach((pageCanvas) => {
    const img = new fabric.Image(pageCanvas);

    canvas.add(img);
  });

  canvas.renderAll();
}

Now the PDF page appears inside Fabric canvas.

5. Enable Editing Layer

Fabric allows adding objects:

Text
Images
Shapes
AI generated content

Example:

const text = new fabric.Textbox("Edit text", {
  left: 100,
  top: 100,
  fontSize: 20
});

canvas.add(text);

This lets the user edit on top of the PDF.

6. Multi-Page Support

Instead of one canvas, create one canvas per page.

Structure:

Editor
 ├── PageCanvas1
 ├── PageCanvas2
 ├── PageCanvas3

Example:

pages.map((page, index) => (
  <canvas id={`page-${index}`} />
))

Each page gets its own Fabric instance.

7. Export Edited PDF

Create:

src/services/pdfExporter.ts

Using PDF-Lib

import { PDFDocument } from "pdf-lib";

export async function exportPDF(canvases: HTMLCanvasElement[]) {
  const pdfDoc = await PDFDocument.create();

  for (const canvas of canvases) {
    const img = canvas.toDataURL("image/png");

    const page = pdfDoc.addPage([canvas.width, canvas.height]);

    const png = await pdfDoc.embedPng(img);

    page.drawImage(png, {
      x: 0,
      y: 0,
      width: canvas.width,
      height: canvas.height
    });
  }

  return await pdfDoc.save();
}
8. Save Button Flow
User edits canvas
      ↓
Collect page canvases
      ↓
exportPDF()
      ↓
Download file

Example:

const pdfBytes = await exportPDF(allCanvasPages);

const blob = new Blob([pdfBytes], { type: "application/pdf" });

download(blob);
9. Final Architecture
Upload PDF
     │
     ▼
PDF.js
     │
     ▼
Canvas Rendering
     │
     ▼
Fabric.js Editing
     │
     ▼
User Changes
     │
     ▼
PDF-lib Export
10. Folder Structure
src
 ├── services
 │   ├── pdfRenderer.ts
 │   ├── pdfExporter.ts
 │
 ├── components
 │   ├── EditorCanvas.tsx
 │
 ├── layers
 │   ├── layerManager.ts
11. Performance for 50 Pages

Important optimizations:

✔ Lazy load pages
✔ Render visible pages only
✔ Use scale 1.2–1.5
✔ Virtualize page list