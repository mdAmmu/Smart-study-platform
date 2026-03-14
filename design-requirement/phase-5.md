PHASE 5 — AI Engine
Goal

Allow AI-generated content inside editor.

AI outputs will create new layers.

Directory
server/core/ai
│
├── textGenerator.ts
└── imageGenerator.ts
AI Features

Text

Generate slide content
Rewrite text
Summarize

Image

Generate illustration
Generate icons
Generate background

Possible models

OpenAI GPT

Google Gemini

AI Flow
User Prompt
    │
    ▼
AI Service
    │
    ▼
Generate Result
    │
    ▼
Convert to Layer
    │
    ▼
Insert into Canvas
PHASE 6 — Export Engine
Goal

Allow user to download final file.

Directory
server/core/export
│
└── exportEngine.ts
Export Flow
Canvas JSON
    │
    ▼
Render Canvas
    │
    ▼
Convert to Format
    │
    ▼
Download
Export Formats
PNG
JPG
PDF
PPT
Libraries
jsPDF
html-to-image
pptxgenjs
PHASE 7 — Real-Time Collaboration
Goal

Multiple users editing the same design.

Directory
server/core/collaboration
│
├── websocket.ts
└── crdt.ts
Architecture
User A
User B
User C
  │
  ▼
WebSocket Server
  │
  ▼
Shared Canvas State
Libraries
Socket.io
Yjs
Automerge
Event Flow
User Edit
 ↓
Create Command
 ↓
Send via WebSocket
 ↓
Server Broadcast
 ↓
Other Clients Update Canvas
Final Development Timeline
Phase 1 → Backend foundation
Phase 2 → Canvas + layer system
Phase 3 → History system
Phase 4 → File parsing
Phase 5 → AI integration
Phase 6 → Export system
Phase 7 → Real-time collaboration
Professional Engineering Rule

Always follow this flow:

UI
 ↓
API
 ↓
Service
 ↓
Core Engine
 ↓
Database

Never allow:

UI → Core Engine directly

That separation is what prevents crashes, unstable code, and technical debt.