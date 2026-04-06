import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChartNoAxesColumn, Check, ChevronRight, Headset } from "lucide-react";
import { GradientBars } from "./ui/gradient-bars";
import DisplayCards from "./ui/display-cards";
import { useTranslations } from "next-intl";

export default function HeroSection() {
  const t = useTranslations("enterpriseLanding.hero");
  return (
    <main className="overflow-hidden relative">
      <GradientBars
        bars={50}
        colors={[
          "transparent",
          "transparent",
          "#0ea5e950",
          "transparent",
          "transparent",
        ]}
      />
      <section className="bg-linear-to-b to-muted from-background">
        <div className="relative py-36 md:p-36 flex flex-col md:flex-row items-center justify-center md:justify-between md:space-y-0 space-y-24">
          <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
            <div className="md:w-3/4">
              <div>
                <h1 className="text-balance text-5xl text-center md:text-left font-semibold md:text-6xl tracking-tighter">
                  {t("title")}
                </h1>
                <p className="text-muted-foreground my-8 text-center md:text-left text-balance text-lg md:text-xl">
                  {t("description")}
                </p>

                <div className="flex items-center gap-3 md:flex-nowrap md:flex-row flex-col">
                  <Button
                    asChild
                    size="lg"
                    className="rounded-xl font-medium  shadow-md active:scale-[0.97] pr-4.5 transition-all"
                  >
                    <a
                      href="https://tally.so/r/w7GLB0"
                      className="bg-gradient-to-t from-zinc-600 via-zinc-800 to-zinc-900"
                    >
                      <span className="text-nowrap">{t("createOrgAcc")}</span>
                      <ChevronRight className="opacity-50" />
                    </a>
                  </Button>
                  <Button
                    key={2}
                    asChild
                    size="lg"
                    variant="outline"
                    className="rounded-xl font-medium  shadow-md active:scale-[0.97] pl-5 transition-all"
                  >
                    <Link
                      href="#link"
                      className="bg-gradient-to-t from-zinc-50 via-zinc-100 to-zinc-200"
                    >
                      <Headset />
                      <span className="text-nowrap">{t("contactUs")}</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <DisplayCards
            cards={[
              {
                title: "Generatıon",
                titleClassName: "uppercase font-bold text-md text-blue-400 ",
                description: `Eduropy AI generated "Onboarding" course`,
                className:
                  "[grid-area:stack] -translate-y-8 hover:-translate-y-24 md:-translate-y-24 md:hover:-translate-y-32 before:absolute before:w-[100%] before:outline-1 before:rounded-xl before:outline-border before:h-[100%] before:content-[''] before:bg-blend-overlay before:bg-background/50 grayscale-[100%] hover:before:opacity-0 before:transition-opacity before:duration:700 hover:grayscale-0 before:left-0 before:top-0  font-medium",
              },
              {
                title: "Assıgnment",
                titleClassName: "uppercase font-bold text-md text-blue-400 ",
                description: `"Onboarding" has been assigned to "HR" group`,
                icon: <Check className="size-4 text-blue-300" />,
                className:
                  "[grid-area:stack] -translate-x-16 md:-translate-y-8 hover:-translate-y-16 before:absolute before:w-[100%] before:outline-1 before:rounded-xl before:outline-border before:h-[100%] before:content-[''] before:bg-blend-overlay before:bg-background/50 grayscale-[100%] hover:before:opacity-0 before:transition-opacity before:duration:700 hover:grayscale-0 before:left-0 before:top-0  font-medium",
              },
              {
                title: "Report",
                titleClassName: "uppercase font-bold text-md text-blue-400 ",
                className:
                  "[grid-area:stack] -translate-x-32 translate-y-10 hover:translate-y-0  font-medium",
                description: `36 employees have completed "Onboarding" course`,

                icon: <ChartNoAxesColumn className="size-4 text-blue-300" />,
              },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
