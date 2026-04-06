"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { BundledTheme, type BundledLanguage } from "shiki/bundle/web";
import { Minus, Plus, Check, ChevronsUpDown, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
  CodeBlock,
  CodeBlockCode,
  CodeBlockGroup,
} from "@/components/ui/code-block";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "next-intl";
import { langs } from "@/constants/programming-languages";
import { useCoursePageStore } from "@/stores/course-page-store";

interface ICodeBlockProps {
  id: string;
  code?: string;
  lang?: BundledLanguage | string;
  theme?: BundledTheme | string;
  filename?: string;
  fontSize?: number;
  borderRadius?: number;
  margin?: { top: number; bottom: number };
}

const themes: Array<{
  name: string;
  label: string;
  mainColor: string;
  dark: boolean;
}> = [
  {
    name: "andromeeda",
    label: "Andromeeda",
    mainColor: "#22262f",
    dark: true,
  },
  { name: "aurora-x", label: "Aurora X", mainColor: "#070910", dark: true },
  { name: "ayu-dark", label: "Ayu Dark", mainColor: "#0c0e14", dark: true },
  {
    name: "catppuccin-frappe",
    label: "Catppuccin Frappé",
    mainColor: "#303446",
    dark: true,
  },
  {
    name: "catppuccin-latte",
    label: "Catppuccin Latte",
    mainColor: "#eff0f5",
    dark: false,
  },
  {
    name: "catppuccin-macchiato",
    label: "Catppuccin Macchiato",
    mainColor: "#25263a",
    dark: true,
  },
  { name: "dark-plus", label: "Dark Plus", mainColor: "#1f1f1e", dark: true },
  {
    name: "dracula",
    label: "Dracula",
    mainColor: "#262b36",
    dark: true,
  },
  {
    name: "dracula-soft",
    label: "Dracula Soft",
    mainColor: "#262b36",
    dark: true,
  },
  {
    name: "everforest-dark",
    label: "Everforest Dark",
    mainColor: "#2d343b",
    dark: true,
  },
  {
    name: "everforest-light",
    label: "Everforest Light",
    mainColor: "#fdf6e3",
    dark: false,
  },
  {
    name: "github-dark",
    label: "GitHub Dark",
    mainColor: "#24292e",
    dark: true,
  },
  {
    name: "github-dark-default",
    label: "GitHub Dark Default",
    mainColor: "#0e1117",
    dark: true,
  },
];

export const CodeBlockComponent = ({
  id,
  code,
  lang,
  theme,
  fontSize,
  borderRadius,
  filename,
  margin,
}: ICodeBlockProps) => {
  const { updateBlock } = useCoursePageStore();
  const [copied, setCopied] = useState(false);
  const [codeValue, setCodeValue] = useState(code);
  const [isEditing, setIsEditing] = useState(false);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    setCodeValue(code);
  }, [code]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code as string);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div
      className="cursor-pointer"
      style={{
        marginTop: margin?.top,
        marginBottom: margin?.bottom,
      }}
    >
      <CodeBlock
        style={{
          borderRadius,
        }}
      >
        <CodeBlockGroup
          className="py-2 pr-2 pl-2.5 justify-between flex"
          style={{
            backgroundColor:
              themes.find((t) => t.name === theme)?.mainColor || "transparent",
          }}
        >
          <div className="flex items-center gap-2 rounded-lg text-xs font-medium py-1 px-2.5">
            <div className="size-4 drop-shadow">
              {langs.find((l) => l.name === lang)?.icon}
            </div>
            <span
              className={cn(
                "text-sm",
                themes.find((t) => t.name === theme)?.dark
                  ? "text-zinc-100"
                  : "text-zinc-800",
              )}
            >
              {filename}
            </span>
          </div>
          <Button
            size="icon"
            className="size-8 bg-transparent hover:bg-transparent shadow-none"
            onClick={handleCopy}
          >
            {copied ? (
              <Check className="size-4 text-green-500" />
            ) : (
              <Copy
                className={cn(
                  "size-4",
                  themes.find((t) => t.name === theme)?.dark
                    ? "text-zinc-100"
                    : "text-zinc-800",
                )}
              />
            )}
          </Button>
        </CodeBlockGroup>
        {isEditing ? (
          <Textarea
            value={codeValue}
            onChange={(e) => setCodeValue(e.target.value)}
            onBlur={() => {
              updateBlock(id, { code: codeValue });
              setIsEditing(false);
            }}
            autoFocus
            className="font-mono p-4 border-none focus:outline-none rounded-t-none"
            style={{
              fontSize,
              height,
              backgroundColor:
                themes.find((t) => t.name === theme)?.mainColor || "#22262f",
              color: themes.find((t) => t.name === theme)?.dark
                ? "#fff"
                : "#000",
            }}
          />
        ) : (
          <CodeBlockCode
            onDoubleClickCapture={(e) => {
              setIsEditing(true);
              setHeight(e.currentTarget.offsetHeight);
            }}
            code={code as string}
            language={lang}
            theme={theme}
            style={{
              fontSize,
              backgroundColor: themes.find((t) => t.name === theme)?.mainColor,
            }}
          />
        )}
      </CodeBlock>
    </div>
  );
};

