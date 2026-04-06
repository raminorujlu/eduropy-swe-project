// src/components/editor/table-of-content.tsx

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Doc } from "../../../convex/_generated/dataModel";
import { useTranslations } from "next-intl";
import type { Route } from "next";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { ChevronLeft, Menu } from "lucide-react";
import { BlockDataType } from "../../../convex/schema";

const TableOfContent = ({
  coursePages,
  courseSlug,
  currentPageOrder,
  guestMode,
}: {
  coursePages:
    | Doc<"courses">["pages"]
    | Array<{
        pageOrder: number;
        pageTitle: string;
        blocks: Array<BlockDataType>;
      }>;
  courseSlug: Doc<"courses">["slug"];
  currentPageOrder: number;
  guestMode: boolean;
}) => {
  const t = useTranslations("courseLearnPage");
  const [open, setOpen] = useState(false);
  return (
    <Sheet modal={false} onOpenChange={setOpen} open={open}>
      <SheetTrigger
        className={cn(
          "hover:bg-secondary rounded-xl aspect-square p-2.5 flex items-center justify-center",
        )}
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side={"left"} className="[&_svg]:size-6">
        <SheetHeader>
          <Link
            href={`/courses/${courseSlug}` as Route}
            className="my-4 flex flex-nowrap items-center justify-start gap-1 py-2"
          >
            <ChevronLeft /> Back to course
          </Link>
          <SheetTitle className="uppercase font-bold text-zinc-400">
            {t("pages")}
          </SheetTitle>
        </SheetHeader>
        <div className="size-full mt-4">
          <ul className="space-y-2">
            {coursePages.map((page) => (
              <li key={page.pageId ?? page.pageOrder} className="list-none">
                <Link
                  href={
                    `/courses/${courseSlug}/learn/${Number(page.pageOrder)}` as Route
                  }
                  className="flex flex-nowrap items-stretch min-h-10"
                >
                  {currentPageOrder === page.pageOrder && (
                    <div className="w-1.5 self-center h-8 bg-blue-500 rounded-md" />
                  )}
                  <span
                    className={cn(
                      currentPageOrder === page.pageOrder
                        ? "font-semibold bg-gradient-to-r from-blue-100 rounded-e-none ml-1"
                        : "hover:bg-gradient-to-r hover:from-zinc-200",
                      "rounded-lg cursor-pointer py-1 px-2 w-full truncate self-stretch flex items-center",
                    )}
                  >
                    {page.pageTitle}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default TableOfContent;
