"use client";

import Iridescence from "@/components/Iridescence";
import Prompt from "./prompt";

const HeroSection = () => {
  return (
    <section
      id="hero"
      className="w-full flex items-center justify-center py-4 lg:pb-20 lg:pt-16 px-4 lg:px-20"
    >
      <div className="w-full overflow-hidden h-full relative border border-zinc-200 rounded-2xl lg:rounded-[5rem] px-8 lg:px-64 pb-48 pt-36">
        <Iridescence
          color={[1, 1, 1]}
          mouseReact={false}
          amplitude={0.1}
          speed={1.0}
        />
        <Prompt />
      </div>
    </section>
  );
};

export default HeroSection;
