"use client";

import { Fragment, ReactNode } from "react";
import { Authenticated, Unauthenticated, useConvexAuth } from "convex/react";
import FullScreenLoading from "@/components/full-screen-loading";
import { useOrganization } from "@clerk/nextjs";
export default function DashboardLayout({
  children,
  enrolledCourses,
  publishedCourses,
  landing,
  orgDashboard,
}: Readonly<{
  children: ReactNode;
  enrolledCourses: ReactNode;
  publishedCourses: ReactNode;
  landing: ReactNode;
  orgDashboard: ReactNode;
}>) {
  const { isLoading } = useConvexAuth();
  const { organization } = useOrganization();
  if (isLoading) return <FullScreenLoading />;
  return (
    <>
      <Authenticated>
        {organization ? (
          <div className="flex flex-col items-start justify-start space-y-4 w-11/12 lg:w-5/6 mx-auto py-5">
            {orgDashboard}
          </div>
        ) : (
          <div className="flex flex-col items-start justify-start space-y-4 w-11/12 lg:w-2/3 mx-auto py-5">
            <Fragment key="children">{children}</Fragment>
            <Fragment key={"published"}>{publishedCourses}</Fragment>
            <Fragment key={"enrolled"}>{enrolledCourses}</Fragment>
          </div>
        )}
      </Authenticated>
      <Unauthenticated>{landing}</Unauthenticated>
    </>
  );
}
