# Phase 2 — Run list & test guide

Use this list to review and test the Canvas & Layer System implementation.

---

## 1. Start the app

```bash
cd frontend
npm run dev
```

Wait until you see: `Ready on http://localhost:3000`.

---

## 2. Open the editor

1. Go to **http://localhost:3000**
2. Click **Editor** (or open **http://localhost:3000/editor**)

You should see:
- A header with **Add text**, **Add image**, **Delete selected**, and links to Home / Upload
- A white canvas area (scaled to fit the page)
- Short instructions under the toolbar

---

## 3. Add text

1. Click **Add text**
2. A text layer with “Hello” should appear on the canvas (around 150, 150)
3. Click the text to select it (handles/corners appear)
4. **Move**: drag the text to another position
5. **Resize**: drag a corner handle to change size
6. Confirm the text stays where you put it after moving/resizing

---

## 4. Add image

1. Click **Add image**
2. In the file picker, choose an image (e.g. PNG, JPEG) from your computer
3. The image should appear on the canvas
4. Click the image to select it
5. **Move**: drag to reposition
6. **Resize**: use corner handles to resize
7. Confirm the image moves and resizes correctly

---

## 5. Move layers

1. With at least one text and one image on the canvas:
2. Click a layer to select it
3. Drag it to a new position
4. Click elsewhere on the canvas to deselect, then select again and move again
5. Confirm both text and image layers can be moved and keep their new positions

---

## 6. Resize layers

1. Select a text layer → drag a corner handle → confirm it resizes
2. Select the image layer → drag a corner handle → confirm it resizes
3. Confirm the canvas doesn’t break and layers stay visible

---

## 7. Delete layers

**Using the button**

1. Select a layer (text or image)
2. Click **Delete selected**
3. That layer should disappear from the canvas

**Using the keyboard**

1. Select another layer
2. Press **Delete** or **Backspace**
3. That layer should disappear

Confirm that only the selected layer is removed and the rest of the canvas is unchanged.

---

## 8. Quick regression

- Add text → move → resize → delete
- Add image → move → resize → delete
- Add multiple text and image layers, move/resize/delete a few, confirm no errors in the console and no blank canvas

---

## 9. Where the code lives (for review)

| What | Where |
|------|--------|
| Layer types & canvas state | `frontend/core/layers/layerTypes.ts` |
| Layer manager (add/remove/update/duplicate/reorder/group/lock) | `frontend/core/layers/layerManager.ts` |
| Sync state → Fabric canvas | `frontend/core/canvas/renderer.ts` |
| Create canvas & object:modified → state | `frontend/core/canvas/canvasEngine.ts` |
| Editor actions (addText, addImage, etc.) | `frontend/core/editor/editorService.ts` |
| Zustand editor state | `frontend/stores/useEditorStore.ts` |
| Editor UI & toolbar | `frontend/app/editor/page.tsx` |
| Canvas component (mount Fabric, render, Delete key) | `frontend/components/editor/EditorCanvas.tsx` |

---

## 10. If something fails

- **Canvas is blank**: Check the browser console for errors (e.g. Fabric or image load).
- **Add image does nothing**: Ensure you picked a valid image file; check console for CORS or load errors (e.g. blob URL).
- **Move/resize not reflected**: Select the object and move/resize again; state is updated on `object:modified` (e.g. after you release the mouse).
- **Delete does nothing**: Make sure an object is selected (handles visible) before clicking Delete or pressing the key.

Once all items above pass, Phase 2 is good to go.
