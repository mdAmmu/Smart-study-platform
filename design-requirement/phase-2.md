PHASE 2 — Canvas & Layer System
Goal

Build the core editor engine.

Everything in the editor will be controlled by Layers.

Phase Outcome

After this phase users can:

open editor

add text

add image

move layers

resize layers

delete layers

Directory Structure
server/core
│
├── canvas
│   ├── canvasEngine.ts
│   └── renderer.ts
│
├── layers
│   ├── layerManager.ts
│   └── layerTypes.ts
│
└── editor
    └── editorService.ts
Layer Data Model

All objects inside editor follow this structure.

{
 id: "layer_1",
 type: "text",
 x: 100,
 y: 200,
 width: 300,
 height: 50,
 rotation: 0,
 content: "Hello",
 style: {
   fontSize: 24,
   color: "#000"
 }
}
Layer Types
text
image
shape
background
group
Layer Manager Responsibilities
addLayer()
removeLayer()
updateLayer()
duplicateLayer()
reorderLayer()
groupLayers()
lockLayer()
Canvas State

Editor state stored as JSON.

Example

{
  layers: [],
  canvasSettings: {
    width: 1920,
    height: 1080
  }
}
Editor Flow
User Action
 ↓
Canvas Event
 ↓
Layer Manager
 ↓
State Update
 ↓
Canvas Re-render
Frontend Library
Fabric.js