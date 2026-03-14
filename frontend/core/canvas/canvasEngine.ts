/**
 * Fabric.js canvas creation and event wiring.
 * User action → Canvas event → Layer manager (via callback) → State update → Re-render.
 */

import type { CanvasState, Layer } from '../layers/layerTypes';
import { renderPageState } from './renderer';
import { getLayerIdFromFabricObject } from './renderer';

export type FabricCanvas = import('fabric').Canvas;

export interface CanvasEngineCallbacks {
  onObjectModified: (layerId: string, updates: Partial<Layer>) => void;
  getState: () => CanvasState;
}

let fabricCanvas: FabricCanvas | null = null;

export async function createCanvas(
  element: HTMLCanvasElement,
  options: { width: number; height: number }
): Promise<FabricCanvas> {
  const { Canvas } = await import('fabric');
  fabricCanvas = new Canvas(element, {
    width: options.width,
    height: options.height,
    selection: true,
  });
  return fabricCanvas;
}

export function getCanvas(): FabricCanvas | null {
  return fabricCanvas;
}

export function disposeCanvas(): void {
  if (fabricCanvas) {
    fabricCanvas.dispose();
    fabricCanvas = null;
  }
}

export function attachCanvasEvents(
  canvas: FabricCanvas,
  callbacks: CanvasEngineCallbacks
): () => void {
  const onModified = () => {
    const active = canvas.getActiveObject();
    if (!active) return;
    const layerId = getLayerIdFromFabricObject(active as import('fabric').FabricObject);
    if (!layerId) return;
    const left = (active as { left?: number }).left ?? 0;
    const top = (active as { top?: number }).top ?? 0;
    const width = (active as { width?: number; scaleX?: number }).width ?? 0;
    const scaleX = (active as { scaleX?: number }).scaleX ?? 1;
    const scaleY = (active as { scaleY?: number }).scaleY ?? 1;
    const angle = (active as { angle?: number }).angle ?? 0;
    const w = typeof width === 'number' ? width * scaleX : 0;
    const h = (active as { height?: number }).height ?? 0;
    const height = typeof h === 'number' ? h * scaleY : 0;
    callbacks.onObjectModified(layerId, {
      x: left,
      y: top,
      width: w,
      height,
      rotation: angle,
    });
  };

  canvas.on('object:modified', onModified);
  return () => {
    canvas.off('object:modified', onModified);
  };
}

export async function renderState(canvas: FabricCanvas, page: import('../layers/layerTypes').Page, settings: import('../layers/layerTypes').CanvasSettings): Promise<void> {
  const { renderPageState } = await import('./renderer');
  await renderPageState(canvas, page, settings);
}
