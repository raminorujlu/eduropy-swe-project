// src/components/editor/canvas/slide-canvas.tsx

"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { type Block, useCoursePageStore } from "@/stores/course-page-store";
import { SortableBlock } from "./sortable-block";
import Image from "next/image";
import { useState } from "react";

export default function SlideCanvas() {
  const {
    blocks,
    moveBlock,
    setActiveBlockId,
    addBlock,
    replaceBlock,
    canvasSettings,
  } = useCoursePageStore();

  const [dropTarget, setDropTarget] = useState<{
    id: string;
    direction: "top" | "bottom" | "left" | "right";
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      moveBlock(active.id as string, over.id as string);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("application/json")) {
      e.dataTransfer.dropEffect = "copy";
    }

    const blockElements = Array.from(
      document.querySelectorAll("[data-sortable-block]"),
    );

    let foundTarget = false;

    for (const el of blockElements) {
      const rect = el.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        foundTarget = true;
        const targetId = el.getAttribute("data-block-id");
        if (!targetId) continue;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const thresholdX = rect.width * 0.25;
        const thresholdY = rect.height * 0.25;

        let direction: "top" | "bottom" | "left" | "right" = "bottom";
        if (x < thresholdX) direction = "left";
        else if (x > rect.width - thresholdX) direction = "right";
        else if (y < thresholdY) direction = "top";

        setDropTarget({ id: targetId, direction });
        break;
      }
    }

    if (!foundTarget) setDropTarget(null);
  };

  const handleDragLeave = () => {
    setDropTarget(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDropTarget(null);

    try {
      const rawData = e.dataTransfer.getData("application/json");
      if (!rawData) return;
      const blockData = JSON.parse(rawData);
      const newBlock: Block = { id: crypto.randomUUID(), data: blockData };

      if (!dropTarget) {
        addBlock(newBlock, blocks.length);
        setActiveBlockId(newBlock.id);
        return;
      }

      const { id: targetId, direction: insertDirection } = dropTarget;
      const targetIndex = blocks.findIndex((b) => b.id === targetId);
      const targetBlock = blocks[targetIndex];

      if (!targetBlock) return;

      if (insertDirection === "top" || insertDirection === "bottom") {
        const insertAt =
          insertDirection === "top" ? targetIndex : targetIndex + 1;
        addBlock(newBlock, insertAt);
      } else {
        const layoutBlock: Block = {
          id: crypto.randomUUID(),
          data: {
            type: "two-columns" as const,
            columns:
              insertDirection === "left"
                ? [[newBlock], [targetBlock]]
                : [[targetBlock], [newBlock]],
            margin: { top: 0, bottom: 0 },
          },
        };
        replaceBlock(targetId, layoutBlock);
      }

      setActiveBlockId(newBlock.id);
    } catch (err) {
      console.error("Failed to drop block", err);
    }
  };

  return (
    <div
      className="size-full flex flex-col items-center justify-start p-4"
      onClick={() => setActiveBlockId(null)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="w-full aspect-video max-w-5xl bg-white shadow-lg border border-zinc-200 overflow-hidden p-0 flex flex-col">
        {blocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl py-12 w-full max-w-md mx-auto text-center h-full flex-grow">
            <Image
              src="/assets/empty-state-icon.webp"
              width={96}
              height={96}
              className="grayscale opacity-50"
              alt="Empty state icon"
            />
            <p className="text-zinc-500">Your slide is empty</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div
              style={{
                justifyContent: canvasSettings.justifyContent,
              }}
              className="flex flex-col size-full gap-4 min-h-0 p-0 overflow-y-auto"
            >
              {blocks.map((block) => (
                <div key={block.id} className="relative w-full flex-shrink-0">
                  {dropTarget?.id === block.id &&
                    dropTarget.direction === "top" && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500 rounded-full z-50 pointer-events-none -translate-y-2" />
                    )}
                  {dropTarget?.id === block.id &&
                    dropTarget.direction === "left" && (
                      <div className="absolute top-0 -left-2 bottom-0 w-1 bg-blue-500 rounded-full z-50 pointer-events-none" />
                    )}

                  <SortableBlock block={block} />

                  {dropTarget?.id === block.id &&
                    dropTarget.direction === "bottom" && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full z-50 pointer-events-none translate-y-2" />
                    )}
                  {dropTarget?.id === block.id &&
                    dropTarget.direction === "right" && (
                      <div className="absolute top-0 -right-2 bottom-0 w-1 bg-blue-500 rounded-full z-50 pointer-events-none" />
                    )}
                </div>
              ))}
            </div>
          </DndContext>
        )}
      </div>
    </div>
  );
}
