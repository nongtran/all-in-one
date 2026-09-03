import React from 'react';
export interface TransformableElementProps {
    id: string;
    isSelected: boolean;
    isEditing?: boolean;
    x: number;
    y: number;
    width?: number;
    height?: number;
    rotation?: number;
    zoom?: number;
    minWidth?: number;
    minHeight?: number;
    accentColor?: string;
    onSelect?: (id: string, e: React.MouseEvent) => void;
    onDoubleClick?: (id: string, e: React.MouseEvent) => void;
    onChange?: (id: string, updates: {
        x: number;
        y: number;
        width?: number;
        height?: number;
        rotation?: number;
    }) => void;
    onDelete?: (id: string) => void;
    onDuplicate?: (id: string) => void;
    onBringToFront?: (id: string) => void;
    onSendToBack?: (id: string) => void;
    onBringForward?: (id: string) => void;
    onSendBackward?: (id: string) => void;
    children: React.ReactNode;
}
export declare const TransformableElement: React.FC<TransformableElementProps>;
//# sourceMappingURL=TransformableElement.d.ts.map