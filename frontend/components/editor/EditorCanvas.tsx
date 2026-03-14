'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useEditorStore } from '@/stores/useEditorStore';
import { PageCanvas } from './PageCanvas';

export function EditorCanvas() {
  const {
    pages,
    activePageIndex,
    setActivePage,
  } = useEditorStore();

  return (
    <div className="flex flex-col items-center bg-gray-200 p-8 rounded-lg min-h-[600px] overflow-y-auto max-h-[80vh] gap-8">
      {pages.map((page, index) => (
        <div 
          key={page.id} 
          onClick={() => setActivePage(index)}
          className={`relative border-4 transition-all ${activePageIndex === index ? 'border-blue-500 shadow-xl' : 'border-transparent'}`}
        >
          <PageCanvas page={page} index={index} />
          <div className="absolute -left-12 top-0 bg-white px-2 py-1 rounded shadow text-xs font-bold">
            P{index + 1}
          </div>
        </div>
      ))}
    </div>
  );
}
