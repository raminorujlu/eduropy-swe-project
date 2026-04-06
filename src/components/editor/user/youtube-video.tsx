"use client";
import { useState } from "react";
import ReactPlayer from "react-player";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartVertical,
  Check,
  Pen,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import styled from "styled-components";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "next-intl";
import { useCoursePageStore, findBlockDeep } from "@/stores/course-page-store";

interface IYtProps {
  id: string;
  youtubeUrl?: string;
  width?: number;
  height?: number;
  align?: "start" | "center" | "end";
  borderRadius?: number;
  margin?: { top: number; bottom: number };
}

const Wrapper = styled.div<{
  $borderRadius: number;
  $height: number;
  $selected: boolean;
  $createRoute?: boolean;
}>`
  display: flex;
  width: 100%;
  height: ${(props) => props.$height}rem;

  @media (max-width: 768px) {
    width: 100%;
  }

  ${(props) =>
    props.$createRoute &&
    `
      &::after {
        content: "";
        display: ${props.$selected ? "none" : "block"};
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 100;
      }
    `}
`;

export const YtComponent = ({
  id,
  youtubeUrl,
  height,
  align,
  borderRadius,
  margin,
}: IYtProps) => {
  const t = useTranslations("editor.toolbox.elements.youtube");
  const { activeBlockId } = useCoursePageStore();
  const [hasError, setHasError] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: align,
        flex: 1,
        marginTop: margin?.top,
        marginBottom: margin?.bottom,
        backgroundColor: "transparent",
        position: "relative",
      }}
    >
      <Wrapper
        $selected={activeBlockId === id}
        $height={height!}
        $borderRadius={borderRadius!}
      >
        {youtubeUrl === "" ? (
          <div
            className="bg-rose-50 grid place-items-center border-2 border-dashed border-red-400"
            style={{
              width: `100%`,
              borderRadius: `${borderRadius}px`,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <p className="text-center font-semibold text-rose-500 w-2/3 mx-auto mb-6">
              {t("addLink")}
            </p>
            <svg
              preserveAspectRatio="xMidYMid"
              viewBox="0 0 256 180"
              className="size-16 drop-shadow-[0_6px_8px_rgba(139,8,54,0.4)]"
            >
              <defs>
                <linearGradient id="ytGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ff2056" />
                  <stop offset="50%" stopColor="#ec003f" />
                  <stop offset="100%" stopColor="#c70036" />
                </linearGradient>
              </defs>
              <path
                fill="url(#ytGrad)"
                d="M250.346 28.075A32.18 32.18 0 0 0 227.69 5.418C207.824 0 127.87 0 127.87 0S47.912.164 28.046 5.582A32.18 32.18 0 0 0 5.39 28.24c-6.009 35.298-8.34 89.084.165 122.97a32.18 32.18 0 0 0 22.656 22.657c19.866 5.418 99.822 5.418 99.822 5.418s79.955 0 99.82-5.418a32.18 32.18 0 0 0 22.657-22.657c6.338-35.348 8.291-89.1-.164-123.134Z"
              />
              <path
                fill="#FFF"
                d="m102.421 128.06 66.328-38.418-66.328-38.418z"
              />
            </svg>
          </div>
        ) : hasError ? (
          <div
            className="bg-red-50 grid place-items-center border-2 border-dashed border-red-400"
            style={{
              width: `100%`,
              borderRadius: `${borderRadius}px`,
              overflow: "hidden",
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <p className="text-center font-semibold text-sm text-rose-500 w-full flex items-center justify-center gap-x-2">
              <TriangleAlert className="size-6" />
              {t("error")}
            </p>
          </div>
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: `${borderRadius}px`,
              overflow: "hidden",
            }}
          >
            <ReactPlayer
              controls
              width="100%"
              height="100%"
              src={youtubeUrl}
              onError={(err) => {
                if (err) setHasError(true);
              }}
            />
          </div>
        )}
      </Wrapper>
    </div>
  );
};

export const YtSettings = ({ id }: { id: string }) => {
  const t = useTranslations("editor.toolbox.elements.youtube.settings");
  const { blocks, updateBlock } = useCoursePageStore();

  // ✅ FIXED: was blocks.find() — only searched root level, missed nested column blocks
  const block = findBlockDeep(blocks, id);

  const blockData = block?.data.type === "youtube" ? block.data : null;
  const youtubeUrl = blockData?.youtubeUrl || "";
  const align = blockData?.align || "center";
  const borderRadius = blockData?.borderRadius || 10;
  const margin = blockData?.margin || { top: 10, bottom: 10 };

  const alignIcon = (align: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      start: <AlignEndVertical />,
      center: <AlignCenterVertical />,
      end: <AlignStartVertical />,
    };
    return icons[align];
  };

  const [videoLink, setVideoLink] = useState(youtubeUrl);
  const [isEditing, setIsEditing] = useState(false);

  if (!blockData) return null;

  return (
    <div className="w-full mt-3 flex flex-col space-y-3">
      <div className="relative group">
        <Input
          type="text"
          placeholder={t("addLink")}
          disabled={!isEditing}
          value={videoLink}
          onChange={(e) => setVideoLink(e.target.value)}
          className={cn("pr-12", videoLink === "" && "italic")}
        />
        {isEditing ? (
          <Button
            size={"icon"}
            variant={"outline"}
            onClick={() => {
              updateBlock(id, { youtubeUrl: videoLink });
              setIsEditing(false);
            }}
            className="absolute right-0 top-0 h-full rounded-s-none"
          >
            <Check size={18} className="text-zinc-500" />
          </Button>
        ) : (
          <Button
            size={"icon"}
            variant={"outline"}
            onClick={() => setIsEditing(true)}
            className="absolute right-0 top-0 h-full rounded-s-none invisible group-hover:visible"
          >
            <Pen size={18} className="text-zinc-500" />
          </Button>
        )}
      </div>
      <span className="text-sm">{t("align")}</span>
      <div className="flex flex-nowrap items-center justify-center border rounded-lg p-1 bg-secondary">
        <RadioGroup
          className="flex flex-row flex-1 items-center justify-between"
          defaultValue={align}
        >
          {["start", "center", "end"].map((al) => (
            <div
              tabIndex={0}
              role="button"
              key={al}
              className={cn(
                "flex items-center justify-center p-0.5 cursor-pointer rounded-md flex-1",
                align === al && "bg-white shadow",
              )}
              onClick={() =>
                updateBlock(id, { align: al as "start" | "center" | "end" })
              }
            >
              <RadioGroupItem value={al} id={`text-${al}`} hidden />
              <Label htmlFor={`text-${al}`} className="cursor-pointer">
                {alignIcon(al)}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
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
