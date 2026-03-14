'use client';

import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '@/stores/useEditorStore';
import { renderState } from '@/core/canvas/canvasEngine';
import type { Page } from '@/core/layers/layerTypes';
import { Canvas as FabricCanvas } from 'fabric';

interface PageCanvasProps {
  page: Page;
  index: number;
}

export function PageCanvas({ page, index }: PageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const { canvasSettings, updateLayer } = useEditorStore();
  
  const DISPLAY_WIDTH = 960;
  const DISPLAY_HEIGHT = canvasSettings.width > 0 
    ? (canvasSettings.height / canvasSettings.width) * DISPLAY_WIDTH 
    : 1200; // Default high aspect ratio for empty state

  useEffect(() => {
    if (!canvasRef.current) return;
    console.log(`Initializing canvas for page ${index}...`, page.id);

    const initCanvas = async () => {
      const canvas = new FabricCanvas(canvasRef.current!, {
        width: canvasSettings.width,
        height: canvasSettings.height,
      });
      
      fabricRef.current = canvas;

      // Scaling for display
      const wrapper = canvas.getElement().parentElement;
      if (wrapper) {
        wrapper.style.width = `${DISPLAY_WIDTH}px`;
        wrapper.style.height = `${DISPLAY_HEIGHT}px`;
      }

      const lowerCanvas = canvas.lowerCanvasEl;
      const upperCanvas = canvas.upperCanvasEl;
      [lowerCanvas, upperCanvas].forEach(el => {
        el.style.width = '100%';
        el.style.height = '100%';
      });

      // Event listeners
      canvas.on('object:modified', () => {
        const active = canvas.getActiveObject();
        if (!active) return;
        const layerId = (active as any).data?.layerId;
        if (layerId) {
          updateLayer(layerId, {
            x: active.left,
            y: active.top,
            width: active.width! * active.scaleX!,
            height: active.height! * active.scaleY!,
            rotation: active.angle
          });
        }
      });

      await renderState(canvas, page, canvasSettings);
    };

    initCanvas();

    return () => {
      fabricRef.current?.dispose();
      fabricRef.current = null;
    };
  }, [canvasSettings.width, canvasSettings.height]);

  useEffect(() => {
    if (fabricRef.current) {
      renderState(fabricRef.current, page, canvasSettings);
    }
  }, [page, canvasSettings]);

  return (
    <div className="bg-white shadow-lg">
      <canvas ref={canvasRef} />
    </div>
  );
}
