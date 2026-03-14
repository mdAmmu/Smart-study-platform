/**
 * Layer data model — all objects in the editor follow this structure.
 */

export type LayerType = 'text' | 'image' | 'shape' | 'background' | 'group';

export interface LayerStyle {
  fontSize?: number;
  color?: string;
  fontWeight?: string;
  fontFamily?: string;
  backgroundColor?: string;
  stroke?: string;
  strokeWidth?: number;
  autoHeight?: boolean;
}

export interface BaseLayer {
  id: string;
  type: LayerType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  locked?: boolean;
  style?: LayerStyle;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  content: string;
  style?: LayerStyle & { fontSize?: number; color?: string; fontWeight?: string; fontFamily?: string };
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  content: string;
}

export interface ShapeLayer extends BaseLayer {
  type: 'shape';
  content: string;
  style?: LayerStyle & { backgroundColor?: string; stroke?: string; strokeWidth?: number };
}

export interface BackgroundLayer extends BaseLayer {
  type: 'background';
  content: string;
}

export interface GroupLayer extends BaseLayer {
  type: 'group';
  content: string[];
}

export type Layer = TextLayer | ImageLayer | ShapeLayer | BackgroundLayer | GroupLayer;

export interface Page {
  id: string;
  layers: Layer[];
  background?: string; // Data URL of the PDF page renderer
}

export interface CanvasSettings {
  width: number;
  height: number;
}

export interface CanvasState {
  pages: Page[];
  canvasSettings: CanvasSettings;
}

export const DEFAULT_CANVAS_SETTINGS: CanvasSettings = {
  width: 1920,
  height: 1080,
};
