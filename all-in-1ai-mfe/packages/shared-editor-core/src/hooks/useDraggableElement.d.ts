export interface DragPosition {
    x: number;
    y: number;
    width?: number;
    height?: number;
    rotation?: number;
}
export interface UseDraggableOptions {
    initialX?: number;
    initialY?: number;
    initialWidth?: number;
    initialHeight?: number;
    initialRotation?: number;
    zoom?: number;
    minWidth?: number;
    minHeight?: number;
    canvasBounds?: {
        width: number;
        height: number;
    };
    onUpdate?: (pos: DragPosition) => void;
}
export declare function useDraggableElement({ initialX, initialY, initialWidth, initialHeight, initialRotation, zoom, minWidth, minHeight, onUpdate, }?: UseDraggableOptions): {
    position: DragPosition;
    setPosition: import("react").Dispatch<import("react").SetStateAction<DragPosition>>;
    isDragging: boolean;
    isResizing: boolean;
    handleDragStart: (e: React.MouseEvent | React.TouchEvent, currentPos?: DragPosition) => void;
    handleResizeStart: (handle: string, e: React.MouseEvent | React.TouchEvent, currentPos?: DragPosition) => void;
};
//# sourceMappingURL=useDraggableElement.d.ts.map