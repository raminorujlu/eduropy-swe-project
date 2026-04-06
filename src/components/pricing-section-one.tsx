import { Button } from "@/components/ui/button";
import { Check, ChevronRight } from "lucide-react";
import Image from "next/image";
import { Card } from "@/components/ui/card";

export default function Pricing() {
  return (
    <div className="bg-white relative py-16 md:py-32 border-b">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-semibold tracking-tighter text-5xl md:text-6xl">
            Built for scalability, security, and reliability
          </h2>
        </div>
        <div className="mt-8 md:mt-16">
          <Card className="relative border-zinc-400/50 rounded-2xl shadow-lg">
            <div className="grid items-center gap-12 p-6 md:p-12 md:grid-cols-2">
              <div className="pb-12 text-center md:pb-0 md:pr-12 space-y-6">
                <div className="flex items-center justify-center">
                  <Image
                    src="/eduropy.svg"
                    alt="Eduropy"
                    className="w-7"
                    width={24}
                    height={24}
                  />
                  <h3 className="text-2xl font-semibold flex items-center justify-center gap-1 px-2 py-1">
                    Enterprise
                  </h3>
                </div>
                <p className="mt-2 text-lg text-muted-foreground">
                  Start your journey with Eduropy and supercharge your team
                </p>

                <Button asChild size="lg">
                  <a
                    href="https://tally.so/r/w7GLB0"
                    className="bg-gradient-to-t from-zinc-600 via-zinc-800 to-zinc-900 rounded-xl active:scale-[0.97] transition-all"
                  >
                    <span className="text-nowrap">
                      Create organization account
                    </span>
                    <ChevronRight className="opacity-50" />
                  </a>
                </Button>
              </div>
              <div className="relative flex flex-col space-y-6">
                <ul role="list" className="space-y-4">
                  {[
                    "Unlimited course generation",
                    "Unlimited employees",
                    "Unlimited courses",
                    "5GB storage",
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <Check
                        className="text-primary size-3"
                        strokeWidth={3.5}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <small className="text-muted-foreground leading-tight text-xs">
                  Eduropy AI does not use your business data including inputs or
                  outputs for training or improving.
                </small>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
