/**
 * Syncs canvas state (layers) to Fabric.js canvas.
 * Used after state updates to re-render the canvas.
 */

import type { CanvasState, Layer, TextLayer, ImageLayer } from '../layers/layerTypes';

export type FabricCanvas = import('fabric').Canvas;
export type FabricObject = import('fabric').FabricObject;

export async function renderPageState(
  fabricCanvas: FabricCanvas,
  page: import('../layers/layerTypes').Page,
  settings: import('../layers/layerTypes').CanvasSettings
): Promise<void> {
  const { IText, FabricImage } = await import('fabric');
  
  fabricCanvas.clear();
  
  fabricCanvas.setDimensions({
    width: settings.width,
    height: settings.height,
  });

  // Set background if present
  if (page.background) {
    console.log(`Rendering background for page... (Length: ${page.background.length})`);
    try {
      const bgImg = await FabricImage.fromURL(page.background);
      bgImg.set({
        selectable: false,
        evented: false,
        originX: 'left',
        originY: 'top',
        left: 0,
        top: 0
      });
      bgImg.scaleToWidth(settings.width);
      fabricCanvas.backgroundImage = bgImg as any;
    } catch (err) {
      console.error('Failed to load page background:', err);
    }
  }

  for (const layer of page.layers) {
    if (layer.type === 'group') continue;
    const obj = await layerToFabricObject(layer, { IText, FabricImage });
    if (obj) {
      (obj as FabricObject & { data?: { layerId?: string } }).data = { layerId: layer.id };
      fabricCanvas.add(obj);
    }
  }
  
  fabricCanvas.renderAll();
}

async function layerToFabricObject(
  layer: Layer,
  fabric: { IText: typeof import('fabric').IText; FabricImage: typeof import('fabric').FabricImage }
): Promise<FabricObject | null> {
  const { IText, FabricImage } = fabric;
  const common = {
    left: layer.x,
    top: layer.y,
    angle: layer.rotation,
    selectable: !layer.locked,
    hasControls: !layer.locked,
    lockMovementX: !!layer.locked,
    lockMovementY: !!layer.locked,
    originX: 'left' as const,
    originY: 'top' as const,
  };

  if (layer.type === 'text') {
    const l = layer as TextLayer;
    const fontSize = l.style?.fontSize ?? 24;
    const color = l.style?.color ?? '#000000';
    const { Textbox } = await import('fabric');
    return new Textbox(l.content, {
      ...common,
      fontSize,
      fill: color,
      width: l.width || 200,
      fontFamily: l.style?.fontFamily ?? 'Arial',
      fontWeight: (l.style?.fontWeight as 'normal' | 'bold') ?? 'normal',
    }) as unknown as FabricObject;
  }

  if (layer.type === 'image') {
    const l = layer as ImageLayer;
    try {
      const img = await FabricImage.fromURL(l.content);
      img.set({
        ...common,
      });
      if (l.width && l.height) {
        img.scaleToWidth(l.width);
        img.scaleToHeight(l.height);
      }
      return img as unknown as FabricObject;
    } catch (err) {
      console.warn('Failed to load image layer:', l.content?.slice(0, 50), err);
      return null;
    }
  }

  if (layer.type === 'shape') {
    const { Rect } = await import('fabric');
    const sl = layer as import('../layers/layerTypes').ShapeLayer;
    const rect = new Rect({
      ...common,
      width: layer.width,
      height: layer.height,
      fill: sl.style?.backgroundColor ?? '#cccccc',
      stroke: sl.style?.stroke,
      strokeWidth: sl.style?.strokeWidth ?? 0,
    });
    return rect as unknown as FabricObject;
  }

  return null;
}

export function getLayerIdFromFabricObject(obj: FabricObject): string | undefined {
  const data = (obj as FabricObject & { data?: { layerId?: string } }).data;
  return data?.layerId;
}
