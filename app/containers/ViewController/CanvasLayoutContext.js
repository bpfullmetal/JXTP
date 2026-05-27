import React, { createContext, useContext } from 'react';

import { computePreviewSize, DEFAULT_CANVAS_ASPECT } from './previewLayout';

const defaultLayout = computePreviewSize(DEFAULT_CANVAS_ASPECT);

export const CanvasLayoutContext = createContext(defaultLayout);

export function useCanvasLayout() {
  return useContext(CanvasLayoutContext);
}

export function CanvasLayoutProvider({ value, children }) {
  return <CanvasLayoutContext.Provider value={value}>{children}</CanvasLayoutContext.Provider>;
}
