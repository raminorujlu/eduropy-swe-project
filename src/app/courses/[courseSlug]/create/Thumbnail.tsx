import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Crop,
  ImagePlus,
  Loader2,
  RectangleHorizontal,
  Trash2,
} from "lucide-react";
import { useState, useRef, useEffect, ChangeEvent } from "react";
import {
  Cropper,
  ImageRestriction,
  type CropperRef,
} from "react-advanced-cropper";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import imageCompression from "browser-image-compression";
import { canvasToFile } from "@/lib/canvasToFile";
import { Doc, Id } from "../../../../../convex/_generated/dataModel";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

export default function Thumbnail({
  course,
}: Readonly<{ course: Doc<"courses"> | "guest" }>) {
  const t = useTranslations("courseCreatePage.thumbnail");
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const cropperRef = useRef<CropperRef>(null);
  const [src, setSrc] = useState<string | null>();
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [thumbnailModal, setThumbnailModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const courseThumbnail = useQuery(
    api.courses.getThumbnail,
    course === "guest"
      ? "skip"
      : {
          storageId: course?.thumbnail,
        },
  );
  const deleteThumbnail = useMutation(api.courses.deleteThumbnail);
  const generateThumbnailUrl = useMutation(api.courses.generateThumbnailUrl);
  const updateThumbnail = useMutation(api.courses.updateThumbnail);

  const onImageLoad = (event: ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target;
    if (files?.[0]) {
      setPreviewSrc(URL.createObjectURL(files[0]));
    }
    setThumbnailModal(true);
    event.target.value = "";
  };

  const onCrop = async () => {
    if (course === "guest") return;
    setIsLoading(true);
    const previewImage = cropperRef.current?.getCanvas();
    const file = await canvasToFile(previewImage!, "thumbnail");
    // const compressedImage = await imageCompression(file as File, {
    //   maxSizeMB: 0.5,
    //   useWebWorker: true,
    // });
    const postUrl = await generateThumbnailUrl();
    const result = await fetch(postUrl, {
      method: "POST",
      headers: { "Content-Type": (file as File).type },
      body: file as File,
    });
    const { storageId } = await result.json();
    updateThumbnail({ courseId: course._id, thumbnail: storageId });
    setThumbnailModal(false);
    setIsLoading(false);
  };
  useEffect(() => {
    if (courseThumbnail) {
      setSrc(courseThumbnail);
    }
  }, [courseThumbnail]);
  return course === "guest" ? (
    <div
      className="flex flex-col items-center w-full lg:w-auto flex-1 h-full aspect-video justify-center border-2 border-zinc-300 border-dashed rounded-lg cursor-pointer bg-zinc-50 hover:bg-zinc-100"
      onClick={() => toast.info(t("authForEdit"))}
    >
      <div className="flex flex-col items-center justify-center">
        <ImagePlus className="size-8 mb-2 text-zinc-400" />
        <p className="mb-2 text-sm text-gray-500 text-center">
          {t("authForEdit")}
        </p>
      </div>
    </div>
  ) : (
    <>
      {src ? (
        <div className="relative flex-1 group p-0">
          <div className="size-full absolute top-0 left-0 hidden group-hover:flex items-center justify-center space-x-2 bg-black/60 rounded-md">
            <Button
              variant={"outline"}
              size={"icon"}
              className="rounded-full"
              onClick={() => setThumbnailModal(true)}
            >
              <Crop />
            </Button>
            <Button
              variant={"destructive"}
              size={"icon"}
              className="rounded-full"
              onClick={() => {
                deleteThumbnail({
                  courseId: course._id,
                  storageId: course?.thumbnail as Id<"_storage">,
                });
                setSrc(null);
              }}
            >
              <Trash2 />
            </Button>
          </div>
          <Image
            className="w-full rounded-md border aspect-video"
            src={src}
            alt={course?.title}
            width={320}
            height={180}
          />
        </div>
      ) : (
        <Label
          htmlFor="courseThumbnail"
          className="flex flex-col items-center w-full lg:w-auto flex-1 h-full aspect-video justify-center border-2 border-zinc-300 border-dashed rounded-lg cursor-pointer bg-zinc-50 hover:bg-zinc-100"
        >
          <div className="flex flex-col items-center justify-center">
            <ImagePlus className="size-8 text-zinc-400" strokeWidth={1.5} />
            <p className="text-sm my-1.5 text-zinc-400 text-center">
              {t("label")}
            </p>
            <div className="px-3 rounded-full text-zinc-400 font-medium shadow-none flex items-center justify-between gap-x-1.5">
              <RectangleHorizontal strokeWidth={1.75} size={20} />
              16 : 9
            </div>
          </div>
          <Input
            ref={thumbnailInputRef}
            id="courseThumbnail"
            accept="image/*"
            type="file"
            onChange={onImageLoad}
            className="hidden"
          />
        </Label>
      )}
      <Dialog open={thumbnailModal} onOpenChange={setThumbnailModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
          </DialogHeader>
          <Cropper
            className="rounded-md h-80"
            imageRestriction={ImageRestriction.fitArea}
            ref={cropperRef}
            src={src ?? previewSrc}
            stencilProps={{
              aspectRatio: 16 / 9,
              grid: true,
            }}
          />
          <DialogFooter>
            <Button disabled={isLoading} onClick={onCrop} variant={"outline"}>
              {isLoading ? <Loader2 className="animate-spin" /> : t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
