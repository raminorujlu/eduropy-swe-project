// src/app/(home)/@orgDashboard/page.tsx

"use client";

import { useOrganization, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import OrganizationGroups from "./groups";
import OrganizationCourses from "./courses";
import OrganizationMembers from "./members";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { useTranslations } from "next-intl";
import AskKnowledge from "@/components/enterprise/ask-knowledge";

export default function OrganizationDashboard() {
  const t = useTranslations("dashboard.organization");
  const { organization } = useOrganization();
  const { user } = useUser();
  const currentUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : "skip",
  );
  const currentOrg = useQuery(
    api.organizations.getOrgByClerkId,
    organization ? { orgClerkId: organization.id } : "skip",
  );
  const isAdmin =
    currentOrg?.admins.includes(currentUser?._id as Id<"users">) ?? false;

  return (
    <section className="w-full flex flex-col gap-6">
      <div className="w-full flex flex-row space-x-4 justify-center items-center">
        <Image
          src={organization?.imageUrl as string}
          width={100}
          height={100}
          className="size-16 rounded-lg"
          alt={`${organization?.name} Logo`}
        />
        <h1 className="font-bold text-3xl text-center tracking-tight">
          {organization?.name}
        </h1>
      </div>
      <AskKnowledge
        isAdmin={isAdmin}
        orgId={currentOrg?._id as Id<"organizations">}
      />
      <div className="w-full flex items-center justify-center">
        <Tabs defaultValue="groups" className="w-full">
          <TabsList className="w-full flex [&>*]:flex-1 [&>*]:h-10 [&>*]:rounded-full [&>*]:uppercase [&>*]:font-bold py-6 px-1 rounded-full border">
            <TabsTrigger value="groups">{t("groups.tabTitle")}</TabsTrigger>
            <TabsTrigger value="courses">{t("courses.tabTitle")}</TabsTrigger>
            <TabsTrigger value="members">{t("members.tabTitle")}</TabsTrigger>
          </TabsList>
          <TabsContent value="groups">
            <OrganizationGroups
              isAdmin={isAdmin}
              currentUserId={currentUser?._id as Id<"users">}
            />
          </TabsContent>
          <TabsContent value="courses">
            <OrganizationCourses isAdmin={isAdmin} />
          </TabsContent>
          <TabsContent value="members">
            <OrganizationMembers isAdmin={isAdmin} />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
