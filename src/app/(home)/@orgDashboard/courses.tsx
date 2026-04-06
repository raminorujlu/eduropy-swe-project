"use client";

import { usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useOrganization, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ChevronDown, Search } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Input } from "@/components/ui/input";
import CourseCard from "@/components/course-card";
import { Id } from "../../../../convex/_generated/dataModel";
import { useTranslations } from "next-intl";

export default function OrganizationCourses({ isAdmin }: { isAdmin: boolean }) {
  const t = useTranslations("dashboard.organization");
  const { organization } = useOrganization();
  const { user } = useUser();
  const getUser = useQuery(api.users.getUser, { clerkId: user?.id as string });
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const {
    results: courses,
    status,
    loadMore,
    isLoading,
  } = usePaginatedQuery(
    api.courses.getCoursesByOrg,
    isAdmin ? { orgId: organization?.id as string } : "skip",
    { initialNumItems: 10 },
  );
  const {
    results: searchedCourses,
    status: searchStatus,
    loadMore: searchLoadMore,
    isLoading: searchIsLoading,
  } = usePaginatedQuery(
    api.courses.searchOrgCourses,
    isAdmin
      ? { orgClerkId: organization?.id as string, courseTitle: deferredSearch }
      : "skip",
    { initialNumItems: 10 },
  );

  const groupsOfUser = useQuery(
    api.groupMembers.getGroupsOfUser,
    !isAdmin
      ? {
          userId: getUser?._id as Id<"users">,
        }
      : "skip",
  );
  const coursesForUserGroups = useQuery(
    api.courseAssignments.getCoursesByGroups,
    !isAdmin
      ? {
          groups: groupsOfUser as Array<{
            groupId: Id<"groups">;
            groupName: string;
          }>,
        }
      : "skip",
  );
  return (
    <section className="w-full py-4">
      <div className="w-full flex flex-row items-center justify-between space-x-6">
        <div className="flex-1 relative">
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full bg-white"
            placeholder={t("courses.searchInput")}
          />
          <Search
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
            size={20}
          />
        </div>
      </div>
      {!isAdmin && (
        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4 py-4">
          {coursesForUserGroups?.map((course) => (
            <CourseCard
              key={course._id}
              courseAuthor={course.authorName}
              courseTitle={course.title}
              coursePrice={course.price}
              courseSlug={course.slug}
              courseThumbnail={course.thumbnail!}
              numberOfEnrolledUser={course.numberOfEnrolledStudents}
              owner={getUser?._id === course.authorId}
              courseStatus={course.status}
              coursePublishedDate={course.publishedDate}
            />
          ))}
        </div>
      )}
      {isAdmin && (
        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4 py-4">
          {deferredSearch
            ? searchedCourses.map((sCourse) => (
                <CourseCard
                  key={sCourse._id}
                  courseAuthor={sCourse.authorName}
                  courseTitle={sCourse.title}
                  coursePrice={sCourse.price}
                  courseSlug={sCourse.slug}
                  courseThumbnail={sCourse.thumbnail!}
                  numberOfEnrolledUser={sCourse.numberOfEnrolledStudents}
                  owner={getUser?._id === sCourse.authorId}
                  courseStatus={sCourse.status}
                  coursePublishedDate={sCourse.publishedDate}
                />
              ))
            : courses.map((course) => (
                <CourseCard
                  key={course._id}
                  courseAuthor={course.authorName}
                  courseTitle={course.title}
                  coursePrice={course.price}
                  courseSlug={course.slug}
                  courseThumbnail={course.thumbnail!}
                  numberOfEnrolledUser={course.numberOfEnrolledStudents}
                  owner={getUser?._id === course.authorId}
                  courseStatus={course.status}
                  coursePublishedDate={course.publishedDate}
                />
              ))}
        </div>
      )}
      {!deferredSearch && status === "CanLoadMore" && (
        <Button
          disabled={isLoading}
          className="mx-auto mt-6"
          variant={"ghost"}
          onClick={() => loadMore(10)}
        >
          Daha çox <ChevronDown />
        </Button>
      )}
      {deferredSearch && searchStatus === "CanLoadMore" && (
        <Button
          disabled={searchIsLoading}
          className="mx-auto mt-6"
          variant={"ghost"}
          onClick={() => searchLoadMore(10)}
        >
          Daha çox <ChevronDown />
        </Button>
      )}
    </section>
  );
}
