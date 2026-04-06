"use client";
import Image from "next/image";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { useTranslations } from "next-intl";

export function FeatureSection() {
  const t = useTranslations("landingPage.features");
  return (
    <section
      id="features"
      className="flex flex-col items-center justify-center w-full relative px-5 md:px-10 py-20 bg-white dark:bg-stone-950 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-medium text-stone-900 mb-6">
            {t("title")}
          </h2>
        </div>

        <ul className="grid grid-cols-1 grid-rows-none gap-8 md:grid-cols-2 md:grid-rows-3 lg:gap-12 xl:max-h-[34rem] xl:grid-rows-2 w-full">
          <li className="min-h-[14rem] list-none relative">
            <div className="relative h-full rounded-2xl shadow-lg border p-2 md:rounded-3xl md:p-3">
              <GlowingEffect
                blur={0}
                borderWidth={3}
                spread={80}
                glow={true}
                disabled={false}
                proximity={64}
                inactiveZone={0.01}
              />
              <div className="border-0.75 bg-transparent relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl p-6 md:p-6">
                <div className="relative flex flex-1 flex-col justify-between gap-3">
                  <div className="space-y-3 relative z-0">
                    <h3 className=" pt-0.5 font-sans text-xl/[1.375rem] font-medium text-balance text-black md:text-2xl/[1.875rem]">
                      {t("card-1.title")}
                    </h3>
                    <Image
                      src="/chat.webp"
                      unoptimized
                      alt="Describe"
                      className="w-52 absolute right-0 -translate-y-1/2 top-1/2 z-[-1]"
                      width={64}
                      height={64}
                    />
                    <h2 className="font-sans text-black w-1/2">
                      {t("card-1.description")}
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </li>
          <li className="min-h-[14rem] list-none relative">
            <div className="relative h-full rounded-2xl shadow-lg border p-2 md:rounded-3xl md:p-3">
              <GlowingEffect
                blur={0}
                borderWidth={3}
                spread={80}
                glow={true}
                disabled={false}
                proximity={64}
                inactiveZone={0.01}
              />
              <div className="border-0.75 relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl p-6 md:p-6 dark:shadow-[0px_0px_27px_0px_#2D2D2D]">
                <div className="relative flex flex-1 flex-col justify-between gap-3">
                  <div className="space-y-3 relative z-0">
                    <h3 className=" pt-0.5 font-sans text-xl/[1.375rem] font-medium text-balance text-black md:text-2xl/[1.875rem] dark:text-white">
                      {t("card-2.title")}
                    </h3>
                    <Image
                      src="/elements.webp"
                      unoptimized
                      alt="Describe"
                      className="w-44 absolute right-0 -translate-y-1/2 top-1/2 z-[-1]"
                      width={64}
                      height={64}
                    />
                    <h2 className="font-sans text-black w-1/2">
                      {t("card-2.description")}
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </li>
          <li className="min-h-[14rem] list-none relative">
            <div className="relative h-full rounded-2xl shadow-lg border p-2 md:rounded-3xl md:p-3">
              <GlowingEffect
                blur={0}
                borderWidth={3}
                spread={80}
                glow={true}
                disabled={false}
                proximity={64}
                inactiveZone={0.01}
              />
              <div className="border-0.75 relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl p-6 md:p-6 dark:shadow-[0px_0px_27px_0px_#2D2D2D]">
                <div className="relative flex flex-1 flex-col justify-between gap-3">
                  <div className="space-y-3 relative z-0">
                    <h3 className=" pt-0.5 font-sans text-xl/[1.375rem] font-medium text-balance text-black md:text-2xl/[1.875rem] dark:text-white">
                      {t("card-3.title")}
                    </h3>
                    <Image
                      src="/edit.webp"
                      unoptimized
                      alt="Describe"
                      className="w-52 absolute -right-4 -translate-y-1/2 top-1/2 z-[-1] opacity-45"
                      width={64}
                      height={64}
                    />
                    <h2 className="font-sans text-black">
                      {t("card-3.description")}
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </li>
          <li className="min-h-[14rem] list-none relative">
            <div className="relative h-full rounded-2xl shadow-lg border p-2 md:rounded-3xl md:p-3">
              <GlowingEffect
                blur={0}
                borderWidth={3}
                spread={80}
                glow={true}
                disabled={false}
                proximity={64}
                inactiveZone={0.01}
              />
              <div className="border-0.75 relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl p-6 md:p-6 dark:shadow-[0px_0px_27px_0px_#2D2D2D]">
                <div className="relative flex flex-1 flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-start justify-start w-full">
                      <h3 className=" pt-0.5 font-sans text-xl/[1.375rem] font-medium text-balance text-black md:text-2xl/[1.875rem] dark:text-white">
                        {t("card-4.title")}
                      </h3>
                      <Image
                        src="/speed.webp"
                        unoptimized
                        alt="Describe"
                        className="w-12 -mb-4 -mt-2"
                        width={64}
                        height={64}
                      />
                    </div>
                    <h2 className="font-sans text-black w-1/2">
                      {t("card-4.description")}
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
