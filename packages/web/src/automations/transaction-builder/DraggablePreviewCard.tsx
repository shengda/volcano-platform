import { cn } from "../../lib/utils";
import React, { useRef } from "react";
import { useDrag, useDrop } from "react-dnd";

type Props = {
  className?: string;
  draggable?: boolean;
  dragType: string;
  id: string;
  viewOnly?: boolean;
  index: number;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  previewContent?: React.ReactNode;
  showPreview?: boolean;
};

/**
 * Provides built-in drag-n-drop to sort functionality
 * @param showPreview - Drag handled is only shown when this is true.
 * This is useful when you need to be sure that the drag handle is not shown, e.g. when editing a form
 * @param previewContent - Content to show when `showPreview` is true
 */
export const DraggablePreviewCard: React.FC<
  React.PropsWithChildren & Props
> = ({
  children,
  className,
  draggable = false,
  id,
  index,
  previewContent,
  showPreview,
  viewOnly,
  dragType,
  onMoveDown,
  onMoveUp,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const [{ isDragging }, drag, dragPreview] = useDrag({
    type: dragType,
    item: () => ({ id, index, dragType }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop(
    () => ({
      // by accepting only the same type (parent id), we ensure that drops are only allowed amongst sibling components
      accept: [dragType],
      hover: (item: { id: string; index: number }, monitor) => {
        if (!containerRef.current) return;
        const dragIndex = item.index;
        const hoverIndex = index;
        // dragged item is still in its own container, no need to do anything
        if (dragIndex === hoverIndex || item.id === id) return;

        // Strategy:
        // - if the dragged item is above the hovered item:
        //   clientOffset (hover position) must be greater than the mid point to move down
        // - if the dragged item is below the hovered item:
        //   clientOffset (hover position) must be less than the mid point to move up

        // find the height of the container
        const hoverBoundingRect = containerRef.current.getBoundingClientRect();

        // get the middle of the container
        const hoverMiddleY =
          (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

        // get hovering position
        const clientOffset = monitor.getClientOffset();
        if (!clientOffset) return;
        const hoverClientY = clientOffset.y - hoverBoundingRect.top;

        // dragged item is above hovered item
        // hover position has moved below mid of container height
        if (dragIndex < hoverIndex && hoverClientY > hoverMiddleY) {
          item.index = hoverIndex;
          return onMoveUp?.(id);
        }

        // dragged item is below hovered item
        // hover position has moved above mid of container height
        if (dragIndex > hoverIndex && hoverClientY < hoverMiddleY) {
          item.index = hoverIndex;
          return onMoveDown?.(id);
        }
      },
    }),
    [dragType, index, onMoveDown, onMoveUp],
  );

  if (!viewOnly) {
    drag(dragRef);
    drop(dragPreview(containerRef));
  }

  return (
    <div
      ref={containerRef}
      className={cn(className, { "opacity-20": isDragging })}
    >
      <div
        className={cn(
          "flex cursor-move items-center justify-center border-r border-primary px-2",
          { hidden: !draggable || !showPreview },
        )}
        ref={dragRef}
      >
        <div className="grid grid-cols-2 gap-0.5">
          <div className="h-[3px] w-[3px] rounded-full bg-neutral-500" />
          <div className="h-[3px] w-[3px] rounded-full bg-neutral-500" />
          <div className="h-[3px] w-[3px] rounded-full bg-neutral-500" />
          <div className="h-[3px] w-[3px] rounded-full bg-neutral-500" />
        </div>
      </div>
      {!showPreview ? children : previewContent}
    </div>
  );
};
