"use client";

import Link from "next/link";
import type { Route } from "next";
import { useTranslations } from "next-intl";

export function CTASection() {
  const t = useTranslations("landingPage.cta");
  return (
    <section
      id="cta"
      className="flex flex-col items-center justify-center w-full py-20"
    >
      <div className="w-full max-w-4xl mx-auto text-center">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#00d9ff] via-[#011efc] to-[#dd00ff] p-12 md:p-16 shadow-2xl">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent_50%)]"></div>
          </div>
          <div className="relative z-10 flex flex-col items-center justify-center gap-8">
            <h2 className="text-white max-w-3xl text-center text-3xl md:text-4xl font-semibold tracking-tight text-balance">
              {t("title")}
            </h2>
            <p className="text-white/90 text-md md:text-lg max-w-2xl text-center  leading-relaxed font-light">
              {t("description")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <Link
                href={"/sign-up" as Route}
                className="bg-gradient-to-b from-white via-white to-gray-400 font-medium text-md h-10 px-6 rounded-full flex items-center justify-center shadow-lg active:shadow-none transition-all duration-150 active:scale-[0.97] "
              >
                {t("button")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
