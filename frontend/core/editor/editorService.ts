/**
 * Editor service — orchestrates layer manager and canvas state.
 * Used by the editor UI and store to perform actions.
 */

import { layerManager } from '../layers/layerManager';
import type { Layer, CanvasState, CanvasSettings, Page } from '../layers/layerTypes';
import { DEFAULT_CANVAS_SETTINGS } from '../layers/layerTypes';

export interface EditorServiceState {
  pages: Page[];
  activePageIndex: number;
  canvasSettings: CanvasSettings;
}

export function createInitialState(overrides?: Partial<CanvasSettings>): EditorServiceState {
  return {
    pages: [{ id: 'page-1', layers: [] }],
    activePageIndex: 0,
    canvasSettings: { ...DEFAULT_CANVAS_SETTINGS, ...overrides },
  };
}

export function getCanvasState(state: EditorServiceState): CanvasState {
  return {
    pages: state.pages,
    canvasSettings: state.canvasSettings,
  };
}

export const editorService = {
  addText(state: { layers: Layer[], canvasSettings: CanvasSettings }, content: string, x = 100, y = 100): { layers: Layer[], canvasSettings: CanvasSettings } {
    const width = content.length > 200 ? 400 : 200;
    return {
      ...state,
      layers: layerManager.addLayer(state.layers, {
        type: 'text',
        content: content || 'Text',
        x,
        y,
        width,
        height: 40, // Default height for text
        rotation: 0,
        style: { fontSize: 24, color: '#000000' },
      }),
    };
  },

  addImage(state: { layers: Layer[], canvasSettings: CanvasSettings }, url: string, x = 100, y = 100, width = 200, height = 200): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.addImage(state.layers, {
        url,
        x,
        y,
        width,
        height,
      }),
    };
  },

  addShape(state: { layers: Layer[], canvasSettings: CanvasSettings }, shape: 'rect', x = 100, y = 100, width = 100, height = 100): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.addLayer(state.layers, {
        type: 'shape',
        content: shape,
        x,
        y,
        width,
        height,
        rotation: 0,
        style: { backgroundColor: '#cccccc' },
      }),
    };
  },

  removeLayer(state: { layers: Layer[], canvasSettings: CanvasSettings }, id: string): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.removeLayer(state.layers, id),
    };
  },

  updateLayer(state: { layers: Layer[], canvasSettings: CanvasSettings }, id: string, updates: Partial<Layer>): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.updateLayer(state.layers, id, updates),
    };
  },

  duplicateLayer(state: { layers: Layer[], canvasSettings: CanvasSettings }, id: string): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.duplicateLayer(state.layers, id),
    };
  },

  reorderLayer(state: { layers: Layer[], canvasSettings: CanvasSettings }, id: string, index: number): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.reorderLayer(state.layers, id, index),
    };
  },

  moveLayer(state: { layers: Layer[], canvasSettings: CanvasSettings }, id: string, direction: 'up' | 'down'): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.moveLayer(state.layers, id, direction),
    };
  },

  groupLayers(state: { layers: Layer[], canvasSettings: CanvasSettings }, ids: string[]): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.groupLayers(state.layers, ids),
    };
  },

  lockLayer(state: { layers: Layer[], canvasSettings: CanvasSettings }, id: string, locked: boolean): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      layers: layerManager.lockLayer(state.layers, id, locked),
    };
  },

  setCanvasSize(state: { layers: Layer[], canvasSettings: CanvasSettings }, width: number, height: number): { layers: Layer[], canvasSettings: CanvasSettings } {
    return {
      ...state,
      canvasSettings: { ...state.canvasSettings, width, height },
    };
  },
};
