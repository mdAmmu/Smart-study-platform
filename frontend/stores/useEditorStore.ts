import { create } from 'zustand';
import { editorService, createInitialState } from '@/core/editor/editorService';
import type { Layer, CanvasSettings, Page } from '@/core/layers/layerTypes';
import { layerManager } from '@/core/layers/layerManager';
import { historyManager } from '@/core/history/historyManager';
import { AddLayerCommand, DeleteLayerCommand, UpdateLayerCommand, ReorderLayerCommand, ResizeCanvasCommand, DeleteLayersCommand, ClearCanvasCommand } from '@/core/history/commandSystem';

interface EditorState {
  pages: Page[];
  activePageIndex: number;
  canvasSettings: CanvasSettings;
  selectedLayerId: string | null;
  setState: (state: { pages: Page[]; canvasSettings: CanvasSettings }) => void;
  setActivePage: (index: number) => void;
  addText: (content?: string, x?: number, y?: number) => void;
  addImage: (url: string, x?: number, y?: number, width?: number, height?: number) => void;
  addShape: (shape: 'rect', x?: number, y?: number, width?: number, height?: number) => void;
  removeLayer: (id: string) => void;
  removeLayers: (ids: string[]) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  duplicateLayer: (id: string) => void;
  moveLayer: (id: string, direction: 'up' | 'down') => void;
  setCanvasSize: (width: number, height: number) => void;
  setSelectedLayerId: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clearCanvas: () => void;
  setPages: (pages: Page[]) => void;
  reset: () => void;
}

const initialState = createInitialState();

export const useEditorStore = create<EditorState>((set, get) => ({
  pages: initialState.pages,
  activePageIndex: 0,
  canvasSettings: initialState.canvasSettings,
  selectedLayerId: null,

  setState: (state) => set({ pages: state.pages, canvasSettings: state.canvasSettings }),

  setActivePage: (index) => set({ activePageIndex: index, selectedLayerId: null }),

  addText: (content = 'Text', x = 100, y = 100) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    
    // Create a temporary state for the editorService
    const tempState = editorService.addText({ layers: activePage.layers, canvasSettings: get().canvasSettings }, content, x, y);
    const newLayer = tempState.layers[tempState.layers.length - 1];
    
    const command = new AddLayerCommand(
      newLayer,
      (layer) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: [...p.layers, layer] } : p)
      })),
      (id) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: p.layers.filter(l => l.id !== id) } : p)
      }))
    );
    historyManager.execute(command);
  },

  addImage: (url, x = 100, y = 100, width = 200, height = 200) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const tempState = editorService.addImage({ layers: activePage.layers, canvasSettings: get().canvasSettings }, url, x, y, width, height);
    const newLayer = tempState.layers[tempState.layers.length - 1];

    const command = new AddLayerCommand(
      newLayer,
      (layer) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: [...p.layers, layer] } : p)
      })),
      (id) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: p.layers.filter(l => l.id !== id) } : p)
      }))
    );
    historyManager.execute(command);
  },

  addShape: (shape = 'rect', x = 100, y = 100, width = 100, height = 100) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const tempState = editorService.addShape({ layers: activePage.layers, canvasSettings: get().canvasSettings }, shape, x, y, width, height);
    const newLayer = tempState.layers[tempState.layers.length - 1];

    const command = new AddLayerCommand(
      newLayer,
      (layer) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: [...p.layers, layer] } : p)
      })),
      (id) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: p.layers.filter(l => l.id !== id) } : p)
      }))
    );
    historyManager.execute(command);
  },

  removeLayer: (id) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const layer = activePage.layers.find(l => l.id === id);
    if (!layer) return;

    const command = new DeleteLayerCommand(
      layer,
      (id) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: p.layers.filter(l => l.id !== id) } : p)
      })),
      (layer) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: [...p.layers, layer] } : p)
      }))
    );
    historyManager.execute(command);
  },

  removeLayers: (ids) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const layersToRemove = activePage.layers.filter(l => ids.includes(l.id));
    if (layersToRemove.length === 0) return;

    const command = new DeleteLayersCommand(
      layersToRemove,
      (ids) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: p.layers.filter(l => !ids.includes(l.id)) } : p)
      })),
      (layers) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: [...p.layers, ...layers] } : p)
      }))
    );
    historyManager.execute(command);
  },

  updateLayer: (id, updates) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const layer = activePage.layers.find(l => l.id === id);
    if (!layer) return;

    const before = { ...layer };
    const command = new UpdateLayerCommand(
      id,
      before,
      updates,
      (id, ups) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? {
          ...p,
          layers: p.layers.map(l => l.id === id ? ({ ...l, ...ups } as Layer) : l)
        } : p)
      }))
    );
    historyManager.execute(command);
  },

  duplicateLayer: (id) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const tempState = editorService.duplicateLayer({ layers: activePage.layers, canvasSettings: get().canvasSettings }, id);
    const newLayer = tempState.layers[tempState.layers.length - 1];

    const command = new AddLayerCommand(
      newLayer,
      (layer) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: [...p.layers, layer] } : p)
      })),
      (id) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: p.layers.filter(l => l.id !== id) } : p)
      }))
    );
    historyManager.execute(command);
  },

  moveLayer: (id, direction) => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const layers = activePage.layers;
    const fromIndex = layers.findIndex(l => l.id === id);
    const tempState = editorService.moveLayer({ layers: activePage.layers, canvasSettings: get().canvasSettings }, id, direction);
    const toIndex = tempState.layers.findIndex(l => l.id === id);

    if (fromIndex !== toIndex) {
      const command = new ReorderLayerCommand(
        id,
        fromIndex,
        toIndex,
        (id, index) => set((s) => ({
          pages: s.pages.map((p, i) => i === s.activePageIndex ? {
            ...p,
            layers: layerManager.reorderLayer(p.layers, id, index)
          } : p)
        }))
      );
      historyManager.execute(command);
    }
  },

  setCanvasSize: (width, height) => {
    const before = { ...get().canvasSettings };
    const command = new ResizeCanvasCommand(
      before,
      { width, height },
      (w, h) => set((s) => ({ canvasSettings: { ...s.canvasSettings, width: w, height: h } }))
    );
    historyManager.execute(command);
  },

  setSelectedLayerId: (id) => set({ selectedLayerId: id }),

  undo: () => {
    historyManager.undo();
    set({ selectedLayerId: null });
  },

  redo: () => {
    historyManager.redo();
    set({ selectedLayerId: null });
  },

  canUndo: () => historyManager.canUndo(),
  canRedo: () => historyManager.canRedo(),

  clearCanvas: () => {
    const { pages, activePageIndex } = get();
    const activePage = pages[activePageIndex];
    const layers = activePage.layers;
    if (layers.length === 0) return;

    const command = new ClearCanvasCommand(
      layers,
      (layers) => set((s) => ({
        pages: s.pages.map((p, i) => i === s.activePageIndex ? { ...p, layers: [], selectedLayerId: null } : p)
      }))
    );
    historyManager.execute(command);
  },

  setPages: (pages) => set({ pages, activePageIndex: 0, selectedLayerId: null }),

  reset: () => {
    historyManager.clear();
    set({ ...createInitialState(), selectedLayerId: null });
  },
}));
