/**
 * Layer manager — add, remove, update, duplicate, reorder, group, lock.
 */

import type { Layer } from './layerTypes';

function generateLayerId(): string {
  return `layer_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function cloneLayer(layer: Layer): Layer {
  return JSON.parse(JSON.stringify(layer));
}

export const layerManager = {
  addLayer(layers: Layer[], layer: Omit<Layer, 'id'> & { id?: string }): Layer[] {
    const id = layer.id || generateLayerId();
    const newLayer = { ...layer, id } as Layer;
    return [...layers, newLayer];
  },

  addImage(layers: Layer[], params: { url: string; x: number; y: number; width: number; height: number; id?: string }): Layer[] {
    const id = params.id || generateLayerId();
    const newLayer: Layer = {
      id,
      type: 'image',
      content: params.url,
      x: params.x,
      y: params.y,
      width: params.width,
      height: params.height,
      rotation: 0,
    };
    return [...layers, newLayer];
  },

  removeLayer(layers: Layer[], id: string): Layer[] {
    return layers.filter((l) => l.id !== id);
  },

  updateLayer(layers: Layer[], id: string, updates: Partial<Layer>): Layer[] {
    return layers.map((l) => (l.id === id ? { ...l, ...updates } : l)) as Layer[];
  },

  duplicateLayer(layers: Layer[], id: string): Layer[] {
    const layer = layers.find((l) => l.id === id);
    if (!layer) return layers;
    const copy = cloneLayer(layer);
    (copy as Layer & { id: string }).id = generateLayerId();
    copy.x += 20;
    copy.y += 20;
    return [...layers, copy];
  },

  reorderLayer(layers: Layer[], id: string, index: number): Layer[] {
    const i = layers.findIndex((l) => l.id === id);
    if (i === -1 || i === index) return layers;
    const out = layers.filter((l) => l.id !== id);
    out.splice(Math.max(0, index), 0, layers[i]);
    return out;
  },

  moveLayer(layers: Layer[], id: string, direction: 'up' | 'down'): Layer[] {
    const i = layers.findIndex((l) => l.id === id);
    if (i === -1) return layers;
    const newIndex = direction === 'up' ? Math.min(layers.length - 1, i + 1) : Math.max(0, i - 1);
    return this.reorderLayer(layers, id, newIndex);
  },

  groupLayers(layers: Layer[], ids: string[]): Layer[] {
    if (ids.length < 2) return layers;
    const selected = layers.filter((l) => ids.includes(l.id));
    const minX = Math.min(...selected.map((l) => l.x));
    const minY = Math.min(...selected.map((l) => l.y));
    const maxX = Math.max(...selected.map((l) => l.x + l.width));
    const maxY = Math.max(...selected.map((l) => l.y + l.height));
    const groupId = generateLayerId();
    const groupLayer: Layer = {
      id: groupId,
      type: 'group',
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      rotation: 0,
      content: ids,
    } as Layer;
    const withoutSelected = layers.filter((l) => !ids.includes(l.id));
    return [...withoutSelected, groupLayer];
  },

  lockLayer(layers: Layer[], id: string, locked: boolean): Layer[] {
    return this.updateLayer(layers, id, { locked });
  },

  getLayer(layers: Layer[], id: string): Layer | undefined {
    return layers.find((l) => l.id === id);
  },
};
