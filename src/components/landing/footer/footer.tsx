"use client";

import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { useMediaQuery } from "@/hooks/use-media-query";
import { ChevronRightIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import Image from "next/image";
import type { Route } from "next";
import { useTranslations } from "next-intl";

export function FooterSection() {
  const tablet = useMediaQuery("(max-width: 1024px)");
  const t = useTranslations("landingPage.footer");

  return (
    <footer
      id="footer"
      className="w-full pb-0 bg-gradient-to-br from-stone-50 to-indigo-50/30 dark:from-stone-900 dark:to-indigo-950/30"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between p-10">
        <div className="flex flex-col items-start justify-start gap-y-6 max-w-sm">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative">
              <div className="flex flex-nowrap">
                <Image
                  src={"/eduropy.svg"}
                  alt="Eduropy Logo"
                  width={32}
                  height={32}
                  className="object-contain"
                />
              </div>
            </div>
            <span className="text-2xl font-normal -ml-2 tracking-tighter">
              Eduropy
            </span>
          </Link>
          <p className="text-stone-600 dark:text-stone-400 font-normal leading-relaxed ">
            {t("slogan")}
          </p>
        </div>
        <div className="pt-5 md:w-1/2">
          <div className="flex flex-col items-start justify-start md:flex-row md:items-center md:justify-between gap-y-5 lg:pl-10">
            <ul className="flex flex-col gap-y-3">
              <li className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
                {t("columns.company")}
              </li>
              <li className="group inline-flex cursor-pointer items-center justify-start gap-1 text-sm text-stone-600 dark:text-stone-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200">
                <Link href={"#" as Route}>{t("columns.about")}</Link>
                <div className="flex size-4 items-center justify-center border border-stone-300 dark:border-stone-600 rounded translate-x-0 transform opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100 group-hover:border-indigo-400">
                  <ChevronRightIcon className="h-3 w-3 text-indigo-600" />
                </div>
              </li>
              <li className="group inline-flex cursor-pointer items-center justify-start gap-1 text-sm text-stone-600 dark:text-stone-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200">
                <Link href={"#" as Route}>{t("columns.privacyPolicy")}</Link>
                <div className="flex size-4 items-center justify-center border border-stone-300 dark:border-stone-600 rounded translate-x-0 transform opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100 group-hover:border-indigo-400">
                  <ChevronRightIcon className="h-3 w-3 text-indigo-600" />
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-stone-200 dark:border-stone-700 mt-12 pt-8 pb-4">
        <div className="text-center text-stone-600 dark:text-stone-400 text-sm">
          {t("rightsReserved", { year: new Date().getFullYear() })}
        </div>
      </div>
      <div className="w-full h-32 md:h-48 relative mt-12 z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-stone-50 dark:to-stone-900 z-10 from-40%" />
        <div className="absolute inset-0 mx-6">
          <FlickeringGrid
            text="EDUROPY"
            fontSize={tablet ? 50 : 70}
            className="h-full w-full"
            squareSize={2}
            gridGap={tablet ? 2 : 3}
            color="#6366F1"
            maxOpacity={0.2}
            flickerChance={0.1}
          />
        </div>
      </div>
    </footer>
  );
}
