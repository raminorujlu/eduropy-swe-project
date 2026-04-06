// src/components/editor/canvas/sortable-block.tsx

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCoursePageStore, type Block } from "@/stores/course-page-store";
import { TextComponent } from "@/components/editor/user/text/text";
import { ImageComponent } from "@/components/editor/user/image";
import { VideoComponent } from "@/components/editor/user/video";
import { YtComponent } from "@/components/editor/user/youtube-video";
import { CodeBlockComponent } from "@/components/editor/user/code-block";
import { PdfComponent } from "@/components/editor/user/pdf";
import { QuizComponent } from "@/components/editor/user/quiz";
import { TwoColumnsComponent } from "../user/layout/two-columns";
import { ThreeColumnsComponent } from "../user/layout/three-columns";
import { useState, useRef, useEffect } from "react";

// Blocks that support width/height resizing
const RESIZABLE_BLOCKS = ["image", "video", "youtube", "pdf"];

export function SortableBlock({ block }: { block: Block }) {
  const { activeBlockId, setActiveBlockId, updateBlock } = useCoursePageStore();
  const isSelected = activeBlockId === block.id;
  const isResizable = RESIZABLE_BLOCKS.includes(block.data.type);

  // Resize state
  const [isResizing, setIsResizing] = useState<"width" | "height" | null>(null);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [startDimensions, setStartDimensions] = useState({
    width: 0,
    height: 0,
    pixelWidth: 0,
    pixelHeight: 0,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  let blockWidth = "100%";
  let alignSelf = "flex-start";

  if (isResizable) {
    const data = block.data as any;
    const defaultWidth = 33.3;
    blockWidth = `${data.width ?? defaultWidth}%`;

    const align = data.align || "start";
    if (align === "start") alignSelf = "flex-start";
    if (align === "center") alignSelf = "center";
    if (align === "end") alignSelf = "flex-end";
    if (align === "stretch") alignSelf = "stretch";
  }

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : isSelected ? 40 : "auto",
    opacity: isDragging ? 0.5 : 1,
    width: blockWidth,
    alignSelf: alignSelf,
  };

  const handleResizeStart = (
    e: React.MouseEvent,
    direction: "width" | "height",
  ) => {
    if (!isResizable) return;
    e.stopPropagation();
    e.preventDefault();

    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();

    let currentWidth = 30;
    let currentHeight = 12.5;

    if (block.data.type === "image") {
      currentWidth = (block.data as any).width ?? 30;
      currentHeight = (block.data as any).height ?? 12.5;
    } else if (block.data.type === "video" || block.data.type === "youtube") {
      currentWidth = (block.data as any).width ?? 100;
      currentHeight = (block.data as any).height ?? 20;
    } else if (block.data.type === "pdf") {
      currentWidth = (block.data as any).width ?? 100;
      currentHeight = (block.data as any).height ?? 30;
    }

    setIsResizing(direction);
    setStartPos({ x: e.clientX, y: e.clientY });
    setStartDimensions({
      width: currentWidth,
      height: currentHeight,
      pixelWidth: rect.width,
      pixelHeight: rect.height,
    });
  };

  useEffect(() => {
    if (!isResizing || !isResizable) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startPos.x;
      const deltaY = e.clientY - startPos.y;

      if (isResizing === "width") {
        const newPixelWidth = startDimensions.pixelWidth + deltaX;
        const ratio = startDimensions.width / startDimensions.pixelWidth;
        const newWidth = newPixelWidth * ratio;

        updateBlock(block.id, {
          width: Math.max(5, Math.min(100, newWidth)),
        });
      } else if (isResizing === "height") {
        const newPixelHeight = startDimensions.pixelHeight + deltaY;
        const ratio = startDimensions.height / startDimensions.pixelHeight;
        const newHeight = newPixelHeight * ratio;

        updateBlock(block.id, {
          height: Math.max(1, newHeight),
        });
      }
    };

    const handleMouseUp = () => {
      setIsResizing(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [
    isResizing,
    startPos,
    startDimensions,
    block.id,
    updateBlock,
    isResizable,
  ]);

  const renderComponent = () => {
    const resizableData = isResizable
      ? { ...block.data, width: 100 }
      : block.data;

    switch (block.data.type) {
      case "text":
        return <TextComponent {...block.data} id={block.id} />;
      case "image":
        return <ImageComponent {...(resizableData as any)} id={block.id} />;
      case "video":
        return <VideoComponent {...(resizableData as any)} id={block.id} />;
      case "youtube":
        return <YtComponent {...(resizableData as any)} id={block.id} />;
      case "pdf":
        return <PdfComponent {...(resizableData as any)} id={block.id} />;
      case "code":
        return <CodeBlockComponent {...block.data} id={block.id} />;
      case "quiz":
        return <QuizComponent {...block.data} id={block.id} />;
      case "two-columns":
        return <TwoColumnsComponent {...block.data} id={block.id} />;
      case "three-columns":
        return <ThreeColumnsComponent {...block.data} id={block.id} />;
      default:
        return <div className="p-4 bg-red-50 text-red-500">Unknown Block</div>;
    }
  };

  return (
    <div
      ref={(node) => {
        setNodeRef(node);
        (containerRef as any).current = node;
      }}
      data-sortable-block="true"
      data-block-id={block.id}
      style={style}
      onClick={(e) => {
        if ((e.nativeEvent as any)._blockHandled) return;
        (e.nativeEvent as any)._blockHandled = true;
        e.stopPropagation();
        setActiveBlockId(block.id);
      }}
      className={cn(
        "group relative flex items-start border-2 border-transparent transition-colors hover:border-blue-500",
        isSelected && "border-blue-500",
        isResizing && "cursor-auto",
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 cursor-grab rounded-md p-1.5 text-zinc-600 bg-white/80 shadow-md backdrop-blur-sm opacity-0 transition-all hover:bg-white active:cursor-grabbing group-hover:opacity-100",
        )}
      >
        <GripVertical className="size-5" />
      </button>

      <div className="flex-1 overflow-hidden w-full">{renderComponent()}</div>

      {isSelected && isResizable && (
        <>
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-8 bg-blue-500 rounded-full cursor-ew-resize z-50 hover:bg-blue-600 hover:scale-110 transition-all shadow-md border-2 border-white"
            onMouseDown={(e) => handleResizeStart(e, "width")}
            title="Drag to resize width"
          />
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-3 bg-blue-500 rounded-full cursor-ns-resize z-50 hover:bg-blue-600 hover:scale-110 transition-all shadow-md border-2 border-white"
            onMouseDown={(e) => handleResizeStart(e, "height")}
            title="Drag to resize height"
          />
        </>
      )}
    </div>
  );
}
