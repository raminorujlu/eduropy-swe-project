"use client";

import "./tiptap-editor.css";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Poppins } from "next/font/google";
import {
  useEditor,
  EditorContent,
  type Editor,
  useEditorState,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import Highlight from "@tiptap/extension-highlight";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { cn } from "@/lib/utils";
import {
  Bold,
  Italic,
  Redo2,
  Undo2,
  Underline as UnderlineIcon,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  SubscriptIcon,
  SuperscriptIcon,
  ChevronsUpDown,
  Check,
  Minus,
  Plus,
  Loader2,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import { useTextEditorStore } from "@/stores/text-editor-store";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "next-intl";
import { countries } from "@/constants/human-languages";
import { useCompletion } from "@ai-sdk/react";
import { toast } from "sonner";
import { TextShimmer } from "@/components/ui/text-shimmer";

import { useCoursePageStore } from "@/stores/course-page-store";

interface ITextProps {
  id: string;
  content?: string;
  margin?: { top: number; bottom: number };
}

const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-poppins",
});

export const TextComponent = ({ id, content, margin }: ITextProps) => {
  const { updateBlock } = useCoursePageStore();

  const pathname = usePathname();
  const isLearnRoute = /^\/courses\/[^/]+\/learn(\/|$)/.test(pathname);

  const { addTextEditor, removeTextEditor } = useTextEditorStore();
  const { isLoading: translating } = useCompletion({
    id: `translation-${id}`,
  });

  const handleUpdate = (editor: Editor) => {
    if (editor) {
      const editorContent = editor.getHTML();
      updateBlock(id, { content: editorContent });
    }
  };
  const t = useTranslations("editor.toolbox.elements.text");
  const editor = useEditor({
    autofocus: false,
    onCreate({ editor }) {
      addTextEditor(id, editor);
    },
    onDestroy() {
      removeTextEditor(id);
    },
    onTransaction({ editor }) {
      handleUpdate(editor);
    },
    onContentError({ editor }) {
      handleUpdate(editor);
    },
    editorProps: {
      attributes: {
        class: `${poppins.variable} focus:outline-none`,
      },
    },
    extensions: [
      StarterKit,
      Highlight.configure({ multicolor: true }),
      TextStyleKit,
      Subscript,
      Superscript,
      Table.configure({
        resizable: true,
      }),
      TableCell,
      TableHeader,
      TableRow,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        defaultAlignment: "left",
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    immediatelyRender: false,
    content: content || `<p>${t("changeText")}</p>`,
    editable: !isLearnRoute,
  });

  useEffect(() => {
    return () => {
      editor?.destroy();
    };
  }, [editor]);
  return (
    <div
      className="w-full"
      style={{
        marginTop: `${margin?.top}px`,
        marginBottom: `${margin?.bottom}px`,
      }}
    >
      {translating ? (
        <div className="flex flex-nowrap gap-1.5 items-center justify-start">
          <svg
            className="size-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgb(82 82 91)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="2" x2="12" y2="6"></line>
            <line x1="12" y1="18" x2="12" y2="22"></line>
            <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
            <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
            <line x1="2" y1="12" x2="6" y2="12"></line>
            <line x1="18" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
            <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
          </svg>
          <TextShimmer>{t("translating")}</TextShimmer>
        </div>
      ) : (
        <EditorContent
          style={{
            fontFamily: "Arial, Helvetica, sans-serif",
          }}
          editor={editor}
        />
      )}
    </div>
  );
};

export const TextSettings = ({ id }: { id: string }) => {
  const { blocks, updateBlock } = useCoursePageStore();
  const t = useTranslations("editor.toolbox.elements.text.settings");
  const editor = useTextEditorStore((state) => state.textEditors[id]);

  const block = blocks.find((b) => b.id === id);
  const margin = block?.data.margin || { top: 10, bottom: 10 };

  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      if (!ctx.editor) return null;
      return {
        bold: ctx.editor.isActive("bold"),
        italic: ctx.editor.isActive("italic"),
        underline: ctx.editor.isActive("underline"),
        strike: ctx.editor.isActive("strike"),
        subscript: ctx.editor.isActive("subscript"),
        superscript: ctx.editor.isActive("superscript"),
        textAlign: ctx.editor.isActive({ textAlign: "left" })
          ? "left"
          : ctx.editor.isActive({ textAlign: "center" })
            ? "center"
            : ctx.editor.isActive({ textAlign: "right" })
              ? "right"
              : "justify",
      };
    },
  });
  const {
    complete,
    stop,
    isLoading: translating,
  } = useCompletion({
    id: `translation-${id}`,
    api: "/api/translate",
    streamProtocol: "text",
    onFinish: (_, completionResult) => {
      if (editor) {
        editor.commands.setContent(completionResult);
        // Save the raw HTML translation
        updateBlock(id, { content: completionResult });
      }
    },
    onError: (err) => {
      console.error(err);
      toast.error("Translation failed. Please try again.");
    },
  });

  const handleAiTranslation = async (targetLang: string) => {
    if (!editor) return;
    setLangCombobox(false);
    const prompt = editor.getHTML();
    complete(prompt, { body: { language: targetLang } });
  };
  const colorValue = editor?.getAttributes("textStyle").color ?? "#000000";
  const currentFontSize = editor?.getAttributes("textStyle").fontSize
    ? editor?.getAttributes("textStyle").fontSize.replace("px", "")
    : "16";
  const [fontSize, setFontSize] = useState(currentFontSize);
  const [inputValue, setInputValue] = useState(fontSize);
  const [langCombobox, setLangCombobox] = useState(false);

  const updateFontSize = (newSize: string) => {
    const size = Number.parseInt(newSize);
    if (!Number.isNaN(size) && size > 0) {
      editor.commands.setFontSize(`${size}px`);
      setFontSize(newSize);
      setInputValue(newSize);
    }
  };

  const handleFontSizeInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setInputValue(e.target.value);
  };

  const handleInputBlur = () => {
    updateFontSize(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      updateFontSize(inputValue);
      editor.commands.focus();
    }
  };

  const increment = () => {
    const newSize = Number.parseInt(fontSize) + 1;
    updateFontSize(newSize.toString());
  };

  const decrement = () => {
    const newSize = Number.parseInt(fontSize) - 1;
    if (newSize > 0) updateFontSize(newSize.toString());
  };

  const alignIcon = (align: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      left: <AlignLeft />,
      center: <AlignCenter />,
      right: <AlignRight />,
      justify: <AlignJustify />,
    };
    return icons[align];
  };

  const fonts: Array<{ label: string; value: string }> = [
    { label: "Arial", value: "Arial" },
    { label: "Times New Roman", value: "Times New Roman" },
    { label: "Courier New", value: "Courier New" },
    { label: "Georgia", value: "Georgia" },
    { label: "Verdana", value: "Verdana" },
    { label: "Tahoma", value: "Tahoma" },
    { label: "Trebuchet MS", value: "Trebuchet MS" },
    { label: "Garamond", value: "Garamond" },
    { label: "Brush Script MT", value: "Brush Script MT" },
    { label: "Poppins", value: "Poppins" },
  ];
  const [fontCombobox, setFontCombobox] = useState(false);

  if (!editor) {
    return (
      <Loader2
        strokeWidth={1.25}
        className="animate-spin size-12 text-zinc-400 w-full"
      />
    );
  }

  if (!block || block.data.type !== "text") {
    return null;
  }

  return (
    <div className="w-full mt-3 flex flex-col space-y-3">
      <div className="flex flex-nowrap items-center justify-center gap-0 w-full">
        <Button
          variant={"outline"}
          className="rounded-e-none flex-1 border-r-0"
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 />
        </Button>
        <Button
          onClick={() => editor.chain().focus().redo().run()}
          variant={"outline"}
          className="rounded-s-none flex-1"
        >
          <Redo2 />
        </Button>
      </div>
      {/* Display "Translate" iff editor exists and has text */}
      {editor?.getText().trim() && (
        <Popover open={langCombobox} onOpenChange={setLangCombobox}>
          <PopoverTrigger asChild>
            <Button
              className="bg-gradient-to-b from-white via-white to-emerald-200/45 border-emerald-200/85"
              variant={"outline"}
              onClick={(e) => {
                if (translating) {
                  e.preventDefault();
                  e.stopPropagation();
                  stop();
                }
              }}
            >
              {translating ? (
                <Square fill="black" />
              ) : (
                <svg viewBox="0 0 24 24">
                  <path
                    fill="#000000"
                    d="m19.713 8.128l-.246.566a.506.506 0 0 1-.934 0l-.246-.566a4.36 4.36 0 0 0-2.22-2.25l-.759-.339a.53.53 0 0 1 0-.963l.717-.319a4.37 4.37 0 0 0 2.251-2.326l.253-.611a.506.506 0 0 1 .942 0l.253.61a4.37 4.37 0 0 0 2.25 2.327l.718.32a.53.53 0 0 1 0 .962l-.76.338a4.36 4.36 0 0 0-2.219 2.251M22.9 21l-4.4-11h-2l-4.399 11h2.154l1.199-3h4.09l1.201 3zm-6.647-5l1.247-3.115L18.745 16zm-8.706-3.696A18.3 18.3 0 0 1 4.723 8h2.24a16.3 16.3 0 0 0 2.021 2.91A15.5 15.5 0 0 0 11.996 6H2V4h6V2h2v2h4.65q-.131.645-.309 1.272a17.5 17.5 0 0 1-3.952 7.066a16.3 16.3 0 0 0 2.325 1.743l-.753 1.882a18.3 18.3 0 0 1-3.01-2.23a17.5 17.5 0 0 1-6.148 3.449l-.606-1.906a15.5 15.5 0 0 0 5.35-2.972"
                  />
                </svg>
              )}
              {translating ? t("translate.stop") : t("translate.label")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Command>
              <CommandInput
                placeholder={t("translate.search", {
                  count: countries.length,
                })}
                className="h-9"
              />
              <CommandList>
                <CommandEmpty>{t("translate.notFound")}</CommandEmpty>
                <CommandGroup>
                  {countries.map((c) => (
                    <CommandItem
                      key={c.value}
                      value={c.value}
                      onSelect={() => {
                        handleAiTranslation(c.label);
                      }}
                    >
                      {c.icon}
                      {c.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      )}
      <span className="text-sm">{t("fontSize")}</span>
      <div className="flex flex-row items-center space-x-1 lg:space-x-3">
        <Button onClick={decrement} size="icon" className="aspect-square">
          <Minus />
        </Button>
        <Input
          className="bg-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [appearance:textfield] text-center"
          onChange={handleFontSizeInputChange}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          type="text"
          value={inputValue}
        />
        <Button size="icon" className="aspect-square" onClick={increment}>
          <Plus />
        </Button>
      </div>
      <span className="text-sm">{t("formatting")}</span>
      <div className="grid grid-cols-3 place-items-center gap-1 w-full">
        <button
          onClick={() => editor.commands.toggleBold()}
          className={cn(
            editorState?.bold &&
              "bg-white shadow-md border-[0.5px] border-zinc-300",
            "p-2 rounded-lg cursor-pointer hover:bg-accent duration-150",
          )}
        >
          <Bold className="size-4" strokeWidth={2.5} />
        </button>
        <button
          onClick={() => editor.commands.toggleItalic()}
          className={cn(
            editorState?.italic &&
              "bg-white shadow-md border-[0.5px] border-zinc-300",
            "p-2 rounded-lg cursor-pointer hover:bg-accent duration-150",
          )}
        >
          <Italic className="size-4" strokeWidth={2.5} />
        </button>
        <button
          onClick={() => editor.commands.toggleUnderline()}
          className={cn(
            editorState?.underline &&
              "bg-white shadow-md border-[0.5px] border-zinc-300",
            "p-2 rounded-lg cursor-pointer hover:bg-accent duration-150",
          )}
        >
          <UnderlineIcon className="size-4" strokeWidth={2.5} />
        </button>
        <button
          onClick={() => editor.commands.toggleStrike()}
          className={cn(
            editorState?.strike &&
              "bg-white shadow-md border-[0.5px] border-zinc-300",
            "p-2 rounded-lg cursor-pointer hover:bg-accent duration-150",
          )}
        >
          <Strikethrough className="size-4" strokeWidth={2.5} />
        </button>
        <button
          onClick={() => {
            editor.commands.toggleSubscript();
            editor.commands.unsetSuperscript();
          }}
          className={cn(
            editorState?.subscript &&
              "bg-white shadow-md border-[0.5px] border-zinc-300",
            "p-2 rounded-lg cursor-pointer hover:bg-accent duration-150",
          )}
        >
          <SubscriptIcon className="size-4" strokeWidth={2.5} />
        </button>
        <button
          onClick={() => {
            editor.commands.toggleSuperscript();
            editor.commands.unsetSubscript();
          }}
          className={cn(
            editorState?.superscript &&
              "bg-white shadow-md border-[0.5px] border-zinc-300",
            "p-2 rounded-lg cursor-pointer hover:bg-accent duration-150",
          )}
        >
          <SuperscriptIcon className="size-4" strokeWidth={2.5} />
        </button>
      </div>
      <span className="text-sm">{t("textAlign")}</span>
      <div className="flex flex-nowrap items-center justify-center border rounded-xl p-1 bg-secondary">
        <RadioGroup
          className="flex flex-row flex-1 items-center justify-between"
          defaultValue="left"
        >
          {["left", "center", "right", "justify"].map((al) => (
            <div
              tabIndex={0}
              role="button"
              key={al}
              className={cn(
                "flex items-center justify-center p-0.5 cursor-pointer rounded-md flex-1",
                editorState?.textAlign === al && "bg-white shadow",
              )}
              onClick={() => editor.chain().focus().setTextAlign(al).run()}
            >
              <RadioGroupItem value={al} id={`text-${al}`} hidden />
              <Label htmlFor={`text-${al}`} className="cursor-pointer">
                {alignIcon(al)}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
      <span className="text-sm">{t("fontFamily")}</span>
      <Popover open={fontCombobox} onOpenChange={setFontCombobox}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={fontCombobox}
            className="w-full justify-between"
          >
            <div className="flex items-center gap-2">
              {editor?.getAttributes("textStyle").fontFamily || "Arial"}
            </div>
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="end">
          <Command className={poppins.variable}>
            <CommandInput placeholder={t("searchFont")} className="h-9" />
            <CommandList>
              <CommandEmpty>{t("fontNotFound")}</CommandEmpty>
              <CommandGroup>
                {fonts.map(({ label, value }) => (
                  <CommandItem
                    key={value}
                    value={value}
                    onSelect={(currentValue) => {
                      editor.chain().focus().setFontFamily(currentValue).run();
                      setFontCombobox(false);
                    }}
                    style={{
                      fontFamily:
                        value === "Poppins"
                          ? `var(--font-poppins), sans-serif`
                          : value,
                    }}
                  >
                    {label}
                    <Check
                      className={cn(
                        "ml-auto",
                        editor?.getAttributes("textStyle").fontFamily === value
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <div className="flex flex-nowrap items-center justify-between gap-2">
        <span className="text-sm w-full">{t("textColor")}</span>
        <Input
          type="color"
          className="color-input"
          value={colorValue}
          onChange={(e) =>
            editor?.chain().focus().setColor(e.target.value).run()
          }
        />
      </div>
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
