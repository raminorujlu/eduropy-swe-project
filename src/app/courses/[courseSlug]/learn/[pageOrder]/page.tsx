// src/app/courses/[courseSlug]/learn/[pageOrder]/page.tsx

"use client";

import { Editor, Frame, Element } from "@craftjs/core";
import EditorHeader from "@/components/editor/editor-header";
import { ImageComponent } from "@/components/editor/user/image";
import { ContainerComponent } from "@/components/editor/user/container";
import { TextComponent } from "@/components/editor/user/text/text";
import { CodeBlockComponent } from "@/components/editor/user/code-block";
import { YtComponent } from "@/components/editor/user/youtube-video";
import { PdfComponent } from "@/components/editor/user/pdf";
import { useEffect, use, useRef, useLayoutEffect } from "react";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { notFound, useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { useOrganization, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Id } from "../../../../../../convex/_generated/dataModel";
import type { Route } from "next";
import { QuizComponent } from "@/components/editor/user/quiz";
import { VideoComponent } from "@/components/editor/user/video";
import { useTranslations } from "next-intl";

export default function CourseTopicLearnPage({
  params,
}: {
  params: Promise<{ courseSlug: string; pageOrder: string }>;
}) {
  const { courseSlug, pageOrder } = use(params);
  const router = useRouter();
  const t = useTranslations("courseLearnPage");
  const { user } = useUser();
  const { organization } = useOrganization();

  const getUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id as string } : "skip",
  );
  const currentOrg = useQuery(
    api.organizations.getOrgById,
    organization
      ? {
          orgId: getUser?.organizationId as Id<"organizations">,
        }
      : "skip",
  );
  const course = useQuery(api.courses.getCourseBySlug, { slug: courseSlug });
  const checkCourseOrg = useQuery(
    api.courses.checkCourseOrg,
    organization && course
      ? {
          orgId: getUser?.organizationId as Id<"organizations">,
          courseId: course._id,
        }
      : "skip",
  );

  const userAssigned = useQuery(
    api.courseAssignments.checkUserAssigned,
    course && organization
      ? {
          userId: getUser?._id as Id<"users">,
          orgId: currentOrg?._id as Id<"organizations">,
          courseId: course._id,
        }
      : "skip",
  );
  const alreadyEnrolled = useQuery(
    api.enrollments.getUserEnrolledCourse,
    !organization && getUser && course
      ? {
          courseId: course._id,
        }
      : "skip",
  );
  const owner = getUser?._id === course?.authorId;
  const pageId = course?.pages.find(
    (p) => p.pageOrder === Number(pageOrder),
  )?.pageId;
  const title = course?.pages.find((p) => p.pageId === pageId)?.pageTitle;
  const prevTopicTitle =
    Number(pageOrder) === 1
      ? ""
      : course?.pages.find((p) => p.pageOrder === Number(pageOrder) - 1)
          ?.pageTitle;
  const nextTopicTitle = course?.pages.find(
    (p) => p.pageOrder === Number(pageOrder) + 1,
  )?.pageTitle;
  const pageContent = useQuery(
    api.pages.getPageContent,
    user && pageId ? { pageId } : "skip",
  );

  const updateProgress = useMutation(api.progress.updateProgress);
  const initiateProgress = useMutation(api.progress.initiateProgress);

  const isLoading = organization
    ? !(userAssigned === true && !!pageId)
    : !(alreadyEnrolled === true && !!pageId);

  const mainHeaderRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    mainHeaderRef.current = document.querySelector(
      "#eduropy-main-header-element",
    );
  }, []);

  useEffect(() => {
    if (
      course === null ||
      (course && pageId === null) ||
      (course && course.status !== "published")
    ) {
      notFound();
    }
    if (organization) {
      if (userAssigned === true) {
        if (pageId) {
          initiateProgress({
            userId: getUser!._id as Id<"users">,
            courseId: course!._id as Id<"courses">,
            orgId: currentOrg?._id,
          });
        }
      } else if (userAssigned === false) {
        router.push(`/courses/${courseSlug}`);
      }
    } else {
      if (alreadyEnrolled === false) {
        router.push(`/courses/${courseSlug}`);
      } else if (alreadyEnrolled === true) {
        if (pageId) {
          initiateProgress({
            userId: getUser!._id as Id<"users">,
            courseId: course!._id as Id<"courses">,
          });
        }
      }
    }
  }, [
    course,
    pageId,
    alreadyEnrolled,
    courseSlug,
    router,
    organization,
    userAssigned,
    initiateProgress,
    getUser,
    currentOrg?._id,
  ]);

  if (currentOrg && checkCourseOrg === false) {
    return null;
  }
  return (
    <section
      className="flex flex-col flex-nowrap justify-start size-full"
      style={{
        maxHeight: `calc(100vh - ${mainHeaderRef.current?.clientHeight ?? 0}px)`,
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
        <>
          <Editor
            resolver={{
              TextComponent,
              ImageComponent,
              ContainerComponent,
              CodeBlockComponent,
              YtComponent,
              Element,
              PdfComponent,
              QuizComponent,
              VideoComponent,
            }}
            enabled={false}
          >
            <EditorHeader
              courseSlug={courseSlug}
              pageOrder={pageOrder}
              courseId={course?._id}
              pageId={pageId}
              title={title}
              owner={owner}
              pageContent={pageContent!}
            />
            <div className="size-full flex flex-row h-full overflow-y-scroll relative">
              <article className="w-full md:w-3/4 overflow-x-hidden mx-auto px-6">
                <Frame>
                  <Element canvas is={ContainerComponent} />
                </Frame>
              </article>
            </div>
          </Editor>
          <div className="flex flex-col md:flex-row md:flex-nowrap items-center justify-between w-full md:w-[70%] mx-auto px-6 my-6 gap-3">
            {Number(pageOrder) !== 1 && (
              <Button
                onClick={() => {
                  router.push(
                    `/courses/${courseSlug}/learn/${Number(pageOrder) - 1}`,
                  );
                }}
                variant={"outline"}
                className="w-full md:w-1/2 flex justify-start items-center py-7 pr-5 gap-4"
              >
                <div className="bg-gradient-to-b from-blue-400 to-blue-700 rounded-full p-2 shadow-lg">
                  <ChevronLeft color="#fff" />
                </div>
                <div className="flex flex-col items-start">
                  <small className="uppercase tracking-wider font-bold text-zinc-400">
                    {t("previous")}
                  </small>
                  <p className="text-base text-left break-words whitespace-break-spaces line-clamp-1">
                    {prevTopicTitle}
                  </p>
                </div>
              </Button>
            )}
            {course?.pages.length === Number(pageOrder) ? (
              <Button
                onClick={() => {
                  if (getUser && course) {
                    updateProgress({
                      userId: getUser._id as Id<"users">,
                      courseId: course._id as Id<"courses">,
                      finishedPageId: pageId as Id<"pages">,
                    });
                  }
                  router.push(`/courses/${courseSlug}/` as Route);
                }}
                variant={"outline"}
                className="w-full md:w-1/2 flex justify-between items-center py-7 px-5 border-blue-300 bg-blue-100 hover:bg-blue-200"
              >
                <p className="text-blue-600">{t("completeCourse")}</p>
                <div className="bg-gradient-to-b from-blue-400 to-blue-700 rounded-full p-2 shadow-lg">
                  <svg viewBox="0 0 16 16" fill="#fff">
                    <path
                      d="M15.15860625 1.47260625c-0.22360625 -0.1015375 -0.48589375 -0.06323125 -0.67113125 0.098 -2.1952875 1.89893125 -4.0550125 0.978475 -6.21031875 -0.08859375C6.04423125 0.37574375 3.5125875 -0.87635625 0.68850625 1.57060625c-0.1365125 0.11833125 -0.215375 0.28976875 -0.21639375 0.47041875v13.17175c0.00048125 0.4828375 0.52346875 0.7840875 0.94138125 0.54225625 0.1935625 -0.1120125 0.31284375 -0.31861875 0.31306875 -0.54225625V11.745c2.100425 -1.6590125 3.90996875 -0.76443125 5.99393125 0.26735625 1.2858125 0.63585 2.6704125 1.32109375 4.15536875 1.32109375 1.0921625 0 2.23763125 -0.37241875 3.43563125 -1.4112625 0.1365125 -0.118325 0.215375 -0.2897625 0.21639375 -0.47041875V2.041025c-0.00129375 -0.2454 -0.1455875 -0.4675 -0.369275 -0.56841875ZM1.7265625 10.2294625v-3.96406875c1.32109375 -0.8843875 2.55908125 -0.90869375 3.76335625 -0.57548125v4.0565875c-1.1862375 -0.29871875 -2.44069375 -0.2799 -3.76335625 0.4829625ZM5.48991875 1.63881875c0.72523125 0.22188125 1.4590875 0.58410625 2.230575 0.96593125 0.88281875 0.43670625 1.8119 0.89614375 2.7872375 1.14155v4.05658125c1.2034875 0.3332125 2.441475 0.3089125 3.76335625 -0.5762625v3.9287875c-1.32266875 1.04433125 -2.530075 1.07569375 -3.76335625 0.698575v-4.0511c-1.69508125 -0.47041875 -3.32273125 -1.64646875 -5.0178125 -2.11296875Z"
                      strokeWidth="0.0625"
                    />
                  </svg>
                </div>
              </Button>
            ) : (
              <Button
                onClick={() => {
                  if (getUser && course) {
                    updateProgress({
                      userId: getUser._id as Id<"users">,
                      courseId: course._id as Id<"courses">,
                      finishedPageId: pageId as Id<"pages">,
                    });
                  }
                  router.push(
                    `/courses/${courseSlug}/learn/${Number(pageOrder) + 1}`,
                  );
                }}
                variant={"outline"}
                className="w-full md:w-1/2 flex justify-end ml-auto items-center py-7 pl-5 gap-4 truncate"
              >
                <div className="flex flex-col items-end">
                  <small className="uppercase tracking-wider font-bold text-zinc-400">
                    {t("next")}
                  </small>
                  <p className="text-base text-left break-words whitespace-break-spaces line-clamp-1">
                    {nextTopicTitle}
                  </p>
                </div>
                <div className="bg-gradient-to-b from-blue-400 to-blue-700 rounded-full p-2 shadow-lg">
                  <ChevronRight color="#fff" />
                </div>
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