export const CodeBlockSettings = ({ id }: { id: string }) => {
  const t = useTranslations("editor.toolbox.elements.codeBlock.settings");
  const [langCombobox, setLangCombobox] = useState(false);
  const [themeCombobox, setThemeCombobox] = useState(false);

  const { blocks, updateBlock } = useCoursePageStore();
  const block = blocks.find((b) => b.id === id);
  if (!block || block.data.type !== "code") return null;
  const {
    fontSize = 14,
    lang,
    theme,
    borderRadius = 20,
    filename,
    margin = { top: 10, bottom: 10 },
  } = block.data;

  return (
    <div className="w-full bg-red-200/0 mt-3 flex flex-col space-y-3">
      <span className="text-sm">{t("fontSize")}</span>
      <div className="flex flex-row items-center space-x-1 lg:space-x-3">
        <Button
          onClick={() =>
            updateBlock(id, { fontSize: Math.max(8, fontSize - 1) })
          }
          size="icon"
          className="aspect-square"
        >
          <Minus />
        </Button>
        <Input
          className="bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [appearance:textfield] text-center"
          onChange={(e) =>
            updateBlock(id, { fontSize: Number(e.target.value) || 16 })
          }
          type="number"
          value={fontSize}
        />
        <Button
          size="icon"
          className="aspect-square"
          onClick={() => updateBlock(id, { fontSize: fontSize + 1 })}
        >
          <Plus />
        </Button>
      </div>
      <span className="text-sm">{t("fileName")}</span>
      <Input
        type="text"
        value={filename}
        className="bg-background"
        onChange={(e) => updateBlock(id, { filename: e.target.value })}
      />
      <span className="text-sm">{t("language")}</span>
      <Popover open={langCombobox} onOpenChange={setLangCombobox}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            aria-haspopup="listbox"
            aria-expanded={langCombobox}
            className="w-auto justify-between"
          >
            <div className="flex items-center gap-2">
              {lang && langs.find((l) => l.name === lang)?.icon}
              {lang
                ? langs.find((l) => l.name === lang)?.label
                : t("selectLanguage")}
            </div>
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Command>
            <CommandInput placeholder={t("searchLanguage")} className="h-9" />
            <CommandList>
              <CommandEmpty>{t("languageNotFound")}</CommandEmpty>
              <CommandGroup>
                {langs.map((l) => (
                  <CommandItem
                    key={l.name}
                    value={l.name}
                    onSelect={(currentValue) => {
                      updateBlock(id, { lang: currentValue });
                      setLangCombobox(false);
                    }}
                  >
                    {l.icon}
                    {l.label}
                    <Check
                      className={cn(
                        "ml-auto",
                        lang === l.name ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <span className="text-sm">{t("theme")}</span>
      <Popover open={themeCombobox} onOpenChange={setThemeCombobox}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            aria-haspopup="listbox"
            aria-expanded={themeCombobox}
            className="w-full justify-between"
          >
            <div className="flex items-center gap-2">
              {theme
                ? themes.find((t) => t.name === theme)?.label
                : t("selectTheme")}
            </div>
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="end">
          <Command>
            <CommandInput placeholder={t("searchTheme")} className="h-9" />
            <CommandList>
              <CommandEmpty>{t("themeNotFound")}</CommandEmpty>
              <CommandGroup>
                {themes.map((th) => (
                  <CommandItem
                    key={th.name}
                    value={th.name}
                    onSelect={(currentValue) => {
                      updateBlock(id, { theme: currentValue });
                      setThemeCombobox(false);
                    }}
                  >
                    {th.label}
                    <Check
                      className={cn(
                        "ml-auto",
                        theme === th.name ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <span className="text-sm">{t("borderRadius")}</span>
      <Slider
        value={[borderRadius]}
        min={0}
        max={100}
        step={1}
        onValueChange={(e) => updateBlock(id, { borderRadius: e[0] })}
      />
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
