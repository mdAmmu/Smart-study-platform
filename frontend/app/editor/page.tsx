'use client';

import { useRef, useEffect } from 'react';
import Link from 'next/link';
import { useEditorStore } from '@/stores/useEditorStore';
import { EditorCanvas } from '@/components/editor/EditorCanvas';
import { getCanvas } from '@/core/canvas/canvasEngine';
import { getLayerIdFromFabricObject } from '@/core/canvas/renderer';

export default function EditorPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { 
    pages,
    canvasSettings,
    addText, 
    addImage, 
    removeLayer,
    removeLayers,
    undo, 
    redo, 
    canUndo, 
    canRedo,
    clearCanvas
  } = useEditorStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isZ = e.key.toLowerCase() === 'z';
      const isMod = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;

      if (isMod && isZ) {
        if (isShift) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      }
      
      if (isMod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const handleAddText = () => {
    addText('Hello', 150, 150);
    console.log('Text added');
  };

  const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    addImage(url, 200, 150, 200, 150);
    e.target.value = '';
    console.log('Image added');
  };

  const handleDeleteSelected = () => {
    const canvas = getCanvas();
    if (!canvas) return;
    
    const active = canvas.getActiveObject();
    if (!active) return;

    // Check if it's a multiple selection (ActiveSelection/Group)
    if ((active as any)._objects) {
      const objects = (active as any).getObjects();
      const ids = objects
        .map((obj: any) => getLayerIdFromFabricObject(obj))
        .filter((id: string | undefined): id is string => !!id);
      
      if (ids.length > 0) {
        removeLayers(ids);
      }
    } else {
      // Single selection
      const layerId = getLayerIdFromFabricObject(active as import('fabric').FabricObject);
      if (layerId) removeLayer(layerId);
    }

    canvas.discardActiveObject();
    canvas.requestRenderAll();
  };

  const handleExportPDF = async () => {
    try {
      const pdfModule = await import('@/core/pdf/pdfExporter');
      const exportToPDF = pdfModule.exportToPDF;
      
      // We need to pass the canvases. Let's find them in the DOM.
      const canvasElements = Array.from(document.querySelectorAll('canvas'))
        .filter(el => !el.classList.contains('upper-canvas')) as HTMLCanvasElement[];
      
      if (canvasElements.length === 0) {
        alert('No pages to export.');
        return;
      }

      const pdfBlob = await exportToPDF(canvasElements);
      
      // Download the PDF
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'edited_document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export PDF');
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b bg-white px-4 py-3 flex items-center justify-between flex-wrap gap-2 shadow-sm sticky top-0 z-10">
        <h1 className="text-xl font-bold text-gray-800">Editor</h1>
        <nav className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 mr-4 border-r pr-4">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo()}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
              title="Undo (Ctrl+Z)"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo()}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
              title="Redo (Ctrl+Shift+Z / Ctrl+Y)"
            >
              Redo
            </button>
          </div>

          <div className="flex items-center gap-2 pr-4 border-r mr-2">
            <button
              type="button"
              onClick={handleAddText}
              className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-all font-medium shadow-sm active:transform active:scale-95"
            >
              Add text
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-all font-medium shadow-sm active:transform active:scale-95"
            >
              Add image
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAddImage}
          />
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportPDF}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700 transition-all font-bold shadow-md active:transform active:scale-95"
            >
              Export PDF
            </button>
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="px-3 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-all font-medium shadow-sm active:transform active:scale-95"
            >
              Delete selection
            </button>
            <button
              type="button"
              onClick={clearCanvas}
              className="px-3 py-1.5 border border-red-200 text-red-600 rounded text-sm hover:bg-red-50 transition-all font-medium"
            >
              Clear All
            </button>
          </div>

          <div className="flex items-center gap-1 ml-4 border-l pl-4">
            <Link
              href="/"
              className="px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded text-sm transition-all"
            >
              Home
            </Link>
            <Link
              href="/upload"
              className="px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded text-sm transition-all"
            >
              Upload
            </Link>
          </div>
        </nav>
      </header>
      <div className="flex-1 overflow-auto p-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <p className="text-sm text-gray-600 mb-4 bg-white p-3 rounded border border-gray-200 shadow-sm">
            <span className="font-semibold text-blue-600">Tip:</span> Add text or image, then drag to move and use corners to resize. Use <b>Undo/Redo</b> to revert changes.
          </p>
          <EditorCanvas />
        </div>
      </div>
    </main>
  );
}
