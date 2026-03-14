PHASE 3 — History System (Undo / Redo)
Goal

Add editor history to prevent user mistakes.

Directory
server/core/history
│
├── historyManager.ts
└── commandSystem.ts
Data Structure
undoStack
redoStack
Example History
State1
State2
State3
State4

Undo

State4 → State3

Redo

State3 → State4
Command System

Instead of saving full states, record commands.

Example

ADD_LAYER
DELETE_LAYER
MOVE_LAYER
UPDATE_TEXT

Command Example

{
 type: "MOVE_LAYER",
 layerId: "layer_2",
 x: 400,
 y: 200
}
