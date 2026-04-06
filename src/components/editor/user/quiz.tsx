"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";
import { CirclePlus, Trash } from "lucide-react";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslations } from "next-intl";
import { useCoursePageStore } from "@/stores/course-page-store";

interface IQuizProps {
  id: string;
  question?: string;
  options?: Array<{ id: string; optionTitle: string; correct: boolean }>;
  margin?: { top: number; bottom: number };
}

export const QuizComponent = ({
  question = "Question",
  options = [
    { id: uuidv4(), optionTitle: "Option 1", correct: false },
    { id: uuidv4(), optionTitle: "Option 2", correct: false },
    { id: uuidv4(), optionTitle: "Option 3", correct: false },
    { id: uuidv4(), optionTitle: "Option 4", correct: true },
  ],
  margin = { top: 10, bottom: 10 },
}: IQuizProps) => {
  const t = useTranslations("editor.toolbox.elements.quiz");
  const [showAnswer, setShowAnswer] = useState(false);
  return (
    <div
      className="cursor-pointer"
      style={{
        // outline: hovered || selected ? "2px solid #3B82F6" : "none",
        marginTop: margin?.top,
        marginBottom: margin?.bottom,
      }}
    >
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="[overflow-wrap:break-word]">
            {question}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <FieldSet>
              {options.map((option) => (
                <FieldLabel
                  key={option.id}
                  htmlFor={option.id}
                  className={cn(
                    showAnswer
                      ? cn(
                          option.correct
                            ? "bg-green-100 border-green-300 text-green-600"
                            : "bg-red-100 border-red-300 text-red-600",
                        )
                      : "has-[button[data-state=checked]]:bg-zinc-100 has-[button[data-state=checked]]:border-zinc-300",
                  )}
                >
                  <Field orientation={"horizontal"}>
                    <Checkbox
                      disabled={showAnswer}
                      className={cn(
                        "rounded-full self-center data-[state=checked]:bg-transparent bg-transparent [&>span]:size-3 grid place-items-center [&>span[data-state=checked]]:rounded-full [&>span[data-state=checked]]:bg-primary [&>span>svg]:hidden",
                        showAnswer &&
                          cn(
                            option.correct
                              ? "border-green-600  [&>span[data-state=checked]]:bg-green-600"
                              : "border-red-600  [&>span[data-state=checked]]:bg-red-600",
                          ),
                      )}
                      value={option.id}
                      id={option.id}
                      aria-label={option.id}
                    />
                    <FieldContent>
                      <FieldTitle className="break-all">
                        {option.optionTitle}
                      </FieldTitle>
                    </FieldContent>
                  </Field>
                </FieldLabel>
              ))}
            </FieldSet>
            <Button
              onClick={() => setShowAnswer(!showAnswer)}
              className="w-min self-end"
            >
              {showAnswer ? t("retry") : t("answer")}
            </Button>
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
};

export const QuizSettings = ({ id }: { id: string }) => {
  const t = useTranslations("editor.toolbox.elements.quiz.settings");
  // 1. Read Zustand state
  const { blocks, updateBlock } = useCoursePageStore();
  const block = blocks.find((b) => b.id === id);

  // 2. Safely extract data
  const blockData = block?.data.type === "quiz" ? block.data : null;
  const question = blockData?.question || "";
  const options = blockData?.options || [];
  const margin = blockData?.margin || { top: 10, bottom: 10 };

  // 3. Early return if wrong block type
  if (!blockData) return null;
  return (
    <div className="w-full bg-red-200/0 mt-3 flex flex-col space-y-3">
      <Textarea
        placeholder={t("writeQuestion")}
        className="resize-none bg-background"
        rows={4}
        id="quiz-title"
        value={question}
        onChange={(e) => updateBlock(id, { question: e.target.value })}
      />
      {options.map(
        (
          option: { id: string; optionTitle: string; correct: boolean },
          index: number,
        ) => (
          <div
            key={option.id}
            className="grid w-full max-w-sm items-center gap-3 border p-2 rounded-lg border-slate-300"
          >
            <div className="flex flex-nowrap justify-between items-center">
              <Label htmlFor={option.id}>
                {t("option")} {index + 1}
              </Label>
              <Button
                variant={"secondary"}
                className="size-8 bg-red-100 text-red-600 hover:bg-red-50"
                onClick={() => {
                  const newOptions = options.filter(
                    (opt) => opt.id !== option.id,
                  );
                  updateBlock(id, { options: newOptions });
                }}
              >
                <Trash />
              </Button>
            </div>
            <Input
              id={option.id}
              placeholder={t("writeOption")}
              type="text"
              className="bg-background"
              value={option.optionTitle}
              onChange={(e) => {
                const newOptions = options.map((opt) =>
                  opt.id === option.id
                    ? { ...opt, optionTitle: e.target.value }
                    : opt,
                );
                updateBlock(id, { options: newOptions });
              }}
            />
            <div className="w-full flex flex-nowrap items-center justify-between">
              <Label htmlFor={`${option.id}-check`}>{t("correct")}</Label>
              <Switch
                checked={option.correct}
                onCheckedChange={(checked) => {
                  const newOptions = options.map((opt) =>
                    opt.id === option.id ? { ...opt, correct: checked } : opt,
                  );
                  updateBlock(id, { options: newOptions });
                }}
                className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
                id={`${option.id}-check`}
              />
            </div>
          </div>
        ),
      )}
      <Button
        variant="outline"
        onClick={() => {
          const newOption = {
            id: uuidv4(),
            optionTitle: `${t("option")} ${options.length + 1}`,
            correct: false,
          };
          updateBlock(id, { options: [...options, newOption] });
        }}
        className="bg-transparent border-2 shadow-none border-dashed border-zinc-300 text-zinc-400"
      >
        <CirclePlus />
        {t("addOption")}
      </Button>
      <Separator />
      <span className="text-sm">{t("margin.label")}</span>
      <small className="text-xs font-semibold uppercase text-zinc-400">
        {t("margin.top")}
      </small>
      <Slider
        value={[margin?.top as number]}
        defaultValue={[10]}
        min={0}
        max={100}
        step={5}
        onValueChange={(e) =>
          updateBlock(id, { margin: { ...margin, top: e[0] } })
        }
      />
      <small className="text-xs font-semibold uppercase text-zinc-400 pt-4">
        {t("margin.bottom")}
      </small>
      <Slider
        value={[margin?.bottom as number]}
        defaultValue={[10]}
        min={0}
        max={100}
        step={5}
        onValueChange={(e) =>
          updateBlock(id, { margin: { ...margin, bottom: e[0] } })
        }
      />
    </div>
  );
};
