"use client";

import { FifthBentoAnimation } from "@/components/fifth-bento-animation";
import { FirstBentoAnimation } from "@/components/first-bento-animation";
import { FourthBentoAnimation } from "@/components/fourth-bento-animation";
import { SecondBentoAnimation } from "@/components/second-bento-animation";
import { SectionHeader } from "@/components/section-header";
import { SixthBentoAnimation } from "@/components/sixth-bento-animation";
import { ThirdBentoAnimation } from "@/components/third-bento-animation";
import { useTranslations } from "next-intl";

export function BentoSection() {
  const t = useTranslations("landingPage.bento");
  return (
    <section
      id="bento"
      className="flex flex-col items-center justify-center w-full relative px-5 md:px-10"
    >
      <div className="border-x border-border mx-5 md:mx-10 relative">
        <div className="absolute top-0 -left-4 md:-left-14 h-full w-4 md:w-14 text-stone-300/20 dark:text-stone-600/30 bg-[size:10px_10px] [background-image:repeating-linear-gradient(315deg,currentColor_0_1px,#0000_0_50%)]"></div>
        <div className="absolute top-0 -right-4 md:-right-14 h-full w-4 md:w-14 text-stone-300/20 dark:text-stone-600/30 bg-[size:10px_10px] [background-image:repeating-linear-gradient(315deg,currentColor_0_1px,#0000_0_50%)]"></div>

        <SectionHeader>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-center text-balance pb-1 text-zinc-900">
            {t("title")}
          </h2>
        </SectionHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 overflow-hidden">
          <div className="flex flex-col items-start justify-end min-h-[600px] md:min-h-[500px] p-0.5 relative before:absolute before:-left-0.5 before:top-0 before:z-10 before:h-screen before:w-px before:bg-border before:content-[''] after:absolute after:-top-0.5 after:left-0 after:z-10 after:h-px after:w-screen after:bg-border after:content-[''] group cursor-pointer max-h-[400px] hover:bg-stone-50 dark:hover:bg-stone-900/50 transition-all duration-300">
            <div className="relative flex size-full items-center justify-center h-full overflow-hidden">
              <FirstBentoAnimation />
            </div>
            <div className="flex-1 flex-col gap-2 p-6">
              <h3 className="text-lg  font-semibold text-stone-900 dark:text-stone-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t("card-1.title")}
              </h3>
              <p className="text-stone-600 dark:text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-300 transition-colors ">
                {t("card-1.description")}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start justify-end min-h-[600px] md:min-h-[500px] p-0.5 relative before:absolute before:-left-0.5 before:top-0 before:z-10 before:h-screen before:w-px before:bg-border before:content-[''] after:absolute after:-top-0.5 after:left-0 after:z-10 after:h-px after:w-screen after:bg-border after:content-[''] group cursor-pointer max-h-[400px] hover:bg-stone-50 dark:hover:bg-stone-900/50 transition-all duration-300">
            <div className="relative flex size-full items-center justify-center h-full overflow-hidden">
              <SecondBentoAnimation />
            </div>
            <div className="flex-1 flex-col gap-2 p-6">
              <h3 className="text-lg  font-semibold text-stone-900 dark:text-stone-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t("card-2.title")}
              </h3>
              <p className="text-stone-600 dark:text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-300 transition-colors ">
                {t("card-2.description")}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start justify-end min-h-[600px] md:min-h-[500px] p-0.5 relative before:absolute before:-left-0.5 before:top-0 before:z-10 before:h-screen before:w-px before:bg-border before:content-[''] after:absolute after:-top-0.5 after:left-0 after:z-10 after:h-px after:w-screen after:bg-border after:content-[''] group cursor-pointer max-h-[400px] hover:bg-stone-50 dark:hover:bg-stone-900/50 transition-all duration-300">
            <div className="relative flex size-full items-center justify-center h-full overflow-hidden">
              <ThirdBentoAnimation
                data={[85, 92, 78, 95, 88, 91, 97]}
                toolTipValues={[
                  850, 920, 780, 950, 880, 910, 970, 985, 990, 995,
                ]}
              />
            </div>
            <div className="flex-1 flex-col gap-2 p-6">
              <h3 className="text-lg  font-semibold text-stone-900 dark:text-stone-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t("card-3.title")}
              </h3>
              <p className="text-stone-600 dark:text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-300 transition-colors ">
                {t("card-3.description")}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start justify-end min-h-[600px] md:min-h-[500px] p-0.5 relative before:absolute before:-left-0.5 before:top-0 before:z-10 before:h-screen before:w-px before:bg-border before:content-[''] after:absolute after:-top-0.5 after:left-0 after:z-10 after:h-px after:w-screen after:bg-border after:content-[''] group cursor-pointer max-h-[400px] hover:bg-stone-50 dark:hover:bg-stone-900/50 transition-all duration-300">
            <div className="relative flex size-full items-center justify-center h-full overflow-hidden">
              <FourthBentoAnimation once={false} />
            </div>
            <div className="flex-1 flex-col gap-2 p-6">
              <h3 className="text-lg  font-semibold text-stone-900 dark:text-stone-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t("card-4.title")}
              </h3>
              <p className="text-stone-600 dark:text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-300 transition-colors ">
                {t("card-4.description")}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start justify-end min-h-[600px] md:min-h-[500px] p-0.5 relative before:absolute before:-left-0.5 before:top-0 before:z-10 before:h-screen before:w-px before:bg-border before:content-[''] after:absolute after:-top-0.5 after:left-0 after:z-10 after:h-px after:w-screen after:bg-border after:content-[''] group cursor-pointer max-h-[400px] hover:bg-stone-50 dark:hover:bg-stone-900/50 transition-all duration-300">
            <div className="relative flex size-full items-center justify-center h-full overflow-hidden">
              <FifthBentoAnimation />
            </div>
            <div className="flex-1 flex-col gap-2 p-6">
              <h3 className="text-lg  font-semibold text-stone-900 dark:text-stone-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t("card-5.title")}
              </h3>
              <p className="text-stone-600 dark:text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-300 transition-colors ">
                {t("card-5.description")}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start justify-end min-h-[600px] md:min-h-[500px] p-0.5 relative before:absolute before:-left-0.5 before:top-0 before:z-10 before:h-screen before:w-px before:bg-border before:content-[''] after:absolute after:-top-0.5 after:left-0 after:z-10 after:h-px after:w-screen after:bg-border after:content-[''] group cursor-pointer max-h-[400px] hover:bg-stone-50 dark:hover:bg-stone-900/50 transition-all duration-300">
            <div className="relative flex size-full items-center justify-center h-full overflow-hidden">
              <SixthBentoAnimation />
            </div>
            <div className="flex-1 flex-col gap-2 p-6">
              <h3 className="text-lg  font-semibold text-stone-900 dark:text-stone-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t("card-6.title")}
              </h3>
              <p className="text-stone-600 dark:text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-300 transition-colors ">
                {t("card-6.description")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
