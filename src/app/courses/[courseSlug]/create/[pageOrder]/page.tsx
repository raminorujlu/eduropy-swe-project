// src/app/courses/[courseSlug]/create/[pageOrder]/page.tsx

"use client";

import CourseCanvas from "@/components/editor/canvas/course-canvas";
import SlideCanvas from "@/components/editor/canvas/slide-canvas";
import Settings from "@/components/editor/settings";
import Toolbox from "@/components/editor/toolbox";
import EditorHeader from "@/components/editor/editor-header";
import { use, useEffect, useLayoutEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { notFound, usePathname, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import type { Block } from "@/stores/course-page-store";

export default function CourseTopicPage({
  params,
}: {
  params: Promise<{ courseSlug: string; pageOrder: string }>;
}) {
  const { courseSlug, pageOrder } = use(params);
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUser();
  const guestMode =
    courseSlug === "guest" && pathname.startsWith("/courses/guest/create");

  const [guestCoursePage] = useState<{
    title: string;
    blocks: Block[];
    format: "pages" | "slides";
    allCoursePages?: Array<{
      pageOrder: number;
      pageTitle: string;
      blocks: Block[];
    }>;
  }>(() => {
    if (!guestMode)
      return { title: "", blocks: [], format: "pages", allCoursePages: [] };
    try {
      const previewCourse = localStorage.getItem(
        "__eduropy-genai-preview-course__",
      );
      if (previewCourse) {
        const anonCourse: {
          title: string;
          description: string;
          format?: "pages";
          pages: Array<{
            pageOrder: number;
            pageTitle: string;
            blocks: Block[];
          }>;
        } = JSON.parse(previewCourse);
        return {
          title: anonCourse.title,
          format: anonCourse.format ?? "pages",
          blocks: anonCourse.pages[Number(pageOrder) - 1]?.blocks || [],
          allCoursePages: anonCourse.pages,
        };
      }
    } catch (error) {
      console.error("Failed to parse guest course data", error);
    }
    return { title: "", blocks: [], format: "pages" };
  });

  const [headerHeight, setHeaderHeight] = useState(0);

  useLayoutEffect(() => {
    const header = document.querySelector("#eduropy-main-header-element");
    if (!header) return;

    const updateHeight = () => {
      setHeaderHeight(header.clientHeight);
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
  }, []);

  const course = useQuery(
    api.courses.getCourseBySlug,
    guestMode ? "skip" : { slug: courseSlug },
  );
  const getUser = useQuery(
    api.users.getUser,
    guestMode ? "skip" : { clerkId: user?.id as string },
  );

  const owner = guestMode ? true : getUser?._id === course?.authorId;
  const pageId = course?.pages.find(
    (p) => p.pageOrder === Number(pageOrder),
  )?.pageId;
  const title = course?.pages.find((p) => p.pageId === pageId)?.pageTitle;

  const pageContent = useQuery(
    api.pages.getPageContent,
    pageId && !guestMode ? { pageId } : "skip",
  );

  const isLoading = guestMode
    ? guestCoursePage.title === ""
    : !course || !owner || !pageId || pageContent === undefined;

  useEffect(() => {
    if (!guestMode) {
      if (course === null || (course && !pageId)) {
        notFound();
      }
      if (course && !owner) {
        router.push("/");
      }
    }
  }, [course, pageId, owner, router, guestMode]);

  const activeFormat = guestMode
    ? guestCoursePage.format
    : (course?.format as "pages" | "slides") || "pages";
  return (
    <section
      className="flex flex-col flex-nowrap overflow-y-hidden justify-start w-full"
      style={{
        maxHeight: `calc(100vh - ${headerHeight ?? 0}px)`,
      }}
    >
      {isLoading ? (
        <div className="size-full grid place-items-center">
          <LoaderCircle
            size={64}
            strokeWidth={1}
            className="animate-spin text-zinc-400 mt-12"
          />
        </div>
      ) : (
        <div className="flex flex-col size-full">
          <EditorHeader
            courseSlug={guestMode ? "guest" : courseSlug}
            pageOrder={pageOrder}
            courseId={guestMode ? null : course?._id}
            pageId={guestMode ? null : pageId}
            title={guestMode ? guestCoursePage.title : title}
            owner={owner}
            initialBlocks={
              guestMode ? guestCoursePage.blocks : pageContent || []
            }
            coursePages={
              guestMode ? guestCoursePage.allCoursePages : course?.pages
            }
          />
          <div className="size-full flex flex-row h-full overflow-y-scroll justify-between relative">
            <Toolbox guestMode={guestMode} />
            <article className="w-full h-screen md:basis-[65%] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] mb-3 overflow-x-hidden">
            {activeFormat === "slides" ? <SlideCanvas /> : <CourseCanvas />}
            </article>
            <Settings guestMode={guestMode} pageId={pageId} />
          </div>
        </div>
      )}
    </section>
  );
}
