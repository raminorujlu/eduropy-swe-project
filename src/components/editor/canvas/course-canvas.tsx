// src/components/editor/canvas/course-canvas.tsx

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
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useCoursePageStore } from "@/stores/course-page-store";
import { SortableBlock } from "./sortable-block";
import Image from "next/image";

export default function CourseCanvas() {
  const { blocks, moveBlock, setActiveBlockId, addBlock } =
    useCoursePageStore();
    
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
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
    // Only accept drops that contain our custom JSON blocks
    if (e.dataTransfer.types.includes("application/json")) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const rawData = e.dataTransfer.getData("application/json");
      if (!rawData) return;

      const blockData = JSON.parse(rawData);
      let insertIndex = blocks.length; // Default to appending at the bottom

      // Smart Positional Math: Find exactly which block we dropped this onto
      const blockElements = Array.from(
        document.querySelectorAll("[data-sortable-block]"),
      );
      for (let i = 0; i < blockElements.length; i++) {
        const rect = blockElements[i].getBoundingClientRect();
        // If the mouse's Y coordinate is above the vertical center of the block, insert before it
        if (e.clientY < rect.top + rect.height / 2) {
          insertIndex = i;
          break;
        }
      }

      const newBlock = { id: crypto.randomUUID(), data: blockData };
      addBlock(newBlock, insertIndex);
      setActiveBlockId(newBlock.id);
    } catch (err) {
      console.error("Failed to parse dropped block", err);
    }
  };

  return (
    <div
      className="min-h-full w-full mx-auto pb-32 pt-8 px-8 grow-0"
      onClick={() => setActiveBlockId(null)}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {blocks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl py-12 w-1/2 mx-auto text-center h-full">
          <Image
            src="/assets/empty-state-icon.webp"
            width={96}
            height={96}
            className="grayscale opacity-50"
            alt="Empty state icon"
          />
          <p className="text-zinc-500">Your page is empty</p>
          <p className="text-sm text-zinc-400 mt-1">
            Click a tool on the left, or ask the AI to generate content
          </p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={blocks.map((b) => b.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col gap-1">
              {blocks.map((block) => (
                <SortableBlock key={block.id} block={block} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}