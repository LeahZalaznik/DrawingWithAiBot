import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Rect, Circle, Line } from 'react-konva';
import { DrawingCommand } from '../../Types/DrawingCommand';
type ShapeItemProps = {
  shape: DrawingCommand;
};

export const ShapeItem = ({ shape }: ShapeItemProps) => {
  if (shape.type === 'delete') return null;

  switch (shape.type) {
    case 'rect':
      return (
        <Rect
          key={shape.id}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          fill={shape.fill}
          draggable
        />
      );
    case 'circle':
      return (
        <Circle
          key={shape.id}
          x={shape.x}
          y={shape.y}
          radius={shape.radius}
          fill={shape.fill}
          draggable
        />
      );
    case 'line':
      return (
        <Line
          key={shape.id}
          points={[shape.x1!, shape.y1!, shape.x2!, shape.y2!]}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
        />
      );
    default:
      return null;
  }
};