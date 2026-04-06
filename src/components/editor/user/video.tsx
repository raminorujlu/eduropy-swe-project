import { ChangeEvent, useMemo, useRef, useState } from "react";
import { Id } from "../../../../convex/_generated/dataModel";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import {
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartVertical,
  Loader2,
  Plus,
  Scissors,
  Trash2,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { createBlobInput, createMp4Output } from "@/lib/mediabunny-loader";
import type * as MediabunnyModule from "mediabunny";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import * as Ranger from "@radix-ui/react-slider";
import { useMediabunny } from "@/hooks/use-mediabunny";
import { useParams } from "next/navigation";
import styled from "styled-components";
import { useCoursePageStore } from "@/stores/course-page-store";

interface IVideoProps {
  id: string;
  width?: number;
  height?: number;
  align?: "start" | "center" | "end";
  src?: Id<"_storage"> | null;
  borderRadius?: number;
  margin?: { top: number; bottom: number };
}

const Wrapper = styled.div<{
  $width: number;
  $height: number;
  $marginTop: number;
  $marginBottom: number;
  $borderRadius: number;
  $outline?: string;
}>`
  width: ${(props) => props.$width}%;
  height: ${(props) => props.$height}rem;
  margin-top: ${(props) => props.$marginTop}px;
  margin-bottom: ${(props) => props.$marginBottom}px;
  border-radius: ${(props) => props.$borderRadius}px;
  outline: ${(props) => props.$outline};
  overflow: hidden;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

type ConversionConstructor = typeof MediabunnyModule.Conversion;
type ConversionInstance = Awaited<ReturnType<ConversionConstructor["init"]>>;
type Status = "idle" | "ready" | "converting" | "success" | "error";

export const VideoComponent = ({
  width = 30,
  height = 12.5,
  src,
  borderRadius,
  align = "center",
  margin = { top: 10, bottom: 10 },
}: IVideoProps) => {
  const media = useQuery(
    api.pages.getMedia,
    src
      ? {
          storageId: src,
        }
      : "skip",
  );

  return (
    <div className={cn("flex", `justify-${align}`)}>
      <Wrapper
        $width={width}
        $height={height}
        $borderRadius={borderRadius ?? 10}
        $marginTop={margin.top}
        $marginBottom={margin.bottom}
      >
        {media ? (
          <video
            src={media}
            style={{
              width: `100%`,
              height: `100%`,
              borderRadius: `${borderRadius}px`,
            }}
            controls
            playsInline
            className="h-auto max-h-[320px] w-full rounded-xl border border-slate-700/60 bg-black object-contain"
          />
        ) : (
          <div
            style={{
              borderRadius: `${borderRadius}px`,
            }}
            className={
              "grid place-items-center border border-zinc-300 size-full bg-zinc-50"
            }
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="size-16 text-zinc-400"
              viewBox="0 0 32 32"
            >
              <path
                fill="currentColor"
                d="M6.5 4A4.5 4.5 0 0 0 2 8.5v15A4.5 4.5 0 0 0 6.5 28h19a4.5 4.5 0 0 0 4.5-4.5v-15A4.5 4.5 0 0 0 25.5 4h-19ZM4 8.5A2.5 2.5 0 0 1 6.5 6h19A2.5 2.5 0 0 1 28 8.5v15a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 4 23.5v-15ZM25 8a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0V9a1 1 0 0 0-1-1Zm-1 7a1 1 0 1 1 2 0v2a1 1 0 1 1-2 0v-2Zm1 5a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0v-2a1 1 0 0 0-1-1ZM6 9a1 1 0 0 1 2 0v2a1 1 0 1 1-2 0V9Zm1 5a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0v-2a1 1 0 0 0-1-1Zm-1 7a1 1 0 1 1 2 0v2a1 1 0 1 1-2 0v-2Zm7-7.95c0-.81.878-1.313 1.576-.905l5.6 3.272a.895.895 0 0 1 0 1.546l-5.6 3.272A1.048 1.048 0 0 1 13 19.331v-6.282Z"
              />
            </svg>
          </div>
        )}
      </Wrapper>
    </div>
  );
};

export const VideoSettings = ({ id }: { id: string }) => {
  const t = useTranslations("editor.toolbox.elements.video.settings");
  const { blocks, updateBlock } = useCoursePageStore();
  const block = blocks.find((b) => b.id === id);
  const blockData = block?.data.type === "video" ? block.data : null;
  const srcProp = blockData?.src;
  const align = blockData?.align || "center";
  const width = blockData?.width || 30;
  const height = blockData?.height || 12.5;
  const borderRadius = blockData?.borderRadius || 10;
  const margin = blockData?.margin || { top: 10, bottom: 10 };

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const conversionRef = useRef<ConversionInstance | null>(null);

  const { mediabunny, loading, error, reload } = useMediabunny();

  // TODO: Instead of fetching course, pass it to props
  const { courseSlug, pageOrder } = useParams<{
    courseSlug: string;
    pageOrder: string;
  }>();
  const course = useQuery(api.courses.getCourseBySlug, { slug: courseSlug });
  const pageId = course?.pages.find(
    (page) => page.pageOrder === Number(pageOrder),
  )?.pageId;
  const media = useQuery(
    api.pages.getMedia,
    srcProp
      ? {
          storageId: srcProp,
        }
      : "skip",
  );
  const generateMediaUrl = useMutation(api.pages.generateMediaUrl);
  const uploadMedia = useMutation(api.pages.uploadMedia);
  const deleteMedia = useMutation(api.pages.deleteMedia);

  const [file, setFile] = useState<File | null>(null);
  const [trimmedVideo, setTrimmedVideo] = useState<Blob | null>(null);
  const [editing, setEditing] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadUntrimmed, setUploadUntrimmed] = useState(true);

  const startEndValid =
    duration !== null &&
    endTime !== null &&
    startTime >= 0 &&
    startTime < endTime &&
    endTime <= duration;

  const alignIcon = (align: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      start: <AlignEndVertical />,
      center: <AlignCenterVertical />,
      end: <AlignStartVertical />,
    };
    return icons[align];
  };

  function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
  }

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds - mins * 60;
    return `${mins}:${secs.toFixed(2).padStart(5, "0")}`;
  }

  function formatNumericInput(value: number) {
    return Number.isFinite(value) ? value : 0;
  }

  const onFileSelected = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
    setStatus(event.target.files?.[0] ? "ready" : "idle");
    setProgress(0);
    setErrorMessage(null);
    setDuration(null);
    setStartTime(0);
    setEndTime(null);

    setVideoUrl((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev);
      }
      return event.target.files?.[0]
        ? URL.createObjectURL(event.target.files?.[0])
        : null;
    });
    setEditing(true);
  };

  const handleMetadataLoaded = () => {
    const mediaDuration = videoRef.current?.duration;
    if (Number.isFinite(mediaDuration)) {
      setDuration(mediaDuration!);
      setStartTime(0);
      setEndTime(mediaDuration!);
    }
  };

  const statusMessage = useMemo(() => {
    if (status === "error" && errorMessage) {
      return { text: errorMessage, tone: "text-rose-300" };
    }
    if (error && status !== "error") {
      return {
        text: t("errorMessage.mediabunnyFailed"),
        tone: "text-rose-300",
        action: () => reload().catch(() => undefined),
      };
    }
    return null;
  }, [status, errorMessage, error, reload, t]);

  const trim = async () => {
    setUploadUntrimmed(false);
    if (!file) {
      setErrorMessage(t("errorMessage.noVideoFile"));
      setStatus("error");
      return;
    }

    if (!startEndValid || endTime === null) {
      setErrorMessage(t("errorMessage.invalidTimes"));
      setStatus("error");
      return;
    }
    const runtime = mediabunny ?? (await reload().catch(() => null));

    if (!runtime) {
      setErrorMessage(t("errorMessage.mediabunnyFailed"));
      setStatus("error");
      return;
    }

    setStatus("converting");
    setProgress(0);
    setErrorMessage(null);

    let input: InstanceType<typeof runtime.Input> | null = null;

    try {
      input = await createBlobInput(file, runtime);
      const { output, target, format } = createMp4Output(runtime);
      const conversion = await runtime.Conversion.init({
        input,
        output,
        trim: {
          start: startTime,
          end: endTime,
        },
      });

      if (!conversion.isValid) {
        setStatus("error");
        setErrorMessage(t("errorMessage.currentFileFail"));
        await output.cancel();
        return;
      }

      conversionRef.current = conversion;
      conversion.onProgress = (value) => {
        setProgress(Math.round(value * 100));
      };

      await conversion.execute();

      const buffer = target.buffer;
      if (!buffer) {
        throw new Error("No video data produced.");
      }

      const blob = new Blob([buffer], { type: format.mimeType });
      setTrimmedVideo(blob);
      setVideoUrl(URL.createObjectURL(blob));
      setStatus("success");
      setProgress(100);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Cutting failed. Try again.";
      setErrorMessage(message);
      setStatus("error");
      setProgress(0);
    } finally {
      conversionRef.current = null;
      if (input) {
        input.dispose();
      }
    }
  };

  const uploadVideo = async () => {
    setUploadLoading(true);
    let blob: Blob | null = null;
    if (uploadUntrimmed === true) {
      if (!file) {
        setErrorMessage(t("errorMessage.noVideoFile"));
        setStatus("error");
        return;
      }
      if (!startEndValid || endTime === null) {
        setErrorMessage(t("errorMessage.invalidTimes"));
        setStatus("error");
        return;
      }

      const runtime = mediabunny ?? (await reload().catch(() => null));
      if (!runtime) {
        setErrorMessage(t("errorMessage.mediabunnyFailed"));
        setStatus("error");
        return;
      }
      let input: InstanceType<typeof runtime.Input> | null = null;
      try {
        input = await createBlobInput(file, runtime);
        const { output, target, format } = createMp4Output(runtime);
        const conversion = await runtime.Conversion.init({
          input,
          output,
          trim: {
            start: startTime,
            end: endTime,
          },
        });
        if (!conversion.isValid) {
          setStatus("error");
          setErrorMessage(t("errorMessage.currentFileFail"));
          await output.cancel();
          return;
        }
        conversionRef.current = conversion;
        await conversion.execute();
        const buffer = target.buffer;
        if (!buffer) {
          throw new Error("No video data produced.");
        }
        blob = new Blob([buffer], { type: format.mimeType });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Cutting failed. Try again.";
        setErrorMessage(message);
        setStatus("error");
      }
    }
    const mediaUrl = await generateMediaUrl();
    const result = await fetch(mediaUrl, {
      method: "POST",
      headers: {
        "Content-Type": uploadUntrimmed
          ? (blob as Blob).type
          : (trimmedVideo as Blob).type,
      },
      body: uploadUntrimmed ? blob : trimmedVideo,
    });
    const { storageId } = await result.json();
    await uploadMedia({
      storageId,
      pageId: pageId as Id<"pages">,
      previousMediaId: srcProp ?? null,
    });
    updateBlock(id, { src: storageId });
    setUploadLoading(false);
    setEditing(false);
  };

  const clipLength =
    startEndValid && endTime !== null ? endTime - startTime : 0;

  return !editing ? (
    <div className="w-full mt-3 flex flex-col space-y-3">
      {!srcProp ? (
        <Label
          htmlFor={`videoContent${id}`}
          className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 w-full aspect-video rounded-lg cursor-pointer bg-transparent hover:bg-zinc-200/50 duration-100 px-1 group"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="relative">
              <Plus
                className="text-zinc-400 absolute size-4 -right-1.5 -top-1 bg-secondary p-0.5 group-hover:bg-zinc-200/75 duration-100 rounded-full"
                strokeWidth={4}
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-7 text-zinc-400"
                viewBox="0 0 32 32"
              >
                <path
                  fill="currentColor"
                  d="M6.5 4A4.5 4.5 0 0 0 2 8.5v15A4.5 4.5 0 0 0 6.5 28h19a4.5 4.5 0 0 0 4.5-4.5v-15A4.5 4.5 0 0 0 25.5 4h-19ZM4 8.5A2.5 2.5 0 0 1 6.5 6h19A2.5 2.5 0 0 1 28 8.5v15a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 4 23.5v-15ZM25 8a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0V9a1 1 0 0 0-1-1Zm-1 7a1 1 0 1 1 2 0v2a1 1 0 1 1-2 0v-2Zm1 5a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0v-2a1 1 0 0 0-1-1ZM6 9a1 1 0 0 1 2 0v2a1 1 0 1 1-2 0V9Zm1 5a1 1 0 0 0-1 1v2a1 1 0 1 0 2 0v-2a1 1 0 0 0-1-1Zm-1 7a1 1 0 1 1 2 0v2a1 1 0 1 1-2 0v-2Zm7-7.95c0-.81.878-1.313 1.576-.905l5.6 3.272a.895.895 0 0 1 0 1.546l-5.6 3.272A1.048 1.048 0 0 1 13 19.331v-6.282Z"
                />
              </svg>
            </div>
            <p className="text-xs text-gray-500 text-center">
              {t("uploadVideo")}
            </p>
          </div>
          <Input
            id={`videoContent${id}`}
            accept="video/*"
            type="file"
            onChange={onFileSelected}
            className="hidden"
          />
        </Label>
      ) : (
        <Button
          onClick={async () => {
            if (srcProp && pageId) {
              await deleteMedia({
                storageId: srcProp,
                pageId: pageId,
              });
            }
            setVideoUrl(null);
            updateBlock(id, { src: null });
          }}
          variant={"destructive"}
        >
          <Trash2 />
          {t("deleteVideo")}
        </Button>
      )}

      <span className="text-sm">{t("videoAlign")}</span>
      <div className="flex flex-nowrap items-center justify-center border rounded-lg p-1 bg-secondary">
        <RadioGroup
          className="flex flex-row flex-1 items-center justify-between"
          defaultValue={align}
        >
          {["start", "center", "end"].map((al) => (
            <div
              tabIndex={0}
              role="button"
              key={`${id}-${al}`}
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
        value={[borderRadius as number]}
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
  ) : (
    <Dialog onOpenChange={setEditing} open={editing}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("edit")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col">
          <video
            ref={videoRef}
            src={(videoUrl ?? media)!}
            controls
            playsInline
            className="h-auto aspect-video w-full rounded-xl border border-slate-700/60 bg-black object-contain"
            onLoadedMetadata={handleMetadataLoaded}
          />
          <p className="text-sm my-2 text-zinc-400">
            {duration !== null
              ? `${t("duration")} ${formatTime(endTime! - startTime)}`
              : t("videoLoading")}
          </p>
          <Ranger.Root
            value={[startTime, endTime!]}
            onValueChange={(value) => {
              setStartTime(value[0]);
              setEndTime(value[1]);
            }}
            max={duration!}
            step={0.01}
            className="relative flex w-full touch-none select-none items-center mt-4 mb-2"
          >
            <Ranger.Track className="relative h-1.5 w-full grow overflow-hidden rounded bg-primary/20">
              <Ranger.Range className="absolute h-full bg-amber-400" />
            </Ranger.Track>
            <Ranger.Thumb className="block h-8 w-2.5 rounded border border-primary/30 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
            <Ranger.Thumb className="block h-8 w-2.5 rounded border border-primary/30 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
          </Ranger.Root>
          <div className="flex flex-nowrap items-center justify-between mt-4 gap-2">
            <Input
              type="number"
              min={0}
              className="flex-1"
              id={`startTime-${id}`}
              value={formatNumericInput(startTime)}
              disabled={
                status === "converting" || duration === null || uploadLoading
              }
              onChange={(event) => {
                const value = Number(event.target.value);
                if (!Number.isFinite(value)) return;
                setStartTime(
                  clamp(
                    value,
                    0,
                    Math.min(endTime ?? value, duration ?? value),
                  ),
                );
              }}
              placeholder={t("startTime")}
            />
            <p>:</p>
            <Input
              type="number"
              className="flex-1"
              min={0}
              id={`endTime-${id}`}
              value={formatNumericInput(endTime ?? 0)}
              disabled={
                status === "converting" || duration === null || uploadLoading
              }
              onChange={(event) => {
                const value = Number(event.target.value);
                if (!Number.isFinite(value)) return;
                const upper = duration ?? value;
                setEndTime(clamp(value, startTime + 0.01, upper));
              }}
              placeholder={t("endTime")}
            />
          </div>
          {statusMessage && (
            <span className={cn("text-sm", statusMessage.tone)}>
              {statusMessage.text}
              {statusMessage.action && (
                <Button onClick={statusMessage.action}>{t("retry")}</Button>
              )}
            </span>
          )}
          <Button
            onClick={trim}
            disabled={
              status === "converting" || status === "idle" || uploadLoading
            }
            className="mt-3"
          >
            {status === "converting" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Scissors />
            )}
            {status === "converting" ? `${progress}%` : t("trim")}
          </Button>
        </div>
        <DialogFooter>
          <Button
            disabled={
              status === "converting" ||
              !file ||
              loading ||
              !startEndValid ||
              clipLength <= 0.05 ||
              uploadLoading
            }
            variant="outline"
            onClick={uploadVideo}
          >
            {uploadLoading ? <Loader2 className="animate-spin" /> : t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
