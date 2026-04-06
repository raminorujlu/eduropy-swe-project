"use client";

import CourseCard from "@/components/course-card";
import { Button } from "@/components/ui/button";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { useOrganization } from "@clerk/nextjs";
import FullScreenLoading from "@/components/full-screen-loading";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function CoursesPage() {
  const { organization } = useOrganization();
  const router = useRouter();
  const t = useTranslations("marketplacePage");
  const {
    results: courses,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.courses.getMarketplaceCourses,
    !organization ? {} : "skip",
    { initialNumItems: 10 },
  );
  useEffect(() => {
    if (organization) {
      router.push("/");
    }
  }, [organization, router]);
  return status === "LoadingFirstPage" ? (
    <FullScreenLoading />
  ) : (
    <section className="w-11/12 lg:w-2/3 p-3 mx-auto flex flex-col items-center justify-start">
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 my-3">
        {courses.length === 0 && (
          <p className="text-center w-full text-zinc-400 col-span-3">
            {t("soon")}
          </p>
        )}
        {courses?.map((course: Doc<"courses">) => (
          <CourseCard
            key={course._id}
            courseSlug={course.slug}
            courseThumbnail={course.thumbnail!}
            courseTitle={course.title}
            courseAuthor={course.authorName}
            coursePrice={course.price}
            coursePublishedDate={course.publishedDate}
          />
        ))}
      </div>
      {status === "CanLoadMore" && (
        <Button className="mt-4" variant={"ghost"} onClick={() => loadMore(10)}>
          {t("seeMore")}
        </Button>
      )}
    </section>
  );
}
