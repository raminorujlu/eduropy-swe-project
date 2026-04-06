"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FilePlus2,
  Loader2,
  ZoomIn,
  ZoomOut,
  RotateCwSquare,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Pen,
  Check,
  RotateCcw,
  Info,
  AlignEndVertical,
  AlignCenterVertical,
  AlignStartVertical,
  InfoIcon,
  Download,
} from "lucide-react";
import { useState, ChangeEvent, useRef, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";
import { Id } from "../../../../convex/_generated/dataModel";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { useTranslations } from "next-intl";
import { useCoursePageStore } from "@/stores/course-page-store";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface IPdfProps {
  id: string;
  src?: Id<"_storage"> | string;
  srcType?: "file" | "link";
  align?: "start" | "center" | "end";
  width?: number;
  height?: number;
  scale?: number;
  margin?: { top: number; bottom: number };
  downloadable?: boolean;
}

export const PdfComponent = ({
  id,
  src: rawSrc,
  srcType,
  width = 30,
  height = 12.5,
  scale = 1,
  align = "center",
  margin = { top: 10, bottom: 10 },
  downloadable = false,
}: IPdfProps) => {
  const t = useTranslations("editor.toolbox.elements.pdf");
  const { updateBlock } = useCoursePageStore();
  const [numOfPages, setNumOfPages] = useState<number>();
  const [pdfError, setPdfError] = useState(false);
  const [, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rotation, setRotation] = useState(0);

  const src = rawSrc === "undefined" ? undefined : rawSrc;

  const media = useQuery(
    api.pages.getMedia,
    src && srcType === "file"
      ? {
          storageId: src as Id<"_storage">,
        }
      : "skip",
  );

  const onPdfLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumOfPages(numPages);
    setIsLoading(false);
  };

  const onPdfLoadStart = () => {
    setIsLoading(true);
    setPdfError(false);
  };

  const onPdfLoadError = () => {
    setPdfError(true);
    setIsLoading(false);
  };

  const goToPrevPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  }, [currentPage]);

  const goToNextPage = useCallback(() => {
    if (numOfPages && currentPage < numOfPages) {
      setCurrentPage(currentPage + 1);
    }
  }, [currentPage, numOfPages]);

  const zoomIn = useCallback(() => {
    updateBlock(id, { scale: Math.min((scale || 1) + 0.1, 2) });
  }, [id, scale, updateBlock]);

  const zoomOut = useCallback(() => {
    updateBlock(id, { scale: Math.max((scale || 1) - 0.1, 0.1) });
  }, [id, scale, updateBlock]);

  const rotate = useCallback(() => {
    setRotation(rotation + 90);
  }, [rotation]);

  const handleDownload = useCallback(async () => {
    if (!media) return;

    try {
      const response = await fetch(media);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `document.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download PDF:", error);
    }
  }, [media]);

  const containerStyle = {
    width: `${width}%`,
    height: `${height}rem`,
    minHeight: "200px",
    maxHeight: "90vh",
  };
  return (
    <div
      className={cn("flex w-full", `justify-${align}`)}
      style={{ marginTop: margin?.top, marginBottom: margin?.bottom }}
    >
      <div
        style={containerStyle}
        className={cn(
          "rounded-lg bg-white flex flex-col",
          !src
            ? "border-2 border-dashed shadow-inner border-gray-300"
            : "border",
        )}
      >
        {!src ? (
          <div className="grid place-items-center text-center size-full relative overflow-hidden">
            <p className="text-zinc-400 -translate-y-3/4">{t("uploadPdf")}</p>
            <svg
              className="absolute top-1/2 left-1/2 -translate-x-1/2 size-2/3 z-0 opacity-15"
              viewBox="0 0 14 16"
            >
              <g transform="translate(-.67 -.73)scale(.04589)">
                <path
                  fill="#fff"
                  d="M51.79 356.65V23.99H204.5l78.15 78.08v254.58z"
                />
                <path d="m201.19 31.99 73.46 73.4v243.25H59.79V31.98zm6.62-16H43.8v348.66h246.85V98.74z" />
              </g>
              <g transform="translate(-.67 -.73)scale(.04589)">
                <path
                  fill="#fff"
                  d="M282.65 356.65H51.79V23.99H204.5l1.81 1.81v74.53h74.59l1.75 1.74z"
                />
                <path d="M198.31 31.99v76.34h76.34v240.32H59.79V31.99zm9.5-16H43.79v348.66h246.85V98.75l-6.43-6.43H214.3V22.48z" />
              </g>
              <g
                transform="translate(-.67 -.73)scale(.04589)"
                strokeWidth="21.79"
              >
                <path d="M258.31 87.75h-38.67V48.67l38.67 37.71z" />
                <path d="m227.64 67.65 12.41 12.1h-12.41zm-5-27.23h-11v55.33h54.67V83.01z" />
              </g>
              <g
                transform="translate(-.67 -.73)scale(.04589)"
                fill="#ed1c24"
                strokeWidth="212.65"
              >
                <path d="M311.89 284.49H22.54V167.68l14.75-14.74v18.55h259.86v-18.55l14.74 14.74z" />
                <path d="m303.65 168.63 1.75 1.75V278H29.05V170.38l1.74-1.75v9.36h272.85zm-13-31.38v27.74H43.8v-27.74l-27.75 27.74v126H318.4V165z" />
              </g>
              <path fill="none" d="M1.72 7.95H12.4v4.03H1.72z" />
              <path
                d="M2.14 11.73V7.91h1.4q.31 0 .6.07.28.06.49.2.2.16.33.4t.13.6-.13.6q-.12.26-.33.42t-.49.24-.58.08h-.4v1.21zm1.01-2h.37q.3 0 .44-.15t.14-.4-.15-.36-.46-.11h-.34zm2.56 2V7.91h1.13q.44 0 .8.1t.62.34.4.59.14.86-.14.87-.4.6-.6.35-.76.11zm1.01-.81h.06q.2 0 .4-.05.17-.05.3-.17.14-.13.21-.34t.08-.56-.08-.54-.2-.33q-.14-.12-.32-.16t-.39-.05h-.06zm2.77.81V7.91h2.49v.85H10.5v.73h1.26v.84H10.5v1.4z"
                fill="#fff"
              />
            </svg>
          </div>
        ) : (
          <>
            <div
              className={cn(
                "flex items-center justify-between p-2 border-b bg-gray-50",
                width < 45 ? "flex-col space-y-2" : "flex-row space-x-1",
              )}
            >
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={goToPrevPage}
                  disabled={currentPage <= 1}
                >
                  <ChevronLeft size={16} />
                </Button>
                <div className="flex items-center justify-center flex-nowrap space-x-2 px-2">
                  <Input
                    className="flex-1 shadow-inner"
                    type="number"
                    min={1}
                    max={numOfPages || 1}
                    value={currentPage}
                    onChange={(e) => setCurrentPage(Number(e.target.value))}
                  />
                  <p className="text-sm flex-1 font-medium">
                    / {numOfPages || 1}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={goToNextPage}
                  disabled={!numOfPages || currentPage >= numOfPages}
                >
                  <ChevronRight size={16} />
                </Button>
              </div>

              <div className="flex items-center gap-1">
                <Button size="icon" variant="outline" onClick={zoomOut}>
                  <ZoomOut size={16} />
                </Button>
                <span className="text-sm px-2 min-w-[60px] text-center">
                  {Math.round((scale || 1) * 100)}%
                </span>
                <Button size="icon" variant="outline" onClick={zoomIn}>
                  <ZoomIn size={16} />
                </Button>
                <Button size="icon" variant="outline" onClick={rotate}>
                  <RotateCwSquare size={16} />
                </Button>
                {media && downloadable && (
                  <>
                    <Separator orientation="vertical" className="h-7 mx-2" />
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={handleDownload}
                    >
                      <Download />
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* PDF Content */}
            <div className="flex-1 overflow-auto">
              {pdfError ? (
                <div className="grid place-items-center h-full">
                  <div className="text-center">
                    <p className="text-red-500 mb-2">{t("notUploaded")}</p>
                    <Button
                      onClick={() => {
                        setPdfError(false);
                        setIsLoading(true);
                      }}
                      variant="outline"
                      size="icon"
                    >
                      <RotateCcw />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-center p-4">
                  <Document
                    error={
                      <div className="grid place-items-center h-full">
                        <div className="text-center">
                          <p className="text-red-500 mb-2">
                            {t("notUploaded")}
                          </p>
                          <Button
                            onClick={() => {
                              setPdfError(false);
                              setIsLoading(true);
                            }}
                            variant="outline"
                            size="icon"
                          >
                            <RotateCcw />
                          </Button>
                        </div>
                      </div>
                    }
                    loading={
                      <div className="grid place-items-center h-64">
                        <Loader2 className="animate-spin text-zinc-400 size-8" />
                      </div>
                    }
                    noData={
                      <div className="grid place-items-center h-full">
                        <div className="text-center">
                          <p className="text-red-500 mb-2">{t("notFound")}</p>
                        </div>
                      </div>
                    }
                    onLoadStart={onPdfLoadStart}
                    onLoadError={onPdfLoadError}
                    onLoadSuccess={onPdfLoadSuccess}
                    file={srcType === "file" ? media : src}
                    className="w-full"
                  >
                    <Page
                      loading={
                        <div className="grid place-items-center h-64">
                          <Loader2 className="animate-spin text-zinc-400 size-8" />
                        </div>
                      }
                      error={
                        <div className="grid place-items-center h-full">
                          <div className="text-center">
                            <p className="text-red-500 mb-2">
                              {t("pageNotUploaded")}
                            </p>
                          </div>
                        </div>
                      }
                      noData={
                        <div className="grid place-items-center h-full">
                          <div className="text-center">
                            <p className="text-red-500 mb-2">
                              {t("pageNotFound")}
                            </p>
                          </div>
                        </div>
                      }
                      pageNumber={currentPage}
                      scale={scale}
                      rotate={rotation}
                      renderTextLayer={true}
                      renderAnnotationLayer={false}
                      className="shadow-lg"
                    />
                  </Document>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const PdfSettings = ({ id }: { id: string }) => {
  const t = useTranslations("editor.toolbox.elements.pdf.settings");
  const { blocks, updateBlock } = useCoursePageStore();
  const block = blocks.find((b) => b.id === id);

  // 2. Safely extract data for initial hook states
  const blockData = block?.data.type === "pdf" ? block.data : null;
  const srcProp = blockData?.src;
  const srcType = blockData?.srcType;
  const scale = blockData?.scale || 1;
  const align = blockData?.align || "center";
  const width = blockData?.width || 30;
  const height = blockData?.height || 12.5;
  const margin = blockData?.margin || { top: 10, bottom: 10 };
  const downloadable = blockData?.downloadable || false;
  const [src, setSrc] = useState(srcProp);
  const [linkEditing, setLinkEditing] = useState(false);
  const [link, setLink] = useState(srcType === "link" ? srcProp : "");
  const [linkError, setLinkError] = useState(false);
  const [loading, setLoading] = useState(false);
  const contentDoc = useRef<HTMLInputElement>(null);

  const { courseSlug, pageOrder } = useParams<{
    courseSlug: string;
    pageOrder: string;
  }>();
  const course = useQuery(api.courses.getCourseBySlug, { slug: courseSlug });
  const pageId = course?.pages.find(
    (page) => page.pageOrder === Number(pageOrder),
  )?.pageId;

  const generateMediaUrl = useMutation(api.pages.generateMediaUrl);
  const uploadMedia = useMutation(api.pages.uploadMedia);
  // 4. Early return after hooks
  if (!blockData) return null;

  const alignIcon = (align: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      start: <AlignEndVertical />,
      center: <AlignCenterVertical />,
      end: <AlignStartVertical />,
    };
    return icons[align];
  };

  const onDocLoad = async (event: ChangeEvent<HTMLInputElement>) => {
    setLoading(true);
    const { files } = event.target;
    if (files?.[0]) {
      const fileUrl = URL.createObjectURL(files[0]);
      const mediaUrl = await generateMediaUrl();
      const result = await fetch(mediaUrl, {
        method: "POST",
        headers: { "Content-Type": files[0].type },
        body: files[0],
      });
      const { storageId } = await result.json();
      if (pageId) {
        await uploadMedia({
          storageId,
          pageId,
          previousMediaId: (srcProp as Id<"_storage">) ?? null,
        });
      }
      setSrc(fileUrl);
      updateBlock(id, { srcType: "file", src: storageId });
    }
    event.target.value = "";
    setLoading(false);
  };

  const handleLinkSubmit = async () => {
    setLoading(true);
    if (!link || link.trim() === "") {
      updateBlock(id, { srcType: undefined, src: undefined });
    } else {
      let response;
      try {
        response = await fetch(link, { method: "HEAD", mode: "cors" });
      } catch {
        setLinkEditing(false);
        setLinkError(true);
      }
      const contentType = response?.headers.get("content-type");
      if (contentType?.includes("application/pdf")) {
        updateBlock(id, { srcType: "link", src: link });
        setLinkEditing(false);
        setLinkError(false);
      } else {
        setLinkError(true);
      }
    }
    setLoading(false);
  };

  return loading ? (
    <Loader2
      strokeWidth={1.25}
      className="animate-spin size-12 text-zinc-400 w-full"
    />
  ) : (
    <div className="w-full mt-3 flex flex-col space-y-4">
      {srcType === "file" ? (
        <div className="flex flex-col items-center space-y-3">
          <Label
            htmlFor={`documentContent-update-${id}`}
            className="flex items-center justify-center w-full"
          >
            <div className="inline-flex cursor-pointer items-center transition-all active:scale-[0.97] justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2">
              <RefreshCw /> {t("changeFile")}
            </div>
            <Input
              ref={contentDoc}
              id={`documentContent-update-${id}`}
              accept="application/pdf"
              type="file"
              onChange={onDocLoad}
              className="hidden"
            />
          </Label>
        </div>
      ) : srcType === "link" ? (
        <div className="w-full">
          <div className="relative group">
            <Input
              type="text"
              placeholder={t("addLink")}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className={cn(
                "pr-12",
                link === "" && "italic",
                linkError && "border-red-500 bg-red-100",
              )}
              disabled={!linkEditing}
            />
            {linkEditing ? (
              <Button
                size={"icon"}
                variant={"outline"}
                onClick={handleLinkSubmit}
                className="absolute right-0 top-0 h-full rounded-s-none"
              >
                <Check size={18} className="text-zinc-500" />
              </Button>
            ) : (
              <Button
                size={"icon"}
                variant={"outline"}
                onClick={() => setLinkEditing(true)}
                className="absolute right-0 top-0 h-full rounded-s-none invisible group-hover:visible"
              >
                <Pen size={18} className="text-zinc-500" />
              </Button>
            )}
          </div>

          {linkError && (
            <p className="text-red-500 mt-2 text-xs font-semibold flex items-center justify-start gap-x-1">
              {t("error.title")}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent className="bg-red-100 border border-red-500 text-red-500 shadow-lg">
                    <p>{t("error.message")}</p>
                    <ul className="list-disc pl-2">
                      <li>{t("error.reason1")}</li>
                      <li>{t("error.reason2")}</li>
                    </ul>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center space-y-3">
          <Label
            htmlFor={`documentContent${id}`}
            className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 w-full aspect-video rounded-lg cursor-pointer bg-transparent hover:bg-zinc-200/50 duration-100"
          >
            <div className="flex flex-col items-center space-y-2">
              <FilePlus2 size={24} className="text-zinc-400" />
              <p className="text-xs text-gray-500 text-center">{t("upload")}</p>
            </div>
            <Input
              ref={contentDoc}
              id={`documentContent${id}`}
              accept="application/pdf"
              type="file"
              onChange={onDocLoad}
              className="hidden"
            />
          </Label>

          <div className="flex items-center w-full">
            <Separator dir="horizontal" className="w-1/3" />
            <span className="px-2 text-xs text-zinc-400 uppercase">
              {t("or")}
            </span>
            <Separator dir="horizontal" className="w-1/3" />
          </div>

          <div className="w-full">
            <div className="relative group">
              <Input
                type="text"
                placeholder={t("addLink")}
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className={cn(
                  "pr-12",
                  link === "" && "italic",
                  linkError && "border-red-500 bg-red-100",
                )}
                disabled={!linkEditing}
              />
              {linkEditing ? (
                <Button
                  size={"icon"}
                  variant={"outline"}
                  onClick={handleLinkSubmit}
                  className="absolute right-0 top-0 h-full rounded-s-none"
                >
                  <Check size={18} className="text-zinc-500" />
                </Button>
              ) : (
                <Button
                  size={"icon"}
                  variant={"outline"}
                  onClick={() => setLinkEditing(true)}
                  className="absolute right-0 top-0 h-full rounded-s-none invisible group-hover:visible"
                >
                  <Pen size={18} className="text-zinc-500" />
                </Button>
              )}
            </div>
            {linkError && (
              <p className="text-red-500 mt-2 text-xs font-semibold flex items-center justify-start gap-x-1">
                {t("error.title")}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="size-4 cursor-pointer" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-red-100 border border-red-500 text-red-500 shadow-lg">
                      <p>{t("error.message")}</p>
                      <ul className="list-disc pl-2">
                        <li>{t("error.reason1")}</li>
                        <li>{t("error.reason2")}</li>
                      </ul>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </p>
            )}
          </div>
        </div>
      )}

      {src && (
        <div className="space-y-3">
          <div>
            <span className="text-sm">{t("zoom")}</span>
            <Slider
              value={[scale || 1]}
              min={0.1}
              max={2}
              step={0.1}
              onValueChange={(value) => updateBlock(id, { scale: value[0] })}
              className="mt-2"
            />
          </div>
        </div>
      )}
      <div className="flex items-center justify-between space-x-2">
        <div className="flex flex-nowrap items-center justify-start gap-1">
          <Label htmlFor="download-permission" className="text-sm font-normal">
            {t("download.label")}
          </Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon size={14} className="text-zinc-400" />
              </TooltipTrigger>
              <TooltipContent
                align="end"
                className="bg-secondary border text-primary max-w-[200px] shadow"
              >
                {t("download.message")}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Switch
          checked={downloadable}
          onCheckedChange={(checked) =>
            updateBlock(id, { downloadable: checked })
          }
          className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
          id="download-permission"
        />
      </div>
      <Separator dir="horizontal" />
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
