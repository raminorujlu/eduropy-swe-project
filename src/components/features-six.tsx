import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowUp,
  Brain,
  CircleUserRound,
  Globe,
  Languages,
  LayoutDashboard,
  Play,
  Plus,
  Signature,
  Sparkles,
  Users,
} from "lucide-react";
import { GlobeModel } from "./ui/globe";
import Integrations from "./integrations";

export default function FeaturesSection() {
  return (
    <section>
      <div className="py-24">
        <div className="mx-auto w-full max-w-5xl px-6">
          <div>
            <h2 className="text-foreground max-w-2xl text-balance text-5xl md:text-6xl font-semibold tracking-tighter">
              Co-pilot for workplace training at scale
            </h2>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="overflow-hidden p-6 group">
              <Sparkles className="text-primary size-5" />
              <h3 className="text-foreground mt-5 text-lg font-medium ">
                AI Assistant
              </h3>
              <p className="text-muted-foreground mt-3 text-balance  leading-snug">
                Generate, customize fully-featured courses with AI and share
                with your team
              </p>
              <AIAssistantIllustration />
            </Card>

            <Card className="group overflow-hidden px-6 pt-6">
              <LayoutDashboard className="text-primary size-5" />
              <h3 className="text-foreground mt-5 text-lg font-medium ">
                Smart Dashboard
              </h3>
              <p className="text-muted-foreground mt-3 text-balance leading-snug">
                Manage employee training, track real-time progress from smart
                dashboard
              </p>
              <CodeReviewIllustration />
            </Card>
            <Card className="group overflow-hidden px-6 pt-6">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-6"
                viewBox="0 0 24 24"
              >
                <path
                  fill="none"
                  stroke="#000000"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 12a9 9 0 1 0-9 9m0-14v3.764a2 2 0 0 0 1.106 1.789L16 14m3 2v3m0 3v-3m0 0h-3m3 0h3"
                />
              </svg>
              <h3 className="text-foreground mt-5 text-lg font-medium ">
                Save time on tasks
              </h3>
              <p className="text-muted-foreground mt-3 text-balance leading-snug">
                Spend more time on impactful courses and less time finding and
                managing content.
              </p>
              <div className="mask-b-from-50 -mx-2 -mt-2 px-2 pt-2">
                <MeetingIllustration />
              </div>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="px-6 pt-6 mt-4 group overflow-hidden">
              <Brain className="text-primary size-5" />
              <h3 className="text-foreground mt-5 text-lg font-medium ">
                Knowledge Hub
              </h3>
              <p className="text-muted-foreground text-balance leading-snug mt-3">
                Centralize all your knowledge. Let anyone find what they need
                across your workspace
              </p>
              <Integrations />
            </Card>
            <Card className="p-6 mt-4 group overflow-hidden">
              <Languages className="text-primary size-5" />
              <h3 className="text-foreground mt-5 text-lg font-medium">
                Translate in seconds
              </h3>
              <p className="text-muted-foreground mt-3 text-balance leading-snug">
                Translate content without hassle. Select the preferred language
                and let AI translate content without losing context
              </p>
              <GlobeModel className="w-[200px] mt-6" />
            </Card>

            <Card className="p-6 mt-4 group overflow-hidden">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
              >
                <path d="M2 10v3" strokeWidth="2"></path>
                <path d="M6 6v11" strokeWidth="2"></path>
                <path d="M10 3v18" strokeWidth="2"></path>
                <path d="M14 8v7" strokeWidth="2"></path>
                <path d="M18 5v13" strokeWidth="2"></path>
                <path d="M22 10v3" strokeWidth="2"></path>
              </svg>
              <h3 className="text-foreground mt-5 text-lg font-medium">
                Conversational Learning
              </h3>
              <p className="text-muted-foreground mt-3 text-balance leading-snug">
                Talk with your course, ask for real-world scenarios or questions
                based on course content
              </p>
              <ConversationalIllustration />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

const ConversationalIllustration = () => {
  return (
    <Card
      aria-hidden
      className="mt-9 border-none shadow-none bg-transparent aspect-video px-4 group"
    >
      <div className="size-full relative grid place-items-center">
        <small className="text-center text-zinc-500">
          Organizational development is the study and implementation of
          practices, systems, and techniques that affect organizational change,
          the goal of which is to modify the performance and/or culture of a
          group or org.
        </small>
        <div className="absolute w-2/5 aspect-square border rounded-xl bg-white/70 backdrop-blur-[1.5px] flex items-center justify-center gap-1.5">
          <div className="w-1 rounded animate-waveform h-10 bg-gradient-to-t from-[#00d9ff] via-[#011efc] to-[#dd00ff]" />
          <div className="w-1 rounded animate-waveform delay-100 h-6 bg-gradient-to-t from-[#00d9ff] via-[#011efc] to-[#dd00ff]" />
          <div className="w-1 rounded animate-waveform delay-300 h-14 bg-gradient-to-t from-[#00d9ff] via-[#011efc] to-[#dd00ff]" />
          <div className="w-1 rounded animate-waveform delay-500 h-8 bg-gradient-to-t from-[#00d9ff] via-[#011efc] to-[#dd00ff]" />
          <div className="w-1 rounded animate-waveform delay-700 h-4 bg-gradient-to-t from-[#00d9ff] via-[#011efc] to-[#dd00ff]" />
          <div className="w-1 rounded animate-waveform delay-1000 h-12 bg-gradient-to-t from-[#00d9ff] via-[#011efc] to-[#dd00ff]" />
        </div>
      </div>
    </Card>
  );
};

const MeetingIllustration = () => {
  return (
    <Card
      aria-hidden
      className="mt-9 aspect-video p-4 group-hover:scale-105 transition-all"
    >
      <div className="relative hidden h-fit">
        <div className="h-10 w-8 rounded-md border bg-gradient-to-b from-zinc-100 to-zinc-200"></div>
      </div>
      <div className="mb-0.5 text-sm font-semibold">Compliance training</div>
      <div className="mb-4 flex gap-2 text-sm">
        <span className="text-muted-foreground">Eduropy</span>
      </div>
      <div className="mb-2 flex -space-x-1.5">
        <div className="flex">
          <CircleUserRound className="size-6 text-zinc-700" />
          <CircleUserRound className="size-6 text-zinc-600" />
          <CircleUserRound className="size-6 text-zinc-500" />
          <CircleUserRound className="size-6 text-zinc-400" />
        </div>
      </div>
      <Button className="text-secondary text-sm w-full font-medium bg-gradient-to-t from-blue-400 via-blue-500 to-blue-700 rounded-xl">
        <Play fill="#ffffff" />
        Enroll
      </Button>
    </Card>
  );
};

const CodeReviewIllustration = () => {
  return (
    <div aria-hidden className="relative mt-6">
      <Card className="aspect-video w-4/5 translate-y-4 p-3 transition-transform duration-200 ease-in-out group-hover:-rotate-3">
        <div className="mb-3 flex items-center gap-2">
          <div className="size-6 rounded-full shadow shadow-zinc-950/5">
            <CircleUserRound />
          </div>
          <span className="text-muted-foreground text-sm font-medium">
            Nijat Orujlu
          </span>

          <span className="text-muted-foreground/75 text-xs">2m</span>
        </div>

        <div className="ml-8 space-y-2">
          <div className="bg-foreground/10 h-2 rounded-full"></div>
          <div className="bg-foreground/10 h-2 w-3/5 rounded-full"></div>
          <div className="bg-foreground/10 h-2 w-1/2 rounded-full"></div>
        </div>

        <Signature className="ml-8 mt-3 size-5" />
      </Card>
      <Card className="aspect-3/5 absolute -top-4 right-0 flex w-2/5 translate-y-4 p-2 transition-transform duration-200 ease-in-out group-hover:rotate-3">
        <div className="bg-foreground/5 m-auto flex size-10 rounded-full">
          <Users className="fill-foreground/50 stroke-foreground/50 m-auto size-4" />
        </div>
      </Card>
    </div>
  );
};

const AIAssistantIllustration = () => {
  return (
    <Card
      aria-hidden
      className="mt-6 aspect-video translate-y-4 p-4 pb-6 transition-transform duration-200 group-hover:translate-y-0"
    >
      <div className="w-fit">
        <Sparkles className="size-3.5 fill-purple-300 stroke-purple-300" />
        <p className="mt-2 line-clamp-2 text-sm">How can I assist you today?</p>
      </div>
      <div className="bg-foreground/5 -mx-3 -mb-3 mt-3 space-y-3 rounded-lg p-3">
        <div className="text-muted-foreground text-sm">
          Create onboarding course
        </div>

        <div className="flex justify-between">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-7 rounded-2xl bg-transparent shadow-none"
            >
              <Plus />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-7 rounded-2xl bg-transparent shadow-none"
            >
              <Globe />
            </Button>
          </div>

          <Button size="icon" className="size-7 rounded-2xl bg-black">
            <ArrowUp strokeWidth={3} />
          </Button>
        </div>
      </div>
    </Card>
  );
};
