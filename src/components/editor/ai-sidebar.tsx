// src/components/editor/ai-sidebar.tsx

"use client";

import { cn } from "@/lib/utils";
import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  ArrowUp,
  RotateCcw,
  Sparkles,
  Square,
  TriangleAlertIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Markdown } from "@/components/ui/markdown";
import { DefaultChatTransport } from "ai";
import { useTranslations } from "next-intl";
import { Grid } from "react-loader-spinner";
import { TextShimmer } from "../ui/text-shimmer";

interface IAISidebarProps {
  pageContent?: string;
  courseSlug: string;
  pageTitle: string;
}

const AiSidebar = ({ pageContent, courseSlug, pageTitle }: IAISidebarProps) => {
  const t = useTranslations("editor.aiSidebar");
  const [collapsed, setCollapsed] = useState(true);
  const [topSpace, setTopSpace] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const [input, setInput] = useState("");

  const { messages, status, stop, error, regenerate, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      credentials: "include",
      body: {
        courseSlug: courseSlug,
        pageContent: pageContent,
        pageTitle: pageTitle,
      },
    }),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage({ text: input });
      setInput("");
      setShowSuggestions(false);
    }
  };

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateTopSpace = () => {
      const editorHeader = document.querySelector("#editor-header");
      const bottom = editorHeader?.getBoundingClientRect().bottom ?? 0;
      setTopSpace(bottom);
    };
    updateTopSpace();
    window.addEventListener("resize", updateTopSpace);

    return () => {
      window.removeEventListener("resize", updateTopSpace);
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const suggestions = {
    learner: [
      { id: 0, text: "List 3 key points about this page" },
      { id: 1, text: "Create quiz for this page" },
      { id: 2, text: "Summarize this page" },
    ],
    creator: [
      { id: 0, text: "Add quiz" },
      { id: 1, text: "Add learning objectives" },
      { id: 2, text: "Improve content" },
    ],
  };

  return (
    <>
      <Button
        onClick={() => setCollapsed(!collapsed)}
        variant={"outline"}
        className="font-semibold text-purple-500 flex-1 md:flex-auto"
      >
        <svg fill="none" viewBox="0 0 24 24" height="24" width="24">
          <g>
            <path
              fill="currentColor"
              d="m8.24561 15.7542 3.49019 1.746 -3.49019 1.7452 -1.74512 3.4902 -1.7461 -3.4902 -3.49023 -1.7452 3.49023 -1.746 1.7461 -3.4903zm9.99999 -6.50005 4.4902 2.24605 -4.4902 2.2452 -2.2451 4.4902 -2.2461 -4.4902 -4.49024 -2.2452 4.49024 -2.24605 2.2461 -4.49023zm-9.99999 -4.5 3.49019 1.74609 -3.49019 1.74512 -1.74512 3.49024 -1.7461 -3.49024 -3.49023 -1.74512 3.49023 -1.74609 1.7461 -3.49023z"
              strokeWidth="1"
            ></path>
          </g>
        </svg>
        AI
      </Button>
      <aside
        style={{ top: `${topSpace}px` }}
        className={cn(
          collapsed ? "translate-x-full" : "-translate-x-1/2 md:translate-x-0",
          "z-[25] pt-3 fixed bottom-0 w-10/12 left-1/2 right-1/2 md:left-auto md:w-[30%] md:right-0 border-t-none border-x border-b border-zinc-300 bg-secondary flex flex-col items-center transition-all duration-300",
        )}
      >
        <div
          ref={chatContainerRef}
          className="flex flex-col w-full p-3 pt-0 space-y-3 max-h-3/4 overflow-y-auto"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "whitespace-pre-wrap",
                message.role === "user"
                  ? "bg-blue-600 text-white self-end max-w-[75%] rounded-xl px-3 py-1.5 text-sm"
                  : "bg-transparent text-zinc-800 self-start",
              )}
            >
              <div className="prose space-y-2">
                <Markdown className="prose prose-h1:text-xl prose-h2:text-lg prose-h3:text-base prose-h4:text-sm prose-h5:text-xs prose-h6:text-xs">
                  {message.parts
                    .map((part) => (part.type === "text" ? part.text : null))
                    .join("\n")}
                </Markdown>
              </div>
            </div>
          ))}
          {status === "submitted" && (
            <div className="w-full flex flex-nowrap gap-1.5 items-center justify-start">
              <Grid
                visible={true}
                height="16"
                width="16"
                color="#a4a4a4"
                ariaLabel="translating"
                radius="11.5"
                wrapperClass="grid-wrapper"
              />
              <TextShimmer className="text-sm">Thinking...</TextShimmer>
            </div>
          )}
          {status === "error" && (
            <Alert variant="destructive" className="bg-red-50 rounded-full">
              <TriangleAlertIcon />
              <AlertTitle className="ml-2">{t("error.title")}</AlertTitle>
              <AlertDescription className="ml-2">
                {t("error.message")}
              </AlertDescription>
            </Alert>
          )}
        </div>
        <div className="mt-auto flex mb-3 flex-col w-[calc(100%-1.5rem)]">
          {showSuggestions && (
            <div className="flex space-x-2 w-full py-3 whitespace-nowrap overflow-y-scroll">
              {suggestions.learner.map((sug, i) => (
                <Button
                  variant={"ghost"}
                  className="border rounded-full border-zinc-300 shrink-0 hover:bg-zinc-200"
                  key={sug.id}
                  onClick={() => setInput(sug.text)}
                >
                  <p className="text-zinc-500 font-normal text-sm">
                    {sug.text}
                  </p>
                </Button>
              ))}
            </div>
          )}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col bg-white relative p-1.5 border-4 border-zinc-100 rounded-2xl shadow-lg space-y-1"
          >
            <Input
              className="w-full p-1.5 focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 border-none shadow-none"
              value={input}
              placeholder={t("placeholder")}
              onChange={(e) => setInput(e.target.value)}
              disabled={status !== "ready"}
              required
            />
            <div className="w-full flex justify-end">
              {(status === "streaming" || status === "submitted") && (
                <Button size={"icon"} onClick={() => stop()}>
                  <Square fill="white" />
                </Button>
              )}
              {error && (
                <Button size={"icon"} onClick={() => regenerate()}>
                  <RotateCcw />
                </Button>
              )}
              {status === "ready" && (
                <Button size={"icon"} type="submit">
                  <ArrowUp strokeWidth={2} />
                </Button>
              )}
            </div>
          </form>
        </div>
      </aside>
    </>
  );
};

export default AiSidebar;
