// src/components/editor/user/layout/two-columns.tsx

"use client";

import { cn } from "@/lib/utils";
import styled from "styled-components";
import { useCoursePageStore, type Block } from "@/stores/course-page-store";
import { SortableBlock } from "../../canvas/sortable-block";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { useState } from "react";

interface ITwoColumnsProps {
  id: string;
  margin?: { top: number; bottom: number };
  columns?: Block[][];
}

const ColumnWrapper = styled.div<{
  $marginTop: number;
  $marginBottom: number;
  $isDragOver: boolean;
}>`
  flex: 1;
  width: 100%;
  min-height: 80px;
  margin-top: ${(props) => props.$marginTop}px;
  margin-bottom: ${(props) => props.$marginBottom}px;
  border-radius: 10px;
  overflow: hidden;
  transition:
    background-color 0.15s ease,
    outline 0.15s ease;
  outline: ${(props) =>
    props.$isDragOver ? "2px dashed #3b82f6" : "2px dashed transparent"};
  background-color: ${(props) =>
    props.$isDragOver ? "rgba(59,130,246,0.05)" : "transparent"};

  @media (max-width: 768px) {
    width: 100%;
    flex: none;
  }
`;

export const TwoColumnsComponent = ({
  id,
  margin = { top: 10, bottom: 10 },
  columns = [[], []],
}: ITwoColumnsProps) => {
  const { addBlock, updateBlock, setActiveBlockId } = useCoursePageStore();
  const [dragOverColumn, setDragOverColumn] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleColumnDragEnd = (event: DragEndEvent, colIndex: number) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const col = columns[colIndex] ?? [];
    const oldIndex = col.findIndex((b) => b.id === active.id);
    const newIndex = col.findIndex((b) => b.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      const reordered = arrayMove(col, oldIndex, newIndex);
      const newColumns = columns.map((c, i) =>
        i === colIndex ? reordered : c,
      );
      updateBlock(id, { columns: newColumns } as any);
    }
  };

  const handleColumnDrop = (e: React.DragEvent, colIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverColumn(null);
    try {
      const rawData = e.dataTransfer.getData("application/json");
      if (!rawData) return;
      const blockData = JSON.parse(rawData);
      const newBlock: Block = { id: crypto.randomUUID(), data: blockData };
      addBlock(newBlock, undefined, id, colIndex);
      setActiveBlockId(newBlock.id);
    } catch (err) {
      console.error("Failed to drop block into column", err);
    }
  };

  const handleColumnDragOver = (e: React.DragEvent, colIndex: number) => {
    if (e.dataTransfer.types.includes("application/json")) {
      e.preventDefault();
      e.stopPropagation();
      setDragOverColumn(colIndex);
    }
  };

  const handleColumnDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverColumn(null);
    }
  };

  return (
    <div className={cn("flex flex-col md:flex-row w-full gap-0 p-0.5")}>
      {columns.map((col, colIndex) => {
        const colBlocks = col ?? [];
        const blockIds = colBlocks.map((b) => b.id);

        return (
          <DndContext
            key={colIndex}
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={(e) => handleColumnDragEnd(e, colIndex)}
          >
            <SortableContext
              items={blockIds}
              strategy={verticalListSortingStrategy}
            >
              <ColumnWrapper
                $marginTop={margin.top}
                $marginBottom={margin.bottom}
                $isDragOver={dragOverColumn === colIndex}
                onDragOver={(e) => handleColumnDragOver(e, colIndex)}
                onDragLeave={handleColumnDragLeave}
                onDrop={(e) => handleColumnDrop(e, colIndex)}
              >
                {colBlocks.length === 0 ? (
                  <div className="flex items-center justify-center h-full min-h-[80px]">
                    <p className="text-zinc-400 text-xs select-none pointer-events-none">
                      Drop here
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col w-full flex-1 gap-2 p-1">
                    {colBlocks.map((block) => (
                      <SortableBlock key={block.id} block={block} />
                    ))}
                  </div>
                )}
              </ColumnWrapper>
            </SortableContext>
          </DndContext>
        );
      })}
    </div>
  );
};

export const TwoColumnsSettings = ({ id }: { id: string }) => {
  return <div className="w-full mt-3 flex flex-col space-y-3"></div>;
};
