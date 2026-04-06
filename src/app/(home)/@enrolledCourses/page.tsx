"use client";

import { useUser } from "@clerk/nextjs";
import { useConvexAuth, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CourseCard from "@/components/course-card";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

export default function EnrolledCourses() {
  const t = useTranslations("dashboard.enrolledCourses");
  const { user } = useUser();
  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user?.id } : "skip",
  );
  const {
    results: enrolledCourses,
    status,
    loadMore,
    isLoading,
  } = usePaginatedQuery(
    api.enrollments.getAllEnrollmentsByUser,
    isAuthenticated ? {} : "skip",
    { initialNumItems: 10 },
  );
  return (
    <section className="w-full flex flex-col">
      <div className="w-full flex flex-nowrap justify-between items-center">
        <h1 className="uppercase font-semibold text-zinc-400 text-lg">
          {t("title")}
        </h1>
        {enrolledCourses.length > 3 && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant={"ghost"}
                size={"sm"}
                className="font-semibold uppercase text-zinc-400"
              >
                {t("seeAll")}
              </Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 lg:min-w-[1000px] h-4/5 rounded-xl">
              <DialogHeader>
                <DialogTitle>{t("title")}</DialogTitle>
              </DialogHeader>
              <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-4 overflow-y-auto">
                {enrolledCourses &&
                  enrolledCourses.map((course) => (
                    <CourseCard
                      key={course.enrollmentId}
                      enrollment={true}
                      courseId={course._id!}
                      coursePagesLength={course.pages?.length}
                      courseSlug={course.slug!}
                      courseAuthor={course.authorName!}
                      courseTitle={course.title!}
                      coursePrice={course.price!}
                      courseThumbnail={course.thumbnail!}
                      owner={currentUser?._id === course.authorId}
                      courseStatus={course.status}
                      coursePublishedDate={course.publishedDate}
                    />
                  ))}
              </div>
              {status === "CanLoadMore" && (
                <Button
                  disabled={isLoading}
                  variant={"ghost"}
                  onClick={() => loadMore(10)}
                >
                  {t("loadMore")}
                </Button>
              )}
            </DialogContent>
          </Dialog>
        )}
      </div>
      <div className="w-full flex items-end justify-center">
        {isLoading ? (
          <Loader2
            className="animate-spin text-zinc-400 mt-6"
            strokeWidth={1.25}
          />
        ) : enrolledCourses.length !== 0 ? (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-4">
            {enrolledCourses &&
              [...enrolledCourses.slice(0, 3)].map((course) => (
                <CourseCard
                  key={course.enrollmentId!}
                  enrollment={true}
                  courseId={course._id!}
                  coursePagesLength={course.pages?.length}
                  courseSlug={course.slug!}
                  courseAuthor={course.authorName!}
                  courseTitle={course.title!}
                  coursePrice={course.price!}
                  courseThumbnail={course.thumbnail!}
                  owner={currentUser?._id === course.authorId}
                  courseStatus={course.status}
                  coursePublishedDate={course.publishedDate}
                />
              ))}
          </div>
        ) : (
          <div className="w-full grid place-items-center bg-muted h-48 rounded-2xl mt-3">
            <p className="text-center w-full text-zinc-400">{t("noCourse")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
