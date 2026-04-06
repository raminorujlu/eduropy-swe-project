// src/components/editor/editor-header.tsx

"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Pencil, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Doc, Id } from "../../../convex/_generated/dataModel";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import AiSidebar from "./ai-sidebar";
import TableOfContent from "./table-of-content";
import { UserButton } from "@clerk/nextjs";
import { useCoursePageStore, type Block } from "@/stores/course-page-store";

interface IEditorHeaderProps {
  courseId?: Id<"courses"> | null;
  pageId?: Id<"pages"> | null;
  title?: string;
  owner?: boolean;
  initialBlocks?: Block[];
  coursePages?:
    | Doc<"courses">["pages"]
    | { pageOrder: number; pageTitle: string; blocks: Block[] }[]; // Passed from page.tsx to render TOC properly
  courseSlug: string;
  pageOrder: string;
}

const EditorHeader = ({
  courseId,
  pageId,
  title,
  owner,
  initialBlocks,
  courseSlug,
  pageOrder,
  coursePages,
}: IEditorHeaderProps) => {
  const t = useTranslations("editor.header");
  const pathname = usePathname();
  const router = useRouter();
  const { blocks, setBlocks } = useCoursePageStore();
  const isLearnRoute = pathname.startsWith(`/courses/${courseSlug}/learn`);
  const guestMode =
    courseSlug === "guest" && pathname.startsWith("/courses/guest/create");
  const [pageTitle, setPageTitle] = useState({
    text: title,
    editing: false,
  });
  const [syncing, setSyncing] = useState(false);
  const updateContent = useMutation(api.pages.updatePageContent);
  const updatePageTitle = useMutation(api.courses.updatePageTitle);

  const updateTitle = () => {
    if (!pageTitle.text || pageTitle.text?.trim() === "") return;
    updatePageTitle({
      courseId: courseId as Id<"courses">,
      pageId: pageId as Id<"pages">,
      pageTitle: pageTitle.text,
      pageOrder: Number(pageOrder),
    });
    setPageTitle({ text: pageTitle.text, editing: false });
  };

  const saveContent = () => {
    if (guestMode) {
      router.push("/sign-in" as Route);
    } else {
      setSyncing(true);
      updateContent({ pageId: pageId as Id<"pages">, blocks });
      setTimeout(() => {
        setSyncing(false);
        toast.success(t("contentSavedToast"));
      }, 1000);
    }
  };

  useEffect(() => {
    if (initialBlocks && initialBlocks.length > 0) {
      setBlocks(initialBlocks);
    }
  }, [initialBlocks, setBlocks]);
  return (
    <div
      id={"editor-header"}
      className={cn(
        "flex flex-col-reverse border-b md:flex-row justify-between items-center w-full px-6 py-3 md:px-3 md:py-3 gap-2",
      )}
    >
      <div className="flex flex-nowrap items-center gap-2">
        <TableOfContent
          coursePages={coursePages!}
          courseSlug={courseSlug}
          guestMode={guestMode}
          currentPageOrder={Number(pageOrder)}
        />
        <div className="group flex flex-row gap-2 items-start justify-start w-full">
          {owner && !isLearnRoute ? (
            pageTitle.editing ? (
              <>
                <Input
                  className="w-full"
                  type="text"
                  defaultValue={pageTitle.text}
                  placeholder={pageTitle.text}
                  onChange={(e) =>
                    setPageTitle((prev) => ({
                      ...prev,
                      text: e.target.value,
                    }))
                  }
                />
                <Button
                  className="w-full md:size-8"
                  onClick={() => {
                    updateTitle();
                  }}
                >
                  <Check />
                </Button>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold">{title}</p>
                <Button
                  onClick={() => {
                    if (guestMode) {
                      toast.info(t("authForTitle"));
                    } else {
                      setPageTitle({
                        ...pageTitle,
                        editing: true,
                      });
                    }
                  }}
                  className="hidden group-hover:flex size-8"
                >
                  <Pencil />
                </Button>
              </>
            )
          ) : (
            <p className="text-2xl font-bold">{title}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 md:flex-row w-full items-center justify-center md:w-auto">
        {!guestMode && (
          <AiSidebar
            // blocks={blocks}
            courseSlug={courseSlug}
            pageTitle={pageTitle.text!}
          />
        )}
        {!isLearnRoute && (
          <Button
            className="text-blue-500 flex-1 md:flex-auto"
            variant={"outline"}
            disabled={syncing}
            onClick={saveContent}
          >
            {syncing ? (
              <Loader2 className="animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M5.30504 9.50921C6.45716 9.39947 7.38335 8.5133 7.54384 7.36715C7.84976 5.18236 9.73053 3.5 12 3.5C13.8081 3.5 15.3723 4.56639 16.0882 6.11534C16.4388 6.8739 17.1452 7.40711 17.9708 7.53637C19.4034 7.76065 20.5 9.00459 20.5 10.5C20.5 11.6142 19.8926 12.5866 18.9908 13.104C18.4612 13.4078 18 13.9057 18 14.5163V14.6099C18 15.3445 18.6405 15.9319 19.3331 15.6871C21.4694 14.9321 23 12.8948 23 10.5C23 7.75413 20.9878 5.47824 18.3575 5.06645C17.2479 2.66574 14.8185 1 12 1C8.46644 1 5.54439 3.6182 5.06799 7.02047C2.78538 7.23788 1 9.16044 1 11.5C1 13.5572 2.38045 15.292 4.26556 15.8286C4.92954 16.0176 5.5 15.4404 5.50001 14.75C5.50001 14.0597 4.88932 13.5265 4.32978 13.1221C3.8271 12.7588 3.5 12.1676 3.5 11.5C3.5 10.4616 4.29321 9.60558 5.30504 9.50921Z"
                  fill="currentColor"
                />
                <path
                  d="M14.2324 17.0001L13.2501 16.0178V20.75C13.2501 20.7931 13.2479 20.8358 13.2436 20.8778C13.1796 21.5081 12.6473 22 12.0001 22C11.3097 22 10.7501 21.4404 10.7501 20.75V16.0178L9.76796 16.9999C9.70694 17.0609 9.64118 17.1143 9.57187 17.1601C9.08668 17.4804 8.42733 17.427 8.00019 16.9999C7.51204 16.5117 7.51204 15.7203 8.00019 15.2321L11.1162 12.1161C11.6043 11.628 12.3958 11.628 12.884 12.1161L16.0002 15.2324C16.4883 15.7205 16.4883 16.512 16.0002 17.0001C15.512 17.4883 14.7206 17.4883 14.2324 17.0001Z"
                  fill="currentColor"
                />
              </svg>
            )}
            {guestMode ? t("authForSave") : t("save")}
          </Button>
        )}
        <UserButton userProfileMode="modal" />
      </div>
    </div>
  );
};

export default EditorHeader;
