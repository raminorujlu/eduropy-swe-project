"use client";

import { useConvexAuth, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import CourseCard from "@/components/course-card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export default function PublishedCourses() {
  const t = useTranslations("dashboard.publishedCourses");
  const { user } = useUser();
  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user?.id } : "skip",
  );
  const {
    results: courses,
    status,
    loadMore,
    isLoading,
  } = usePaginatedQuery(
    api.courses.getAllCoursesByUser,
    isAuthenticated ? {} : "skip",
    { initialNumItems: 10 },
  );
  return (
    <section className="w-full flex flex-col">
      <div className="w-full flex flex-nowrap justify-between items-center">
        <h1 className="uppercase font-semibold text-zinc-400 text-lg">
          {t("title")}
        </h1>
        {courses.length > 3 && (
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
                <DialogTitle className="uppercase">{t("title")}</DialogTitle>
              </DialogHeader>
              <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-4 overflow-y-auto">
                {courses.map((course) => (
                  <CourseCard
                    key={course._id}
                    courseAuthor={course.authorName}
                    courseTitle={course.title}
                    coursePrice={course.price}
                    courseSlug={course.slug}
                    courseThumbnail={course.thumbnail!}
                    numberOfEnrolledUser={course.numberOfEnrolledStudents}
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
        ) : courses.length !== 0 ? (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-2">
            {[...courses.slice(0, 3)].map((course) => (
              <CourseCard
                key={course._id}
                courseAuthor={course.authorName}
                courseTitle={course.title}
                coursePrice={course.price}
                courseSlug={course.slug}
                courseThumbnail={course.thumbnail!}
                numberOfEnrolledUser={course.numberOfEnrolledStudents}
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
