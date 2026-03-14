PHASE 1 — Project Foundation
Goal

Create the backend foundation and project structure so future phases plug into it cleanly.

Phase Outcome

After this phase:

Project structure exists

Backend server runs

Database connected

Projects can be created

Files can be uploaded

File type detection works

UI can remain very simple.

Directory Structure
ai-editor
│
├── apps
│   └── web
│       ├── app
│       │   ├── editor
│       │   └── upload
│       └── components
│
├── server
│
│   ├── api
│   │   ├── upload
│   │   │   └── route.ts
│   │   └── project
│   │       └── route.ts
│   │
│   ├── services
│   │   ├── uploadService.ts
│   │   └── projectService.ts
│   │
│   ├── utils
│   │   ├── fileDetector.ts
│   │   └── logger.ts
│   │
│   ├── database
│   │   ├── client.ts
│   │   └── schema.ts
│   │
│   └── config
│       └── storage.ts
Backend Flow
User Upload File
       │
       ▼
Upload API
       │
       ▼
Upload Service
       │
       ▼
File Detector
       │
       ▼
Save File
       │
       ▼
Return File Metadata
API Endpoints
Create Project
POST /api/project

Request

{
  name: "My Design"
}

Response

{
  projectId: "proj_123"
}
Upload File
POST /api/upload

Flow

Upload → detect type → save → return metadata
Database Schema
Project
id
name
userId
createdAt
updatedAt
Files
fileId
projectId
url
type
size
createdAt
Tools

Backend

Node.js
Next.js API routes
Prisma
PostgreSQL

Storage

AWS S3
Cloudinary
UploadThing