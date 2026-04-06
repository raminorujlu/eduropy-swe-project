"use client";
import { useUser } from "@clerk/nextjs";
import { useConvexAuth } from "convex/react";
import { useTranslations } from "next-intl";

export default function HomePage() {
  const t = useTranslations("dashboard");
  const { user } = useUser();
  const { isAuthenticated } = useConvexAuth();
  if (isAuthenticated) {
    return (
      <h1 className="text-3xl font-semibold">
        {t("welcome", { name: user?.firstName ?? "" })}
      </h1>
    );
  }
}
