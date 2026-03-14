import type { Layer } from '../layers/layerTypes';

export interface Command {
  execute(): void;
  undo(): void;
  redo(): void;
}

export type CommandType = 'ADD_LAYER' | 'DELETE_LAYER' | 'UPDATE_LAYER' | 'REORDER_LAYER';

export class UpdateLayerCommand implements Command {
  constructor(
    private layerId: string,
    private before: Partial<Layer>,
    private after: Partial<Layer>,
    private updateLayer: (id: string, updates: Partial<Layer>) => void
  ) {}

  execute() {
    this.updateLayer(this.layerId, this.after);
  }

  undo() {
    this.updateLayer(this.layerId, this.before);
  }

  redo() {
    this.execute();
  }
}

export class AddLayerCommand implements Command {
  constructor(
    private layer: Layer,
    private addLayerFn: (layer: Layer) => void,
    private removeLayerFn: (id: string) => void
  ) {}

  execute() {
    this.addLayerFn(this.layer);
  }

  undo() {
    this.removeLayerFn(this.layer.id);
  }

  redo() {
    this.execute();
  }
}

export class DeleteLayerCommand implements Command {
  constructor(
    private layer: Layer,
    private removeLayerFn: (id: string) => void,
    private addLayerFn: (layer: Layer) => void
  ) {}

  execute() {
    this.removeLayerFn(this.layer.id);
  }

  undo() {
    this.addLayerFn(this.layer);
  }

  redo() {
    this.execute();
  }
}

export class ReorderLayerCommand implements Command {
  constructor(
    private layerId: string,
    private fromIndex: number,
    private toIndex: number,
    private reorderFn: (id: string, index: number) => void
  ) {}

  execute() {
    this.reorderFn(this.layerId, this.toIndex);
  }

  undo() {
    this.reorderFn(this.layerId, this.fromIndex);
  }

  redo() {
    this.execute();
  }
}

export class ResizeCanvasCommand implements Command {
  constructor(
    private before: { width: number; height: number },
    private after: { width: number; height: number },
    private resizeFn: (width: number, height: number) => void
  ) {}

  execute() {
    this.resizeFn(this.after.width, this.after.height);
  }

  undo() {
    this.resizeFn(this.before.width, this.before.height);
  }

  redo() {
    this.execute();
  }
}

export class DeleteLayersCommand implements Command {
  constructor(
    private layers: Layer[],
    private removeLayersFn: (ids: string[]) => void,
    private addLayersFn: (layers: Layer[]) => void
  ) {}

  execute() {
    this.removeLayersFn(this.layers.map(l => l.id));
  }

  undo() {
    this.addLayersFn(this.layers);
  }

  redo() {
    this.execute();
  }
}

export class ClearCanvasCommand implements Command {
  constructor(
    private layers: Layer[],
    private setLayersFn: (layers: Layer[]) => void
  ) {}

  execute() {
    this.setLayersFn([]);
  }

  undo() {
    this.setLayersFn(this.layers);
  }

  redo() {
    this.execute();
  }
}
