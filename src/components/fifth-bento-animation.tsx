"use client";

import { motion, useInView, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Users, Target, Award, Shield } from "lucide-react";
import { useTranslations } from "next-intl";

interface CompanyModule {
  title: string;
  color: string;
  icon: React.ReactNode;
}

const CompanyCard = ({
  module,
  delay,
  isVisible,
}: {
  module: CompanyModule;
  delay: number;
  isVisible: boolean;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={
      isVisible
        ? {
            opacity: 1,
            y: 0,
          }
        : { opacity: 0, y: 15 }
    }
    transition={{
      duration: 0.5,
      delay,
      ease: "easeOut",
    }}
    className={`${module.color} rounded-lg p-3 min-w-[150px] shadow-sm hover:shadow-md transition-all duration-300 border border-white/10`}
  >
    <div className="flex items-center gap-2 mb-1">
      <div className="text-white/90">{module.icon}</div>
      <h4 className="text-white font-medium text-xs">{module.title}</h4>
    </div>
  </motion.div>
);

export function FifthBentoAnimation() {
  const t = useTranslations("landingPage.bento.card-5");

  const companyModules: CompanyModule[] = [
    {
      title: t("animation.courses.leadership"),
      color: "bg-gradient-to-br from-slate-700 to-slate-800",
      icon: <Target className="w-4 h-4" />,
    },
    {
      title: t("animation.courses.teamwork"),
      color: "bg-gradient-to-br from-slate-600 to-slate-700",
      icon: <Users className="w-4 h-4" />,
    },
    {
      title: t("animation.courses.privacy"),
      color: "bg-gradient-to-br from-slate-500 to-slate-600",
      icon: <Shield className="w-4 h-4" />,
    },
    {
      title: t("animation.courses.orientation"),
      color: "bg-gradient-to-br from-slate-600 to-slate-700",
      icon: <Award className="w-4 h-4" />,
    },
  ];
  const ref = useRef(null);
  const isInView = useInView(ref);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    if (isInView) {
      timeoutId = setTimeout(() => {
        setShouldAnimate(true);
      }, 500);
    } else {
      setShouldAnimate(false);
      setCurrentStep(0);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isInView]);

  useEffect(() => {
    if (shouldAnimate) {
      const interval = setInterval(() => {
        setCurrentStep((prev) => (prev + 1) % 4);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [shouldAnimate]);

  const steps = [
    { title: t("animation.status.analyzing") },
    { title: t("animation.status.generating") },
    { title: t("animation.status.loading") },
    { title: t("animation.status.sharing") },
  ];

  return (
    <div
      ref={ref}
      className="w-full h-full relative flex flex-col items-center justify-center overflow-hidden p-6"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-50/30 to-slate-100/20 dark:from-slate-900/20 dark:to-slate-800/10" />

      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute top-16 left-1/2 -translate-x-1/2 flex gap-4">
          <CompanyCard
            module={companyModules[0]}
            delay={0.3}
            isVisible={shouldAnimate}
          />
          <CompanyCard
            module={companyModules[1]}
            delay={0.5}
            isVisible={shouldAnimate}
          />
        </div>

        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-4">
          <CompanyCard
            module={companyModules[2]}
            delay={0.7}
            isVisible={shouldAnimate}
          />
          <CompanyCard
            module={companyModules[3]}
            delay={0.9}
            isVisible={shouldAnimate}
          />
        </div>
      </div>

      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40"
        initial={{ opacity: 0, y: 10 }}
        animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ delay: 1.2, duration: 0.5 }}
      >
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-lg px-3 py-2 shadow-sm border border-slate-200/50 dark:border-slate-700/50">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-2"
            >
              <div className="w-1.5 h-1.5 bg-slate-600 rounded-full" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {steps[currentStep].title}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
