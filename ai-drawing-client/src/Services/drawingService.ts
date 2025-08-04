import { DrawingCommand } from "../Types/DrawingCommand";

export function transformModelShapesToKonvaFormat(modelShapes: any[]): DrawingCommand[] {
  if (!Array.isArray(modelShapes)) return [];

  return modelShapes.map(shape => {
    const id = shape.id;
    if (!id && shape.type !== 'delete') return null;

    switch (shape.type) {
      case 'rect':
        return {
          id,
          type: 'rect',
          x: shape.x,
          y: shape.y,
          width: shape.width,
          height: shape.height,
          fill: shape.fill || 'black',
          name: shape.name
        };
      case 'circle':
        return {
          id,
          type: 'circle',
          x: shape.x,
          y: shape.y,
          radius: shape.radius,
          fill: shape.fill || 'black',
          name: shape.name
        };
      case 'line':
        return {
          id,
          type: 'line',
          x1: shape.x1,
          y1: shape.y1,
          x2: shape.x2,
          y2: shape.y2,
          stroke: shape.stroke || 'black',
          strokeWidth: shape.strokeWidth || 2,
          name: shape.name
        };
      case 'delete':
        return { id, type: 'delete' };
      default:
        console.warn("Unknown shape:", shape);
        return null;
    }
  }).filter(Boolean) as DrawingCommand[];
}
