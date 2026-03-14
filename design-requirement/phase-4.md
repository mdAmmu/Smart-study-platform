PHASE 4 — File Parsing Engine
Goal

Convert files into editable layers.

Directory
server/core/parser
│
├── pdfParser.ts
├── imageParser.ts
├── docParser.ts
└── pptParser.ts
Flow
Upload File
      │
      ▼
Detect File Type
      │
      ▼
Parser Engine
      │
      ▼
Convert to Layers
      │
      ▼
Send to Editor
Example Output
{
 layers:[
   textLayer,
   imageLayer,
   shapeLayer
 ]
}
Libraries

PDF

pdfjs-dist
pdf-lib

Images

sharp

DOCX

mammoth

PPT

pptxgenjs