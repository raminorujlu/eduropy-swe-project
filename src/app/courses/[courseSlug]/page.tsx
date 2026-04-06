// src/app/courses/[courseSlug]/page.tsx

"use client";

import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useState, useEffect, use } from "react";
import { notFound, useRouter } from "next/navigation";
import CoursePageCard from "@/components/course-page-card";
import { Id } from "../../../../convex/_generated/dataModel";
import "react-advanced-cropper/dist/style.css";
import { Separator } from "@/components/ui/separator";
import { LoaderCircle, Image as ImgIcon, Loader2 } from "lucide-react";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useOrganization, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import type { Route } from "next";
import { useTranslations } from "next-intl";

interface ICoursePage {
  pageId: Id<"pages">;
  pageTitle: string;
  pageOrder: number;
}

export default function CourseDetailsPage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const t = useTranslations("courseDetailsPage");
  const { courseSlug } = use(params);
  const router = useRouter();
  const { user } = useUser();
  const { organization } = useOrganization();

  const currentUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : "skip",
  );
  const currentOrg = useQuery(
    api.organizations.getOrgById,
    organization
      ? {
          orgId: currentUser?.organizationId as Id<"organizations">,
        }
      : "skip",
  );
  const course = useQuery(api.courses.getCourseBySlug, { slug: courseSlug });

  const checkCourseOrg = useQuery(
    api.courses.checkCourseOrg,
    organization && course
      ? {
          orgId: currentUser?.organizationId as Id<"organizations">,
          courseId: course?._id as Id<"courses">,
        }
      : "skip",
  );
  const userAssigned = useQuery(
    api.courseAssignments.checkUserAssigned,
    organization && course
      ? {
          userId: currentUser?._id as Id<"users">,
          orgId: currentOrg?._id as Id<"organizations">,
          courseId: course._id,
        }
      : "skip",
  );
  const alreadyEnrolled = useQuery(
    api.enrollments.getUserEnrolledCourse,
    organization === null && currentUser && course?._id
      ? {
          courseId: course._id,
        }
      : "skip",
  );

  const payment = useQuery(
    api.payments.getPaymentStatusByCourse,
    organization === null && course && currentUser
      ? {
          courseId: course?._id as Id<"courses">,
          enrollerId: currentUser?._id as Id<"users">,
        }
      : "skip",
  );
  const owner = currentUser?._id === course?.authorId;
  const courseThumbnail = useQuery(api.courses.getThumbnail, {
    storageId: course?.thumbnail,
  });
  const checkPaymentStatus = useAction(api.paymentFunctions.checkPaymentStatus);

  const userProgress = useQuery(
    api.progress.getUserProgress,
    currentUser && course
      ? {
          userId: currentUser._id as Id<"users">,
          courseId: course._id,
        }
      : "skip",
  );
  const initiateProgress = useMutation(api.progress.initiateProgress);

  const [isLoading, setIsLoading] = useState(!course);
  const [btnLoading, setBtnLoading] = useState(false);

  const handlePurchase = async () => {
    const res = await fetch("/odenis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: course?.price,
        courseId: course?._id,
        authorId: course?.authorId,
        enrollerId: currentUser?._id,
      }),
    });

    if (!res.ok) {
      console.error("Payment initiation failed");
      return;
    }
    const { redirect_url } = await res.json();
    window.location.href = redirect_url;
  };

  const handleRedirect = async (orgId?: Id<"organizations">) => {
    try {
      setBtnLoading(true);
      if (userProgress === null) {
        if (orgId) {
          await initiateProgress({
            userId: currentUser?._id as Id<"users">,
            courseId: course?._id as Id<"courses">,
            orgId,
          });
        } else {
          await initiateProgress({
            userId: currentUser?._id as Id<"users">,
            courseId: course?._id as Id<"courses">,
          });
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      router.push(`/courses/${courseSlug}/learn/1`);
      setBtnLoading(false);
    }
  };

  useEffect(() => {
    if (
      (course === null || (course && course.status !== "published")) &&
      !owner
    ) {
      notFound();
    }
    if (organization && checkCourseOrg === false) {
      router.push(`/`);
    }
    if (course) {
      setIsLoading(false);
    }
    if (organization === null && course && payment?.status === "pending") {
      checkPaymentStatus({
        price: course.price,
        courseId: course._id,
        authorId: course.authorId,
        enrollerId: currentUser?._id as Id<"users">,
        orderId: payment.orderId,
      });
    }
  }, [
    course,
    currentUser?._id,
    payment?.orderId,
    payment?.status,
    checkPaymentStatus,
    organization,
    checkCourseOrg,
    router,
    owner,
  ]);
  return (
    <section
      className={cn(
        "flex items-center justify-center gap-3 w-11/12 md:w-2/3 mx-auto px-3 py-12",
        !user && "mt-6",
      )}
    >
      {isLoading ? (
        <LoaderCircle
          size={64}
          strokeWidth={1}
          className="animate-spin text-zinc-400 mt-12"
        />
      ) : (
        <div className="w-full space-y-4">
          <div className="flex flex-col lg:flex-row-reverse lg:flex-nowrap space-y-4 lg:gap-x-6 items-center [&>*]:flex-1 justify-center">
            {courseThumbnail ? (
              <Image
                className="rounded-lg border aspect-video w-full"
                src={courseThumbnail}
                alt={course?.title ?? ""}
                width={320}
                height={180}
              />
            ) : (
              <div className="flex flex-col items-center size-full justify-center bg-zinc-100 aspect-video rounded-lg">
                <ImgIcon className="size-20 text-zinc-400" strokeWidth={1.5} />
              </div>
            )}
            <h3 className="text-lg lg:text-3xl font-semibold line-clamp-5 break-all">
              {course?.title}
            </h3>
          </div>
          {!organization && (
            <div className="w-min flex items-start group">
              <p className="text-2xl font-light bg-green-100 text-green-600 px-3.5 py-0.5 rounded-full">
                {course?.price}₼
              </p>
            </div>
          )}
          <Separator />
          <div className="w-full flex flex-col flex-nowrap space-x-3 justify-start">
            <div className="flex-1 relative group">
              <p className="w-full h-64 whitespace-pre-wrap overflow-y-scroll">
                {course?.description.length === 0
                  ? t("emptyDescription")
                  : course?.description}
              </p>
            </div>
          </div>
          <Separator orientation="horizontal" />
          {owner ? (
            <Link href={`/courses/${courseSlug}/create` as Route}>
              <Button variant={"secondary"} className="mt-4">
                {t("edit")}
              </Button>
            </Link>
          ) : alreadyEnrolled ? (
            <Button
              onClick={() => handleRedirect()}
              className="mx-auto mt-4"
              variant={"secondary"}
              disabled={btnLoading}
            >
              {btnLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : !userProgress || userProgress.completedPages.length === 0 ? (
                t("startCourse")
              ) : (
                t("continueCourse")
              )}
            </Button>
          ) : !organization ? (
            <Button
              onClick={() => {
                setBtnLoading(true);
                if (!user) {
                  router.push(`/sign-up` as Route);
                } else {
                  handlePurchase();
                }
              }}
              disabled={btnLoading}
            >
              {btnLoading ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                t("enroll")
              )}
            </Button>
          ) : (
            organization &&
            userAssigned && (
              <Button
                variant={"secondary"}
                onClick={() => handleRedirect(currentOrg?._id)}
                className="mx-auto mt-4"
              >
                {!userProgress || userProgress.completedPages.length === 0
                  ? t("startCourse")
                  : t("continueCourse")}
              </Button>
            )
          )}
          <div className="flex flex-col justify-start items-stretch flex-1 mx-auto space-y-3">
            {course?.pages.map((coursePage: ICoursePage, index) => (
              <div key={coursePage.pageId} className="relative size-full">
                <CoursePageCard
                  finishedPage={userProgress?.completedPages.includes(
                    coursePage.pageId,
                  )}
                  courseSlug={courseSlug}
                  pageTitle={coursePage.pageTitle}
                  pageOrder={index + 1}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
