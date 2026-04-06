"use client";

import { motion, useInView, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Edit3, Settings, Layers, CheckCircle, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

interface EditableElement {
  id: string;
  type: "text" | "image" | "video" | "quiz";
  content: string;
  position: { x: number; y: number };
  isEditing: boolean;
  isNew?: boolean;
}

const ElementIcon = ({ type }: { type: string }) => {
  const iconClass = "w-3 h-3";
  switch (type) {
    case "text":
      return <Edit3 className={iconClass} />;
    case "video":
      return <Layers className={iconClass} />;
    case "quiz":
      return <CheckCircle className={iconClass} />;
    default:
      return <Settings className={iconClass} />;
  }
};

const ElementCard = ({
  element,
  onEdit,
}: {
  element: EditableElement;
  onEdit: (id: string) => void;
}) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "text":
        return "from-blue-500 to-blue-600";
      case "video":
        return "from-purple-500 to-purple-600";
      case "quiz":
        return "from-green-500 to-green-600";
      default:
        return "from-gray-500 to-gray-600";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: 1,
        scale: element.isEditing ? 1.1 : 1,
        x: element.position.x,
        y: element.position.y,
      }}
      transition={{
        duration: 0.3,
        type: "spring",
        stiffness: 300,
        damping: 25,
      }}
      className={`absolute cursor-pointer group ${
        element.isNew ? "z-10" : "z-0"
      }`}
      onClick={() => onEdit(element.id)}
    >
      <div
        className={`
          relative p-2 rounded-lg min-w-[80px] text-xs text-white
          bg-gradient-to-br ${getTypeColor(element.type)}
          shadow-lg hover:shadow-xl transition-all duration-200
          ${element.isEditing ? "ring-2 ring-white ring-opacity-60" : ""}
          ${element.isNew ? "animate-pulse" : ""}
        `}
      >
        <div className="flex items-center gap-1.5 mb-1">
          <ElementIcon type={element.type} />
          <span className="font-medium text-xs truncate">
            {element.content}
          </span>
        </div>

        {element.isEditing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center"
          >
            <Edit3 className="w-2 h-2 text-gray-600" />
          </motion.div>
        )}

        {/* Editing indicator */}
        {element.isEditing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 rounded-lg bg-white bg-opacity-20 pointer-events-none"
          />
        )}
      </div>
    </motion.div>
  );
};

export function SixthBentoAnimation() {
  const t = useTranslations("landingPage.bento.card-6");
  const initialElements: EditableElement[] = [
    {
      id: "1",
      type: "text",
      content: t("animation.elements.page-title"),
      position: { x: 20, y: 20 },
      isEditing: false,
    },
    {
      id: "2",
      type: "video",
      content: t("animation.elements.new-element"),
      position: { x: 160, y: 60 },
      isEditing: false,
    },
    {
      id: "3",
      type: "quiz",
      content: t("animation.elements.save-changes"),
      position: { x: 80, y: 120 },
      isEditing: false,
    },
  ];
  const ref = useRef(null);
  const isInView = useInView(ref);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [elements, setElements] = useState<EditableElement[]>(initialElements);
  const [animationPhase, setAnimationPhase] = useState<
    "initial" | "editing" | "adding" | "complete"
  >("initial");
  const animationStartedRef = useRef(false);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    if (isInView) {
      timeoutId = setTimeout(() => {
        setShouldAnimate(true);
      }, 800);
    } else {
      setShouldAnimate(false);
      setAnimationPhase("initial");
      // Create a fresh copy of initial elements to avoid reference issues
      setElements(initialElements.map((el) => ({ ...el })));
      animationStartedRef.current = false;
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isInView]);

  useEffect(() => {
    if (!shouldAnimate || animationStartedRef.current) return;

    // Mark animation as started before beginning the sequence
    animationStartedRef.current = true;

    const animationSequence = async () => {
      try {
        // Phase 1: Show initial elements
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Phase 2: Start editing existing elements
        setAnimationPhase("editing");
        for (let i = 0; i < elements.length; i++) {
          setElements((prev) =>
            prev.map((el, idx) => ({
              ...el,
              isEditing: idx === i,
            })),
          );
          await new Promise((resolve) => setTimeout(resolve, 1200));
        }

        // Phase 3: Add new element
        setAnimationPhase("adding");
        setElements((prev) => prev.map((el) => ({ ...el, isEditing: false })));

        await new Promise((resolve) => setTimeout(resolve, 500));

        // Check if we already have an element with ID "4" to prevent duplicates
        setElements((prev) => {
          const hasElement4 = prev.some((el) => el.id === "4");
          if (hasElement4) {
            return prev; // Don't add duplicate
          }

          const newElement: EditableElement = {
            id: "4",
            type: "image",
            content: t("animation.elements.font-size"),
            position: { x: 200, y: 30 },
            isEditing: false,
            isNew: true,
          };

          return [...prev, newElement];
        });

        // Phase 4: Complete
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setAnimationPhase("complete");
        setElements((prev) => prev.map((el) => ({ ...el, isNew: false })));
      } catch (error) {
        console.error("Animation sequence error:", error);
        // Reset animation state on error
        animationStartedRef.current = false;
      }
    };

    animationSequence();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAnimate]);

  const handleElementEdit = (id: string) => {
    setElements((prev) =>
      prev.map((el) => ({
        ...el,
        isEditing: el.id === id ? !el.isEditing : false,
      })),
    );
  };

  return (
    <div
      ref={ref}
      className="w-full h-full p-4 flex flex-col items-center justify-center relative overflow-hidden"
    >
      {/* Gradient overlay for depth */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/40 z-20"></div>

      {/* Main editing canvas */}
      <div className="relative w-full max-w-[280px] h-[200px] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-border shadow-inner overflow-hidden">
        {/* Grid pattern for canvas feel */}
        <div className="absolute inset-0 opacity-20">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `
              linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
              backgroundSize: "20px 20px",
            }}
          />
        </div>

        {/* Render elements */}
        <AnimatePresence mode="popLayout">
          {elements.map((element, index) => (
            <ElementCard
              key={`element-${element.id}-${index}`}
              element={element}
              onEdit={handleElementEdit}
            />
          ))}
        </AnimatePresence>

        {/* Floating action indicators */}
        <AnimatePresence>
          {shouldAnimate && animationPhase === "editing" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-2 right-2 bg-white dark:bg-slate-700 rounded-lg px-2 py-1 shadow-lg border border-border"
            >
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-muted-foreground">
                  {t("animation.status.editing")}
                </span>
              </div>
            </motion.div>
          )}

          {shouldAnimate && animationPhase === "adding" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute bottom-2 right-2 bg-green-500 text-white rounded-lg px-2 py-1 shadow-lg"
            >
              <div className="flex items-center gap-1">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <RotateCcw className="w-3 h-3" />
                </motion.div>
                <span className="text-xs font-medium">
                  {t("animation.status.saving")}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{
          opacity: shouldAnimate ? 1 : 0,
          y: shouldAnimate ? 0 : 20,
        }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="mt-4 flex items-center gap-2 bg-white dark:bg-slate-800 rounded-lg px-3 py-2 shadow-lg border border-border"
      >
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
          <span className="text-xs text-muted-foreground">
            {t("animation.status.live")}
          </span>
        </div>
        <div className="w-px h-4 bg-border"></div>
        <div className="flex items-center gap-1">
          <Settings className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {t("animation.status.edit")}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
