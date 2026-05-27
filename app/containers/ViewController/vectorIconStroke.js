export const VECTOR_ICON_VIEWBOX = 256;
export const VECTOR_ICON_STROKE_WIDTH = 16;

export function vectorStrokeProps(color) {
  return {
    fill: 'none',
    stroke: color,
    strokeWidth: VECTOR_ICON_STROKE_WIDTH,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
}
