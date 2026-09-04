import React from 'react';
import type { ShapeItem } from '@ai/shared-types';
export interface ShapeConfig {
    id: string;
    name: string;
    shapeType: string;
    viewBox: string;
    render: (color: string) => React.ReactNode;
    svgDataUri: (color?: string) => string;
    pathD?: string;
}
export declare const SHAPE_DEFINITIONS: ShapeConfig[];
export declare const DEFAULT_SHAPES: ShapeItem[];
export declare const getShapeDefinition: (shapeKeyOrName?: string, fallbackName?: string) => ShapeConfig;
export declare const renderShapeSvg: (shapeKeyOrName: string | undefined, color?: string, fallbackName?: string) => React.JSX.Element;
//# sourceMappingURL=shapesData.d.ts.map