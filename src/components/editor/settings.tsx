import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Id } from "../../../convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useTranslations } from "next-intl";
import {
  ChevronsRight,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { useScreenSize } from "react-haiku";
import { useCoursePageStore, type Block } from "@/stores/course-page-store";
import { useTextEditorStore } from "@/stores/text-editor-store";

import { TextSettings } from "@/components/editor/user/text/text";
import { ImageSettings } from "@/components/editor/user/image";
import { VideoSettings } from "@/components/editor/user/video";
import { YtSettings } from "@/components/editor/user/youtube-video";
import { PdfSettings } from "@/components/editor/user/pdf";
import { CodeBlockSettings } from "@/components/editor/user/code-block";
import { QuizSettings } from "@/components/editor/user/quiz";
import { TwoColumnsSettings } from "@/components/editor/user/layout/two-columns";
import { Button } from "../ui/button";
// Walks the full block tree recursively so nested column children are found.
const findBlockDeep = (blocks: Block[], id: string): Block | undefined => {
  for (const block of blocks) {
    if (block.id === id) return block;
    if ("columns" in block.data && Array.isArray((block.data as any).columns)) {
      for (const col of (block.data as any).columns as Block[][]) {
        const found = findBlockDeep(col, id);
        if (found) return found;
      }
    }
    if (block.children) {
      const found = findBlockDeep(block.children, id);
      if (found) return found;
    }
  }
  return undefined;
};

const Settings = ({
  pageId,
  guestMode,
}: {
  pageId?: Id<"pages">;
  guestMode: boolean;
}) => {
  const t = useTranslations("editor.settings");
  const { removeTextEditor } = useTextEditorStore();
  const {
    blocks,
    activeBlockId,
    deleteBlock,
    setActiveBlockId,
    canvasSettings,
    updateBlock,
    setCanvasSettings,
  } = useCoursePageStore();

  // FIXED: deep search instead of shallow blocks.find()
  const activeBlock = activeBlockId
    ? findBlockDeep(blocks, activeBlockId)
    : undefined;

  const screenSize = useScreenSize();
  const [collapsed, setCollapsed] = useState(
    screenSize.lte("md") ? true : false,
  );
  const [topSpace, setTopSpace] = useState(0);
  const deleteMedia = useMutation(api.pages.deleteMedia);

  useEffect(() => {
    const updateTopSpace = () => {
      const editorHeader = document.querySelector("#editor-header");
      const bottom = editorHeader?.getBoundingClientRect().bottom ?? 0;
      setTopSpace(bottom);
    };
    updateTopSpace();
    window.addEventListener("resize", updateTopSpace);
    return () => window.removeEventListener("resize", updateTopSpace);
  }, []);

  const handleDelete = () => {
    if (!activeBlock || guestMode) return;
    const { type } = activeBlock.data;
    if ((type === "image" || type === "video") && activeBlock.data.src) {
      deleteMedia({
        storageId: activeBlock.data.src,
        pageId: pageId as Id<"pages">,
      });
    } else if (
      type === "pdf" &&
      activeBlock.data.srcType === "file" &&
      activeBlock.data.src
    ) {
      deleteMedia({
        storageId: activeBlock.data.src as Id<"_storage">,
        pageId: pageId as Id<"pages">,
      });
    }
    if (type === "text") removeTextEditor(activeBlock.id);
    deleteBlock(activeBlock.id);
    setActiveBlockId(null);
  };

  const renderSettings = () => {
    if (!activeBlock) return null;
    switch (activeBlock.data.type) {
      case "text":
        return <TextSettings id={activeBlock.id} />;
      case "image":
        return <ImageSettings id={activeBlock.id} />;
      case "video":
        return <VideoSettings id={activeBlock.id} />;
      case "youtube":
        return <YtSettings id={activeBlock.id} />;
      case "pdf":
        return <PdfSettings id={activeBlock.id} />;
      case "code":
        return <CodeBlockSettings id={activeBlock.id} />;
      case "quiz":
        return <QuizSettings id={activeBlock.id} />;
      case "two-columns":
        return <TwoColumnsSettings id={activeBlock.id} />;
      default:
        return <p className="text-sm text-red-500">Unknown Settings</p>;
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col fixed md:static right-0 justify-start px-0 py-3 w-9/12 md:flex-1 border-t-none border-x border-b bg-secondary space-y-3 duration-200",
        collapsed && "translate-x-full",
      )}
      style={{ top: `${topSpace}px`, height: `calc(100vh - ${topSpace}px)` }}
    >
      <div className="flex items-center justify-between flex-nowrap relative">
        <h6 className="font-bold hidden md:block uppercase tracking-wider text-zinc-400/75 text-sm ml-2">
          {t("title")}
        </h6>
        {screenSize.lte("md") && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "absolute rounded-s-xl bg-secondary border shadow p-0.5 h-12 top-0 left-0 -translate-x-full",
            )}
          >
            <ChevronsRight
              className={cn(collapsed && "-scale-x-[100%]", "transition-all")}
            />
          </button>
        )}
      </div>
      <div className="px-2 h-full overflow-y-scroll">
        {guestMode ? (
          <p className="flex flex-1 items-start mt-12 justify-center italic text-zinc-400 text-sm">
            {t("authRequired")}
          </p>
        ) : activeBlock ? (
          <div className="flex flex-col">
            {/* 1. Render the specific block settings (text, image, etc.) */}
            {renderSettings()}

            {/* 2. Universal Block Alignment Controls */}
            <div className="px-2 w-full flex flex-col gap-3 py-4 mt-2 border-t border-zinc-200">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Block Alignment
              </label>
              <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200">
                <button
                  onClick={() =>
                    updateBlock(activeBlock.id, { align: "start" })
                  }
                  className={cn(
                    "flex-1 flex items-center justify-center py-1.5 rounded-md text-zinc-600 transition-all",
                    (!activeBlock.data.align ||
                      activeBlock.data.align === "start") &&
                      "bg-white shadow-sm text-blue-600",
                  )}
                >
                  <AlignLeft size={16} />
                </button>
                <button
                  onClick={() =>
                    updateBlock(activeBlock.id, { align: "center" })
                  }
                  className={cn(
                    "flex-1 flex items-center justify-center py-1.5 rounded-md text-zinc-600 transition-all",
                    activeBlock.data.align === "center" &&
                      "bg-white shadow-sm text-blue-600",
                  )}
                >
                  <AlignCenter size={16} />
                </button>
                <button
                  onClick={() => updateBlock(activeBlock.id, { align: "end" })}
                  className={cn(
                    "flex-1 flex items-center justify-center py-1.5 rounded-md text-zinc-600 transition-all",
                    activeBlock.data.align === "end" &&
                      "bg-white shadow-sm text-blue-600",
                  )}
                >
                  <AlignRight size={16} />
                </button>
              </div>
            </div>

            {/* 3. Delete Button */}
            <div className="px-2 w-full flex flex-col gap-4 py-4 border-t border-zinc-200">
              <Button onClick={handleDelete} variant="destructive">
                {t("delete")}
              </Button>
            </div>
          </div>
        ) : (
          // Canvas Settings (when nothing is selected)
          <div className="flex flex-col gap-4 p-2 mt-4">
            <h4 className="text-sm font-semibold text-zinc-700">
              Slide Layout
            </h4>
            <Separator />
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-zinc-500">
                Vertical Spacing
              </label>
              <select
                className="w-full text-sm rounded-md border border-zinc-200 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={canvasSettings?.justifyContent || "flex-start"}
                onChange={(e) =>
                  setCanvasSettings({ justifyContent: e.target.value })
                }
              >
                <option value="flex-start">Top</option>
                <option value="center">Middle</option>
                <option value="flex-end">Bottom</option>
                <option value="space-between">Space Between</option>
                <option value="space-evenly">Space Evenly</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Settings;
