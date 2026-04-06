import {
  ChevronsLeft,
  Code,
  Columns2,
  Columns3,
  Image as ImageIcon,
  LetterText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useScreenSize } from "react-haiku";
import { toast } from "sonner";
import { useCoursePageStore } from "@/stores/course-page-store";
import { BlockDataType } from "../../../convex/schema";

const generateId = () => crypto.randomUUID();

interface IUserComponents {
  label: string;
  icon: React.ReactNode;
  createData?: () => BlockDataType;
  available: boolean;
}

const Toolbox = ({ guestMode }: { guestMode: boolean }) => {
  const t = useTranslations("editor.toolbox");
  const { blocks, activeBlockId, addBlock, setActiveBlockId } =
    useCoursePageStore();

  const userComponents: IUserComponents[] = [
    {
      label: t("elements.text.name"),
      icon: (
        <LetterText size={28} className="text-blue-500" strokeWidth={1.5} />
      ),
      createData: () => ({
        type: "text",
        content: "",
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
    {
      label: t("elements.image.name"),
      icon: <ImageIcon size={28} strokeWidth={1.5} className="text-blue-500" />,
      createData: () => ({
        type: "image",
        src: null,
        width: 33.3,
        height: 12.5,
        align: "center",
        borderRadius: 0,
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
    {
      label: t("elements.codeBlock.name"),
      icon: <Code size={28} strokeWidth={1.5} className="text-blue-500" />,
      createData: () => ({
        type: "code",
        code: `def bubble_sort(arr):
        for n in range(len(arr) - 1, 0, -1):
          swapped = False
          for i in range(n):
            if arr[i] > arr[i + 1]:
              arr[i], arr[i + 1] = arr[i + 1], arr[i]
              swapped = True
              if not swapped:
                break`,
        lang: "python",
        theme: "andromeeda",
        filename: "index.py",
        fontSize: 14,
        borderRadius: 20,
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
    {
      label: t("elements.youtube.name"),
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-8"
          viewBox="0 0 24 24"
        >
          <g
            fill="none"
            stroke="rgb(59 130 246)"
            strokeLinejoin="round"
            strokeWidth="1.25"
          >
            <path
              strokeLinecap="round"
              d="M2.45 11.419c0-3.017.3-4.526 1.237-5.463s2.446-.937 5.463-.937h5.7c3.017 0 4.525 0 5.463.937s1.237 2.446 1.237 5.463v1.162c0 3.017-.3 4.526-1.237 5.463s-2.446.937-5.463.937h-5.7c-3.017 0-4.526 0-5.463-.937S2.45 15.598 2.45 12.581z"
            />
            <path d="m14.686 11.491l-4.268-2.667a.6.6 0 0 0-.918.509v5.335a.6.6 0 0 0 .918.508l4.268-2.667a.6.6 0 0 0 0-1.018Z" />
          </g>
        </svg>
      ),
      createData: () => ({
        type: "youtube",
        youtubeUrl: "",
        width: 33.3,
        height: 12.5,
        align: "center",
        borderRadius: 10,
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
    {
      label: t("elements.pdf.name"),
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-7"
          viewBox="0 0 14 14"
        >
          <g
            fill="none"
            strokeWidth={0.85}
            stroke="rgb(59 130 246)"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12.5 12.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1H9L12.5 4z" />
            <path d="M5.3 3.517C4.006 3.9 9.4 10.4 9.975 8.913c.576-1.488-7.085.43-5.823 1.487C5.413 11.458 6.593 3.133 5.3 3.517" />
          </g>
        </svg>
      ),
      createData: () => ({
        type: "pdf",
        src: undefined,
        srcType: undefined,
        width: 33.3,
        height: 12.5,
        scale: 1,
        align: "center",
        downloadable: false,
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
    {
      label: t("elements.quiz.name"),
      icon: (
        <svg
          viewBox="-1 -1 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="size-7 text-blue-500 rotate-180"
        >
          <path
            d="M24.498874999999998 17.79775c1.645 0 2.9783749999999998 -1.3335 2.9783749999999998 -2.9783749999999998s-1.333375 -2.9783749999999998 -2.9783749999999998 -2.9783749999999998 -2.97825 1.3335 -2.97825 2.9783749999999998 1.333375 2.9783749999999998 2.97825 2.9783749999999998Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          ></path>
          <path
            d="M24.498874999999998 7.3735c1.645 0 2.9783749999999998 -1.333375 2.9783749999999998 -2.97825s-1.333375 -2.9783749999999998 -2.9783749999999998 -2.9783749999999998 -2.97825 1.3335 -2.97825 2.9783749999999998 1.333375 2.97825 2.97825 2.97825Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          ></path>
          <path
            d="M2.1615 4.39525h14.891625"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          ></path>
          <path
            d="M2.1615 14.819374999999999h14.891625"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          ></path>
          <path
            d="M2.1615 25.2435h14.891625"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          ></path>
          <path
            d="m21.520625 28.583125 3.1590000000000003 -3.1590000000000003m0 0 3.158875 -3.158875m-3.158875 3.158875 -3.1590000000000003 -3.158875m3.1590000000000003 3.158875 3.158875 3.1590000000000003"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          ></path>
        </svg>
      ),
      createData: () => ({
        type: "quiz",
        question: "New Question",
        options: [
          { id: generateId(), optionTitle: "Option 1", correct: false },
          { id: generateId(), optionTitle: "Option 2", correct: true },
        ],
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
    {
      label: t("elements.video.name"),
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-7 text-blue-500"
          viewBox="0 0 32 32"
        >
          <path
            fill="currentColor"
            d="M6.5 4A4.5 4.5 0 0 0 2 8.5v15A4.5 4.5 0 0 0 6.5 28h19a4.5 4.5 0 0 0 4.5-4.5v-15A4.5 4.5 0 0 0 25.5 4h-19ZM4 8.5A2.5 2.5 0 0 1 6.5 6h19A2.5 2.5 0 0 1 28 8.5v15a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 4 23.5v-15ZM25 8a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0V9a1 1 0 0 0-1-1Zm-1 7a1 1 0 1 1 2 0v2a1 1 0 1 1-2 0v-2Zm1 5a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0v-2a1 1 0 0 0-1-1ZM6 9a1 1 0 0 1 2 0v2a1 1 0 1 1-2 0V9Zm1 5a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0v-2a1 1 0 0 0-1-1Zm-1 7a1 1 0 1 1 2 0v2a1 1 0 1 1-2 0v-2Zm7-7.95c0-.81.878-1.313 1.576-.905l5.6 3.272a.895.895 0 0 1 0 1.546l-5.6 3.272A1.048 1.048 0 0 1 13 19.331v-6.282Z"
          />
        </svg>
      ),
      createData: () => ({
        type: "video",
        src: null,
        width: 30,
        height: 12.5,
        align: "center",
        borderRadius: 10,
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
  ];

  const columnComponents: IUserComponents[] = [
    {
      label: t("elements.layout.two-column.name"),
      icon: <Columns2 size={28} className="text-blue-500" strokeWidth={1.5} />,
      createData: () => ({
        type: "two-columns",
        columns: [[], []],
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
    {
      label: t("elements.layout.three-column.name"),
      icon: <Columns3 size={28} className="text-blue-500" strokeWidth={1.5} />,
      createData: () => ({
        type: "three-columns",
        columns: [[], [], []],
        margin: { top: 0, bottom: 0 },
      }),
      available: true,
    },
  ];

  const screenSize = useScreenSize();
  const [collapsed, setCollapsed] = useState(
    screenSize.lte("md") ? true : false,
  );
  const [topSpace, setTopSpace] = useState(0);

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

  const handleBlockClick = (createData?: () => BlockDataType) => {
    if (guestMode) {
      toast.info(t("authRequired"));
      return;
    }
    if (!createData) return;

    const newBlock = {
      id: generateId(),
      data: createData(),
    };

    // Smart Insertion: Put it directly below the active block, or at the bottom
    let insertIndex = blocks.length;
    if (activeBlockId) {
      const activeIndex = blocks.findIndex((b) => b.id === activeBlockId);
      if (activeIndex !== -1) {
        insertIndex = activeIndex + 1;
      }
    }

    addBlock(newBlock, insertIndex);
    setActiveBlockId(newBlock.id); // Auto-focus the newly created block
  };

  return (
    <aside
      className={cn(
        "flex flex-col px-0 fixed md:static pt-3 z-[49] md:flex-1 border-t-none border-x border-b bg-secondary grow-0 shrink-0 duration-200",
        collapsed && "-translate-x-full",
      )}
      style={{ top: `${topSpace}px` }}
    >
      <div className="flex items-center justify-between flex-nowrap relative">
        {screenSize.lte("md") && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "absolute rounded-e-xl bg-secondary border shadow p-0.5 h-12 top-0 right-0 translate-x-full",
            )}
          >
            <ChevronsLeft
              className={cn(collapsed && "-scale-x-[100%]", "transition-all")}
            />
          </button>
        )}
      </div>
      <h6 className="font-bold hidden md:block uppercase tracking-wider text-zinc-400/75 text-sm ml-2">
        {t("elements-title")}
      </h6>
      <div className="grid p-2 [&>*]:border grid-cols-1 lg:grid-cols-2 gap-2 overflow-y-scroll">
        {userComponents.map((uComp) => (
          <button
            draggable={uComp.available && !guestMode}
            key={uComp.label}
            onDragStart={(e) => {
              if (guestMode) {
                e.preventDefault();
                return;
              }
              if (uComp.createData) {
                // Attach the JSON payload to the drag event
                e.dataTransfer.setData(
                  "application/json",
                  JSON.stringify(uComp.createData()),
                );
                e.dataTransfer.effectAllowed = "copy";
              }
            }}
            className={cn(
              "items-center bg-white justify-center font-medium flex bg-background hover:bg-white/75 text-sm gap-y-1 aspect-[3/2] flex-col size-18 rounded-2xl",
              uComp.available
                ? "active:scale-[0.97] active:shadow-none transition-all cursor-grab active:cursor-grabbing active:bg-white/50 shadow-md shadow-zinc-300 hover:text-accent-foreground"
                : "relative opacity-70 cursor-not-allowed active:cursor-not-allowed text-black/50",
            )}
            onMouseDown={() => {
              if (guestMode) toast.info(t("authRequired"));
            }}
            onClick={() => {
              if (uComp.available) {
                handleBlockClick(uComp.createData);
              }
            }}
          >
            {!uComp.available && (
              <span className="absolute bottom-0 right-1/2 translate-x-1/2 px-1 text-zinc-500/50 italic text-[8px] uppercase tracking-wider font-bold">
                {t("soon")}
              </span>
            )}
            {uComp.icon}
            {uComp.label}
          </button>
        ))}
      </div>

      <h6 className="font-bold hidden md:block uppercase tracking-wider text-zinc-400/75 text-sm ml-2 mt-4">
        {t("columns-title")}
      </h6>
      <div className="grid p-2 [&>*]:border grid-cols-1 lg:grid-cols-2 gap-2 overflow-y-scroll">
        {columnComponents.map((colComp) => (
          <button
            draggable={colComp.available && !guestMode}
            key={colComp.label}
            onDragStart={(e) => {
              if (guestMode) {
                e.preventDefault();
                return;
              }
              if (colComp.createData) {
                e.dataTransfer.setData(
                  "application/json",
                  JSON.stringify(colComp.createData()),
                );
                e.dataTransfer.effectAllowed = "copy";
              }
            }}
            className={cn(
              "items-center bg-white justify-center font-medium flex bg-background hover:bg-white/75 text-sm gap-y-1 aspect-[3/2] flex-col size-18 rounded-2xl",
              colComp.available
                ? "active:scale-[0.97] active:shadow-none transition-all cursor-grab active:cursor-grabbing active:bg-white/50 shadow-md shadow-zinc-300 hover:text-accent-foreground"
                : "relative opacity-70 cursor-not-allowed active:cursor-not-allowed text-black/50",
            )}
            onMouseDown={() => {
              if (guestMode) toast.info(t("authRequired"));
            }}
            onClick={() => {
              if (colComp.available) {
                handleBlockClick(colComp.createData);
              }
            }}
          >
            {!colComp.available && (
              <span className="absolute bottom-0 right-1/2 translate-x-1/2 px-1 text-zinc-500/50 italic text-[8px] uppercase tracking-wider font-bold">
                {t("soon")}
              </span>
            )}
            {colComp.icon}
            {colComp.label}
          </button>
        ))}
      </div>
    </aside>
  );
};

export default Toolbox;
