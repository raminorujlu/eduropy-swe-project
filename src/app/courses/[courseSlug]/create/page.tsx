// src/app/courses/[courseSlug]/create/page.tsx

"use client";

import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import Thumbnail from "@/app/courses/[courseSlug]/create/Thumbnail";
import { useState, useEffect, use } from "react";
import { useRouter, notFound, usePathname } from "next/navigation";
import CoursePageCard from "@/components/course-page-card";
import { Button } from "@/components/ui/button";
import {
  Check,
  ChevronsUpDown,
  ClipboardList,
  EyeOff,
  FilePlus2,
  Globe,
  Loader2,
  LoaderCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  DragOverEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Doc, Id } from "../../../../../convex/_generated/dataModel";
import "react-advanced-cropper/dist/style.css";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { useOrganization, useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import AssignCheckCard from "@/components/enterprise/assign-check-card";
import type { Route } from "next";
import { useTranslations } from "next-intl";
import { BlockDataType } from "../../../../../convex/schema";

interface ICoursePage {
  pageId: Id<"pages">;
  pageTitle: string;
  pageOrder: number;
}

interface Status {
  value: Doc<"courses">["status"];
  label: string;
  icon: React.ReactNode;
}

export default function CourseCreatePage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const t = useTranslations("courseCreatePage");
  const { courseSlug } = use(params);
  const router = useRouter();
  const pathname = usePathname();
  const { organization } = useOrganization();
  const { user } = useUser();
  const guestMode =
    courseSlug === "guest" && pathname === "/courses/guest/create";
  const currentUser = useQuery(
    api.users.getUser,
    user && !guestMode ? { clerkId: user?.id } : "skip",
  );
  const course = useQuery(
    api.courses.getCourseBySlug,
    guestMode ? "skip" : { slug: courseSlug },
  );
  const [guestCourse, setGuestCourse] = useState<{
    title: string;
    description: string;
    pages: Array<{
      pageOrder: number;
      pageTitle: string;
      blocks: BlockDataType[];
    }>;
  }>({
    title: "",
    description: "",
    pages: [],
  });
  const isLoading = guestMode
    ? guestCourse.pages.length === 0
    : !course || !currentUser || currentUser._id !== course.authorId;
  const [assignGroupsModal, setAssignGroupsModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [newPageLoading, setNewPageLoading] = useState(false);

  const updatePages = useMutation(api.courses.updatePages);
  const createPage = useMutation(api.pages.createPage);
  const updateCourseTitle = useMutation(api.courses.updateCourseTitle);
  const updateCourseDescription = useMutation(
    api.courses.updateCourseDescription,
  );
  const updateCoursePrice = useMutation(api.courses.updateCoursePrice);
  const updateCourseStatus = useMutation(api.courses.updateCourseStatus);
  const deleteCourse = useMutation(api.courses.deleteCourse);

  const {
    results: groups,
    status,
    loadMore,
    isLoading: groupsLoading,
  } = usePaginatedQuery(
    api.groups.getAllOrgGroups,
    organization ? { orgClerkId: organization?.id as string } : "skip",
    { initialNumItems: 10 },
  );

  const statusArr: Array<Status> = [
    { value: "published", label: t("status.published"), icon: <Globe /> },
    {
      value: "draft",
      label: t("status.draft"),
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          fill="currentColor"
        >
          <g fill="none" fillRule="evenodd">
            <path
              d="M16 0v16H0V0h16ZM8.395999999999999 15.505333333333333l-0.008 0.0013333333333333333 -0.047333333333333324 0.023333333333333334 -0.013333333333333332 0.0026666666666666666 -0.009333333333333332 -0.0026666666666666666 -0.047333333333333324 -0.023999999999999997c-0.006666666666666666 -0.002 -0.012666666666666666 0 -0.016 0.004l-0.0026666666666666666 0.006666666666666666 -0.011333333333333334 0.2853333333333333 0.003333333333333333 0.013333333333333332 0.006666666666666666 0.008666666666666666 0.06933333333333333 0.049333333333333326 0.009999999999999998 0.0026666666666666666 0.008 -0.0026666666666666666 0.06933333333333333 -0.049333333333333326 0.008 -0.010666666666666666 0.0026666666666666666 -0.011333333333333334 -0.011333333333333334 -0.2846666666666666c-0.0013333333333333333 -0.006666666666666666 -0.005999999999999999 -0.011333333333333334 -0.010666666666666666 -0.011999999999999999Zm0.176 -0.07533333333333334 -0.009333333333333332 0.0013333333333333333 -0.12266666666666666 0.062 -0.006666666666666666 0.006666666666666666 -0.002 0.007333333333333332 0.011999999999999999 0.2866666666666666 0.003333333333333333 0.008 0.005333333333333333 0.005333333333333333 0.134 0.06133333333333333c0.008 0.0026666666666666666 0.015333333333333332 0 0.019333333333333334 -0.005333333333333333l0.0026666666666666666 -0.009333333333333332 -0.02266666666666667 -0.4093333333333333c-0.002 -0.008 -0.006666666666666666 -0.013333333333333332 -0.013333333333333332 -0.014666666666666665Zm-0.4766666666666666 0.0013333333333333333a0.015333333333333332 0.015333333333333332 0 0 0 -0.018 0.004l-0.004 0.009333333333333332 -0.02266666666666667 0.4093333333333333c0 0.008 0.004666666666666666 0.013333333333333332 0.011333333333333334 0.016l0.009999999999999998 -0.0013333333333333333 0.134 -0.062 0.006666666666666666 -0.005333333333333333 0.002 -0.007333333333333332 0.011999999999999999 -0.2866666666666666 -0.002 -0.008 -0.006666666666666666 -0.006666666666666666 -0.12266666666666666 -0.06133333333333333Z"
              strokeWidth="0.75"
            ></path>
            <path
              fill="currentColor"
              d="M10.826 3.1933333333333334c-0.3966666666666666 0.08466666666666667 -0.9706666666666666 0.31866666666666665 -1.6999999999999997 0.7233333333333333 -1.3559999999999999 0.7513333333333333 -3.175333333333333 2.1959999999999997 -5.299333333333333 4.532a0.6666666666666666 0.6666666666666666 0 1 1 -0.9866666666666666 -0.8973333333333333c2.1839999999999997 -2.402 4.1146666666666665 -3.956 5.6386666666666665 -4.801333333333333 0.7733333333333332 -0.42866666666666664 1.4833333333333334 -0.736 2.0713333333333335 -0.86 0.5186666666666666 -0.11066666666666666 1.2946666666666666 -0.14066666666666666 1.694 0.512 0.18066666666666667 0.29533333333333334 0.20866666666666667 0.6319999999999999 0.17666666666666667 0.9359999999999999 -0.032 0.30733333333333335 -0.13133333333333333 0.6433333333333333 -0.27799999999999997 0.9993333333333334 -0.29333333333333333 0.7126666666666666 -0.8213333333333332 1.6133333333333333 -1.5979999999999999 2.7133333333333334 -0.908 1.2866666666666666 -1.4020000000000001 2.1606666666666667 -1.6246666666666665 2.7266666666666666a2.5733333333333333 2.5733333333333333 0 0 0 -0.10866666666666666 0.3333333333333333c0.06999999999999999 -0.014666666666666665 0.15333333333333332 -0.03733333333333333 0.252 -0.06999999999999999 0.37 -0.12333333333333332 0.8233333333333334 -0.35 1.2599999999999998 -0.612 0.42666666666666664 -0.256 0.8133333333333332 -0.44133333333333336 1.148 -0.4933333333333333 0.17533333333333334 -0.026666666666666665 0.40599999999999997 -0.028666666666666663 0.6306666666666666 0.08399999999999999 0.246 0.12333333333333332 0.38399999999999995 0.3313333333333333 0.44866666666666666 0.5286666666666666 0.09533333333333333 0.29266666666666663 0.052 0.6086666666666667 -0.016 0.9013333333333333 -0.11 0.4753333333333333 -0.29533333333333334 0.9299999999999999 -0.414 1.4026666666666667 0.07266666666666666 -0.030666666666666665 0.15466666666666667 -0.06866666666666665 0.248 -0.11466666666666665a0.6666666666666666 0.6666666666666666 0 0 1 0.596 1.192c-0.43333333333333335 0.21666666666666667 -0.8433333333333333 0.368 -1.2066666666666666 0.3666666666666667a1.0446666666666666 1.0446666666666666 0 0 1 -0.6226666666666667 -0.1933333333333333 0.9786666666666666 0.9786666666666666 0 0 1 -0.36 -0.532c-0.09066666666666667 -0.32066666666666666 -0.03266666666666666 -0.6713333333333332 0.022 -0.9146666666666667 0.08666666666666667 -0.3946666666666666 0.22466666666666668 -0.7746666666666666 0.3426666666666667 -1.16 -0.536 0.30466666666666664 -1.0666666666666667 0.6133333333333333 -1.6553333333333333 0.81a2.876 2.876 0 0 1 -0.7733333333333332 0.15799999999999997c-0.24933333333333332 0.009999999999999998 -0.582 -0.026666666666666665 -0.86 -0.2533333333333333 -0.30133333333333334 -0.244 -0.40199999999999997 -0.5946666666666667 -0.4013333333333333 -0.9173333333333332 0 -0.30866666666666664 0.08933333333333333 -0.6473333333333333 0.2293333333333333 -1.004 0.282 -0.7173333333333334 0.8506666666666667 -1.696 1.776 -3.0066666666666664 0.7533333333333332 -1.0666666666666667 1.216 -1.8739999999999999 1.454 -2.453333333333333 0.08666666666666667 -0.21066666666666667 0.176 -0.44 0.18866666666666665 -0.6706666666666666 -0.05533333333333333 0 -0.142 0.007333333333333332 -0.27199999999999996 0.03533333333333333Z"
              strokeWidth="0.75"
            ></path>
          </g>
        </svg>
      ),
    },
    { value: "hidden", label: t("status.hidden"), icon: <EyeOff /> },
  ];
  const [statusOpen, setStatusOpen] = useState(false);

  const statusValue = guestMode ? "draft" : course?.status;

  const [activeId, setActiveId] = useState<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);

  const coursePages = (course?.pages ?? []) as ICoursePage[];

  const [newPageModal, setNewPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [edit, setEdit] = useState({
    title: false,
    titleText: undefined as string | undefined,
    description: false,
    descriptionText: undefined as string | undefined,
    price: false,
    priceNumber: undefined as number | undefined,
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as number);
    setOverId(null);
  }

  function handleDragOver(event: DragOverEvent) {
    if (event.over) {
      setOverId(event.over.id as number);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    setOverId(null);
    if (guestMode) {
      toast.info(t("authForEdit"));
      return;
    }
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = coursePages.findIndex(
        (page) => page.pageOrder === active.id,
      );
      const newIndex = coursePages.findIndex(
        (page) => page.pageOrder === over?.id,
      );

      const newPages = arrayMove(coursePages, oldIndex, newIndex).map(
        (page, index) => ({
          ...page,
          pageOrder: index + 1,
        }),
      );

      updatePages({
        courseId: course?._id as Id<"courses">,
        pages: newPages,
      });
    }
  }

  function handleDragCancel() {
    setActiveId(null);
    setOverId(null);
  }

  const addNewPage = async () => {
    setNewPageLoading(true);
    if (!newPageTitle || newPageTitle.trim() === "") return;
    const newPageId = await createPage({
      courseId: course?._id as Id<"courses">,
      blocks: [],
    });
    await updatePages({
      courseId: course?._id as Id<"courses">,
      pages: [
        ...coursePages,
        {
          pageId: newPageId,
          pageTitle: newPageTitle,
          pageOrder: coursePages.length + 1,
        },
      ],
    });
    setNewPageTitle("");
    setNewPageModal(false);
    setNewPageLoading(false);
  };

  const updateTitle = () => {
    const titleText = edit.titleText ?? course?.title;
    if (!titleText || titleText?.trim() === "") {
      setEdit((prev) => ({ ...prev, titleText: undefined, title: false }));
    } else if (titleText === course?.title) {
      setEdit((prev) => ({ ...prev, title: false }));
    } else {
      updateCourseTitle({
        courseId: course?._id as Id<"courses">,
        title: titleText,
      });
      setEdit((prev) => ({ ...prev, title: false }));
    }
  };

  const updateDescription = () => {
    const descriptionText = edit.descriptionText ?? course?.description;
    if (!descriptionText || descriptionText?.trim() === "") {
      setEdit((prev) => ({
        ...prev,
        descriptionText: undefined,
        description: false,
      }));
    } else if (descriptionText === course?.description) {
      setEdit((prev) => ({ ...prev, description: false }));
    } else {
      updateCourseDescription({
        courseId: course?._id as Id<"courses">,
        description: descriptionText,
      });
      setEdit((prev) => ({ ...prev, description: false }));
    }
  };

  const updatePrice = () => {
    const priceNumber = edit.priceNumber ?? course?.price;
    if (priceNumber?.toString().trim() === "") {
      setEdit((prev) => ({
        ...prev,
        priceNumber: undefined,
        price: false,
      }));
    } else if (priceNumber === course?.price) {
      setEdit((prev) => ({ ...prev, price: false }));
    } else {
      updateCoursePrice({
        courseId: course?._id as Id<"courses">,
        price: priceNumber!,
      });
      setEdit((prev) => ({ ...prev, price: false }));
    }
  };

  useEffect(() => {
    if (guestMode) {
      const previewCourse = localStorage.getItem(
        "__eduropy-genai-preview-course__",
      );
      if (previewCourse) {
        const parsedCourse: {
          title: string;
          description: string;
          pages: Array<{
            pageOrder: number;
            pageTitle: string;
            blocks: BlockDataType[];
          }>;
        } = JSON.parse(previewCourse);
        setGuestCourse({
          title: parsedCourse.title,
          description: parsedCourse.description,
          pages: parsedCourse.pages,
        });
      } else {
        notFound();
      }
    } else {
      if (course) {
        if (currentUser) {
          if (currentUser._id !== course.authorId) {
            router.push("/");
          }
        } else {
          router.push("/sign-up" as Route);
        }
      } else {
        if (course === null) {
          notFound();
        }
      }
    }
  }, [course, currentUser, router, guestMode]);
  return (
    <section className="grid place-items-center items-stretch gap-3 w-11/12 md:w-2/3 mx-auto px-3 py-12">
      {isLoading ? (
        <LoaderCircle
          size={64}
          strokeWidth={1}
          className="animate-spin text-zinc-400 mt-12"
        />
      ) : (
        <div className="w-full space-y-4">
          <div className="flex flex-col lg:flex-row-reverse lg:flex-nowrap space-y-3 lg:gap-x-6 items-center [&>*]:flex-1 justify-center">
            <Thumbnail
              course={guestMode ? "guest" : (course as Doc<"courses">)}
            />
            <div className="group flex flex-col w-full pr-2 space-y-2 overflow-hidden">
              {edit.title ? (
                <>
                  <Input
                    type="text"
                    defaultValue={edit.titleText ?? course?.title}
                    placeholder={edit.titleText ?? course?.title}
                    onChange={(e) =>
                      setEdit((prev) => ({
                        ...prev,
                        titleText: e.target.value,
                      }))
                    }
                  />
                  <Button
                    size={"icon"}
                    onClick={() => {
                      updateTitle();
                    }}
                  >
                    <Check />
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg lg:text-3xl font-semibold group-hover:underline whitespace-normal line-clamp-5">
                    {guestMode ? guestCourse.title : course?.title}
                  </h3>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      if (guestMode) {
                        toast.info(t("authForEdit"));
                      } else {
                        setEdit((prev) => ({
                          ...prev,
                          title: true,
                        }));
                      }
                    }}
                    className="invisible group-hover:visible"
                  >
                    <Pencil />
                  </Button>
                </>
              )}
            </div>
          </div>
          {!organization && (
            <div className="w-min flex items-start group">
              {edit.price ? (
                <>
                  <Input
                    type="number"
                    className="w-[200] border-none bg-green-100 text-green-600 px-3.5 py-0.5 rounded-md text-3xl"
                    defaultValue={(
                      edit.priceNumber ?? course?.price
                    )?.toString()}
                    placeholder={(
                      edit.priceNumber ?? course?.price
                    )?.toString()}
                    onChange={(e) =>
                      setEdit((prev) => ({
                        ...prev,
                        priceNumber: Number(e.target.value),
                      }))
                    }
                  />
                  <Button
                    size={"icon"}
                    className="bg-green-600 hover:bg-green-700 ml-2"
                    onClick={() => {
                      updatePrice();
                    }}
                  >
                    <Check />
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-2xl font-light bg-green-100 text-green-600 px-3.5 py-0.5 rounded-full">
                    {guestMode ? "0" : course?.price}₼
                  </p>
                  <Button
                    className="bg-green-600 ml-2 hidden group-hover:flex hover:bg-green-700"
                    size={"icon"}
                    onClick={() => {
                      if (guestMode) {
                        toast.info(t("authForEdit"));
                      } else {
                        setEdit((prev) => ({ ...prev, price: true }));
                      }
                    }}
                  >
                    <Pencil />
                  </Button>
                </>
              )}
            </div>
          )}
          <Separator />
          <div className="w-full flex flex-col flex-nowrap space-x-3 justify-start">
            <div className="flex-1 relative group">
              {edit.description ? (
                <>
                  <Textarea
                    defaultValue={edit.descriptionText ?? course?.description}
                    placeholder={edit.descriptionText ?? course?.description}
                    className="h-64"
                    onChange={(e) =>
                      setEdit((prev) => ({
                        ...prev,
                        descriptionText: e.target.value,
                      }))
                    }
                  />
                  <Button
                    size={"icon"}
                    className="absolute right-0 mt-1"
                    onClick={() => {
                      updateDescription();
                    }}
                  >
                    <Check />
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size={"icon"}
                    className="absolute right-0 group-hover:flex hidden"
                    onClick={() => {
                      if (guestMode) {
                        toast.info(t("authForEdit"));
                      } else {
                        setEdit((prev) => ({
                          ...prev,
                          description: true,
                        }));
                      }
                    }}
                  >
                    <Pencil />
                  </Button>
                  <p className="w-full h-64 whitespace-pre-wrap truncate">
                    {guestMode
                      ? guestCourse.description
                      : course?.description.length === 0
                        ? t("emptyDescription")
                        : course?.description}
                  </p>
                </>
              )}
            </div>
          </div>
          {organization && course?.authorId === currentUser?._id && (
            <Popover
              open={assignGroupsModal}
              onOpenChange={setAssignGroupsModal}
            >
              <PopoverTrigger asChild>
                <Button className="mr-2">
                  <ClipboardList />
                  {t("groupAssign")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 md:w-72 p-0" align="start">
                <Command>
                  <CommandInput
                    placeholder={t("searchGroup")}
                    className="h-9"
                  />
                  <CommandList>
                    <CommandEmpty>{t("noGroupFound")}</CommandEmpty>
                    <CommandGroup>
                      {groups.map((group) => (
                        <AssignCheckCard
                          key={group._id}
                          group={group}
                          courseId={course?._id as Id<"courses">}
                        />
                      ))}
                      {status === "CanLoadMore" && (
                        <Button
                          disabled={groupsLoading}
                          variant={"ghost"}
                          onClick={() => loadMore(20)}
                        >
                          {t("loadMore")}
                        </Button>
                      )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          )}
          <Popover open={statusOpen} onOpenChange={setStatusOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="secondary"
                aria-haspopup="listbox"
                aria-expanded={statusOpen}
                className={cn(
                  statusValue === "published"
                    ? "bg-emerald-100 hover:bg-emerald-200/75 text-emerald-600 border-emerald-300"
                    : statusValue === "draft" &&
                        "bg-amber-100 hover:bg-amber-200/75 text-amber-600 border-amber-300",
                  "w-[200px] justify-start shadow border mr-2",
                )}
              >
                {statusValue &&
                  statusArr.find((status) => status.value === statusValue)
                    ?.icon}
                {statusValue &&
                  statusArr.find((status) => status.value === statusValue)
                    ?.label}
                <ChevronsUpDown className="ml-auto" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0">
              <Command>
                <CommandList>
                  <CommandGroup>
                    {statusArr.map((status: Status) => (
                      <CommandItem
                        className={cn("cursor-pointer")}
                        key={status.value}
                        value={status.value}
                        onSelect={(currentValue) => {
                          if (guestMode) {
                            toast.info(t("authForEdit"));
                          } else {
                            if (course?.pages.length === 0) {
                              toast.warning(t("publishWarning"));
                            } else {
                              updateCourseStatus({
                                courseId: course?._id as Id<"courses">,
                                status: currentValue as Status["value"],
                              });
                            }
                          }
                          setStatusOpen(false);
                        }}
                      >
                        {status.icon}
                        {status.label}
                        <Check
                          className={cn(
                            "ml-auto",
                            statusValue === status.value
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
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 />
                {t("delete.trigger")}
              </Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 rounded-xl">
              <DialogHeader>
                <DialogTitle>{t("delete.title")}</DialogTitle>
                <DialogDescription>{t("delete.description")}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant={"destructive"}
                  className={cn(deleteLoading && "opacity-50")}
                  onClick={() => {
                    setDeleteLoading(true);
                    if (guestMode) {
                      localStorage.removeItem(
                        "__eduropy-genai-preview-course__",
                      );
                    } else {
                      deleteCourse({ courseId: course?._id as Id<"courses"> });
                    }
                    setDeleteLoading(false);
                    router.push(`/`);
                  }}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    t("delete.button")
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Separator orientation="horizontal" />
          <div className="flex flex-col justify-start items-stretch flex-1 mx-auto space-y-3">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
            >
              <SortableContext
                items={(course?.pages || []).map(
                  (coursePage) => coursePage.pageOrder,
                )}
                strategy={verticalListSortingStrategy}
              >
                {guestCourse.pages.map((coursePage, index) => (
                  <div key={index} className="relative size-full">
                    {activeId && overId === coursePage?.pageOrder && (
                      <div className="absolute right-0 -top-1.5 h-0.5 w-full bg-blue-500 rounded-full transform -translate-y-1/2" />
                    )}
                    <CoursePageCard
                      courseSlug={guestMode ? "guest" : courseSlug}
                      pageTitle={coursePage?.pageTitle}
                      pageOrder={index + 1}
                    />
                  </div>
                ))}
                {!guestMode &&
                  course?.pages.map((coursePage, index) => (
                    <div key={coursePage.pageId} className="relative size-full">
                      {activeId && overId === coursePage.pageOrder && (
                        <div className="absolute right-0 -top-1.5 h-0.5 w-full bg-blue-500 rounded-full transform -translate-y-1/2" />
                      )}
                      <CoursePageCard
                        courseSlug={courseSlug}
                        pageTitle={coursePage.pageTitle}
                        pageOrder={index + 1}
                      />
                    </div>
                  ))}
              </SortableContext>
              <DragOverlay>
                {activeId ? (
                  <CoursePageCard
                    {...coursePages.find(
                      (page) => page.pageOrder === activeId,
                    )!}
                    courseSlug={courseSlug}
                    pageOrder={
                      coursePages.findIndex(
                        (page) => page.pageOrder === activeId,
                      ) + 1
                    }
                  />
                ) : null}
              </DragOverlay>
            </DndContext>
            <Button
              variant="outline"
              onClick={() => {
                if (guestMode) {
                  toast.info(t("authForEdit"));
                } else {
                  setNewPageModal(true);
                }
              }}
              className="size-full flex-nowrap border-2 px-3 py-4 rounded-2xl shadow-none border-dashed border-zinc-300 text-zinc-400"
            >
              <FilePlus2 size={120} />
              {t("addNewPage.trigger")}
            </Button>
            <Dialog open={newPageModal} onOpenChange={setNewPageModal}>
              <DialogContent className="w-11/12 rounded-xl">
                <DialogHeader>
                  <DialogTitle>{t("addNewPage.title")}</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col items-start gap-2">
                  <Label htmlFor="pageTitle">{t("addNewPage.label")}</Label>
                  <Input
                    value={newPageTitle}
                    onChange={(e) => setNewPageTitle(e.target.value)}
                    id="pageTitle"
                    className="col-span-3"
                  />
                </div>
                <DialogFooter>
                  <Button disabled={newPageLoading} onClick={addNewPage}>
                    {newPageLoading ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      t("addNewPage.button")
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      )}
    </section>
  );
}
