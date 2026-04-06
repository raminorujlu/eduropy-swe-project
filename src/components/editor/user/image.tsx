"use client";
import { Input } from "@/components/ui/input";
import {
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartVertical,
  Crop,
  ImageIcon,
  ImagePlus,
  Loader2,
  Trash2,
} from "lucide-react";
import { useState, useRef, type ChangeEvent } from "react";
import { Cropper, type CropperRef } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { canvasToFile } from "@/lib/canvasToFile";
import imageCompression from "browser-image-compression";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";
import { Id } from "../../../../convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "next-intl";
import styled from "styled-components";
import { useCoursePageStore } from "@/stores/course-page-store";

interface IImageProps {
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
}>`
  width: ${(props) => props.$width}%;
  height: ${(props) => props.$height}rem;
  margin-top: ${(props) => props.$marginTop}px;
  margin-bottom: ${(props) => props.$marginBottom}px;
  border-radius: ${(props) => props.$borderRadius}px;
  overflow: hidden;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

export const ImageComponent = ({
  width,
  height,
  src,
  borderRadius,
  align,
  margin,
}: IImageProps) => {
  const t = useTranslations("editor.toolbox.elements.image");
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
        $width={width ?? 30}
        $height={height ?? 12.5}
        $borderRadius={borderRadius ?? 0}
        $marginTop={margin?.top ?? 0}
        $marginBottom={margin?.bottom ?? 0}
      >
        {!media ? (
          <div
            className={
              "grid place-items-center border border-zinc-300 size-full bg-zinc-50"
            }
            style={{
              borderRadius: `${borderRadius}px`,
            }}
          >
            <ImageIcon size={64} className="text-zinc-400" strokeWidth={1.5} />
          </div>
        ) : (
          <Image
            className="rounded-md object-cover"
            src={media}
            unoptimized
            alt={t("name")}
            width={width}
            height={height}
            style={{
              width: `100%`,
              height: `100%`,
              borderRadius: `${borderRadius}px`,
            }}
          />
        )}
      </Wrapper>
    </div>
  );
};

export const ImageSettings = ({ id }: { id: string }) => {
  const t = useTranslations("editor.toolbox.elements.image.settings");
  const { blocks, updateBlock } = useCoursePageStore();
  const block = blocks.find((b) => b.id === id);
  const blockData = block?.data.type === "image" ? block.data : null;
  const srcProp = blockData?.src;
  const align = blockData?.align || "center";
  const width = blockData?.width || 30;
  const height = blockData?.height || 12.5;
  const borderRadius = blockData?.borderRadius || 10;
  const margin = blockData?.margin || { top: 10, bottom: 10 };

  const [src, setSrc] = useState<string | Id<"_storage"> | null>(
    srcProp ?? null,
  );
  const [editing, setEditing] = useState(false);
  const mediaFromStorage = useQuery(
    api.pages.getMedia,
    srcProp ? { storageId: srcProp } : "skip",
  );
  const [modalImageLoading, setModalImageLoading] = useState(false);
  // TODO: Instead of fetching course, pass it to props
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
  const deleteMedia = useMutation(api.pages.deleteMedia);
  const contentImage = useRef<HTMLInputElement>(null);

  const onImageLoad = (event: ChangeEvent<HTMLInputElement>) => {
    setEditing(true);
    const { files } = event.target;
    if (files?.[0]) {
      setSrc(URL.createObjectURL(files[0]));
    }
    event.target.value = "";
  };

  const alignIcon = (align: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      start: <AlignEndVertical />,
      center: <AlignCenterVertical />,
      end: <AlignStartVertical />,
    };
    return icons[align];
  };

  const cropperRef = useRef<CropperRef>(null);

  const onCrop = async () => {
    setModalImageLoading(true);
    const previewImage = cropperRef.current?.getCanvas();
    const file = await canvasToFile(previewImage!, id);
    const compressedImage = await imageCompression(file as File, {
      maxSizeMB: 1,
      useWebWorker: true,
    });
    const mediaUrl = await generateMediaUrl();
    const result = await fetch(mediaUrl, {
      method: "POST",
      headers: { "Content-Type": (file as File).type },
      body: compressedImage,
    });
    const { storageId } = await result.json();
    if (pageId) {
      await uploadMedia({
        storageId,
        pageId,
        previousMediaId: srcProp ?? null,
      });
    }
    updateBlock(id, { src: storageId });
    setEditing(false);
    setModalImageLoading(false);
  };

  if (!block || block.data.type !== "image") return null;

  return !editing ? (
    <div className="w-full mt-3 flex flex-col space-y-3">
      {!srcProp ? (
        <Label
          htmlFor={`imageContent${id}`}
          className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 w-full aspect-video rounded-lg cursor-pointer bg-transparent hover:bg-zinc-200/50 duration-100 px-1"
        >
          <div className="flex flex-col items-center space-y-2">
            <ImagePlus size={24} className="text-zinc-400" />
            <p className="text-xs text-gray-500 text-center">
              {t("uploadImage")}
            </p>
          </div>
          <Input
            ref={contentImage}
            id={`imageContent${id}`}
            accept="image/*"
            type="file"
            onChange={onImageLoad}
            className="hidden sr-only"
          />
        </Label>
      ) : (
        <>
          <Button
            onClick={() => {
              setEditing(true);
            }}
            variant={"outline"}
          >
            <Crop /> {t("crop")}
          </Button>
          <Button
            onClick={async () => {
              if (srcProp && pageId) {
                await deleteMedia({
                  storageId: srcProp,
                  pageId,
                });
              }
              setSrc(null);
              updateBlock(id, { src: null });
            }}
            variant={"destructive"}
          >
            <Trash2 />
            {t("deleteImage")}
          </Button>
        </>
      )}
      <span className="text-sm">{t("imageAlign")}</span>
      <div className="flex flex-nowrap items-center justify-center border rounded-lg p-1 bg-secondary">
        <RadioGroup
          className="flex flex-row flex-1 items-center justify-between"
          defaultValue={align}
          onValueChange={(val) =>
            updateBlock(id, { align: val as "start" | "center" | "end" })
          }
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
        <Cropper
          className="rounded-md h-80"
          ref={cropperRef}
          src={srcProp ? mediaFromStorage : src}
          stencilProps={{
            grid: true,
          }}
        />
        <DialogFooter>
          <Button
            disabled={modalImageLoading}
            variant="outline"
            onClick={onCrop}
          >
            {modalImageLoading ? (
              <Loader2 className="animate-spin" />
            ) : (
              t("save")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
