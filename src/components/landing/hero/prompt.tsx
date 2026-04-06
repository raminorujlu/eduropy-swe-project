// src/components/landing/hero/prompt.tsx

"use client";
import {
  PromptInput,
  PromptInputAction,
  PromptInputActions,
  PromptInputTextarea,
} from "@/components/ui/prompt-input";
import { Button } from "@/components/ui/button";
import { ArrowUp } from "lucide-react";
import { TextEffect } from "@/components/ui/text-effect";
import { TypingText } from "@/components/ui/typing-text";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import AILoading from "@/components/ai-loading";

const Prompt = () => {
  const t = useTranslations("landingPage");
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [focused, setFocused] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const handleValueChange = (value: string) => {
    setPrompt(value);
  };

  const handleSendClick = async () => {
    if (!prompt.trim()) return;
    setAiLoading(true);
    try {
      const formData = new FormData();
      formData.append("prompt", prompt.trim());
      formData.append("format", "pages");
      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        if (response.status === 409) {
          throw new Error(
            "Course generation already in progress. Please wait.",
          );
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        const storageData =
          typeof data.course === "string"
            ? data.course
            : JSON.stringify(data.course);
        localStorage.setItem("__eduropy-genai-preview-course__", storageData);
        router.push(`/courses/guest/create`);
      } else {
        throw new Error(data.error || "Failed to generate course");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };
  return aiLoading ? (
    <AILoading />
  ) : (
    <div className="w-full flex flex-col items-center justify-center space-y-8 z-10">
      <TextEffect
        per="word"
        as="h1"
        preset="blur"
        speedReveal={0.75}
        className="text-4xl lg:text-5xl text-center font-semibold text-white tracking-tight"
      >
        {t("hero.title")}
      </TextEffect>
      <PromptInput
        value={prompt}
        onValueChange={handleValueChange}
        className="w-full max-w-(--breakpoint-md) shadow-lg relative"
      >
        {!focused && prompt.length === 0 && (
          <TypingText
            texts={[
              t("hero.prompts.1"),
              t("hero.prompts.2"),
              t("hero.prompts.3"),
              t("hero.prompts.4"),
            ]}
            className="font-normal  top-3.5 left-5 text-zinc-400 absolute"
            speed={50}
            loop={true}
            pauseDuration={1500}
            showCursor={true}
            cursor=""
          />
        )}
        <PromptInputTextarea
          style={{ fontSize: "1rem" }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <PromptInputActions className="justify-end pt-2">
          <PromptInputAction tooltip={t("hero.tooltip")}>
            <Button
              variant="default"
              size="icon"
              onClick={handleSendClick}
              className="size-8 rounded-full"
              disabled={prompt.trim().length === 0}
            >
              <ArrowUp className="size-5" />
            </Button>
          </PromptInputAction>
        </PromptInputActions>
      </PromptInput>
    </div>
  );
};

export default Prompt;
