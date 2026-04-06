// src/components/ai-loading.tsx

import { AuroraBackground } from "@/components/ui/shadcn-io/aurora-background";
import { useTranslations } from "next-intl";
import { Orb } from "react-ai-orb";
import { TextShimmer } from "@/components/ui/text-shimmer";

const AILoading = () => {
  const t = useTranslations();
  return (
    <div className="fixed h-screen w-screen inset-0 z-[999]">
      <AuroraBackground rounded={false} className="w-full h-full">
        <div className="text-center flex items-center justify-center flex-col space-y-8 mx-auto py-12 px-16 rounded-3xl bg-transparent backdrop-blur-sm">
          <Orb />
          <TextShimmer className="text-xl font-light tracking-tight">
            {t("generationLoadingPage")}
          </TextShimmer>
        </div>
      </AuroraBackground>
    </div>
  );
};

export default AILoading;
