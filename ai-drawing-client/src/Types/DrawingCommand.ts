export type DrawingCommand = {
  id: string; 
  type: 'circle' | 'rect' | 'line' | 'delete';
  x?: number;
  y?: number;
  radius?: number;
  width?: number;
  height?: number;
  fill?: string;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  stroke?: string;
  strokeWidth?: number;
  name?: string; 
};
 