"use client";
import { OrbitingCircles } from "@/components/ui/orbiting-circle";
import { useTranslations } from "next-intl";
import Image from "next/image";
const ModuleIcon = ({
  title,
  color = "text-indigo-500",
}: {
  title: string;
  color?: string;
}) => (
  <div
    className={`bg-transparent ${color} flex items-center justify-center min-w-16 h-16`}
  >
    <span className={`${color} font-bold text-sm text-center leading-tight`}>
      {title}
    </span>
  </div>
);
export function SecondBentoAnimation() {
  const t = useTranslations("landingPage.bento.card-2.animation");

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute bottom-0 left-0 h-20 w-full bg-gradient-to-t from-background to-transparent z-20"></div>
      <div className="pointer-events-none absolute top-0 left-0 h-20 w-full bg-gradient-to-b from-background to-transparent z-20"></div>

      <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 flex items-center justify-center gap-2 size-16 bg-white p-2 rounded-full z-30 md:bottom-0 md:top-auto shadow-lg">
        <Image
          src={"/eduropy.svg"}
          alt="Logo"
          width={32}
          height={32}
          className="size-8 mr-1"
        />
      </div>
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
        <div className="relative flex h-full w-full items-center justify-center translate-y-0 md:translate-y-32">
          <OrbitingCircles
            index={0}
            iconSize={60}
            radius={100}
            reverse
            speed={2}
          >
            <ModuleIcon title="C#" color="text-purple-500" />
            <ModuleIcon title="Python" color="text-blue-500" />
            <ModuleIcon
              title={t("courses.mobilography")}
              color="text-green-500"
            />
          </OrbitingCircles>

          <OrbitingCircles index={1} iconSize={60} speed={0.5}>
            <ModuleIcon title="SMM" color="text-orange-500" />
            <ModuleIcon
              title={t("courses.graphic-design")}
              color="text-red-500"
            />
            <ModuleIcon
              title={t("courses.personal-development")}
              color="text-cyan-500"
            />
          </OrbitingCircles>

          <OrbitingCircles
            index={2}
            iconSize={60}
            radius={230}
            reverse
            speed={0.5}
          >
            <ModuleIcon title={t("courses.german")} color="text-pink-500" />
            <ModuleIcon title={t("courses.robotics")} color="text-amber-500" />
            <ModuleIcon
              title={t("courses.informatics")}
              color="text-teal-500"
            />
          </OrbitingCircles>
        </div>
      </div>
    </div>
  );
}
