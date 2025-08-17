"use client";

import { GripVertical, Plus, Trash } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { usePresentationState } from "@/states/presentation-state";
import { type PlateSlide } from "../utils/parser";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SlideEditPopover } from "./SlideEditPopover";
import { nanoid } from "nanoid";
import { PresentModeHeader } from "./PresentModeHeader";

interface SlideContainerProps {
  children: React.ReactNode;
  index: number;
  id: string;
  className?: string;
}

export function SlideContainer({
  children,
  index,
  id,
  className,
}: SlideContainerProps) {
  const {
    slides,
    setSlides,
    isPresenting,
    currentPresentationTitle,
    currentSlideIndex,
    shouldShowExitHeader,
    setCurrentSlideIndex,
  } = usePresentationState();

  const currentSlide = slides[index];
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const themSlideMoi = (position: "before" | "after") => {
    const newSlide: PlateSlide = {
      content: [
        {
          type: "h1",
          children: [{ text: "Slide Mới" }],
        },
      ],
      id: nanoid(),
      alignment: "center",
    };

    const updatedSlides = [...slides];
    const insertIndex = position === "before" ? index : index + 1;
    updatedSlides.splice(insertIndex, 0, newSlide);
    setSlides(updatedSlides);
  };

  const xoaSlide = () => {
    const updatedSlides = [...slides];
    updatedSlides.splice(index, 1);
    setSlides(updatedSlides);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group/card-container relative z-10 grid w-full place-items-center pb-6",
        isDragging && "z-50 opacity-50",
        isPresenting && "fixed inset-0 pb-0",
        index === currentSlideIndex && isPresenting && "z-[999]"
      )}
      {...attributes}
    >
      <PresentModeHeader
        presentationTitle={currentPresentationTitle}
        showHeader={isPresenting && shouldShowExitHeader}
      />
      <div
        className={cn(
          "relative w-full",
          !isPresenting && currentSlide?.width !== "M" && "max-w-5xl",
          !isPresenting && currentSlide?.width !== "L" && "max-w-6xl",
          isPresenting && "h-full w-full",
          className
        )}
      >
        {!isPresenting && (
          <div className="absolute left-4 top-2 z-[100] flex opacity-0 transition-opacity duration-200 group-hover/card-container:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              className="!size-8 cursor-grab rounded-full"
              {...listeners}
              title="Kéo để di chuyển slide"
            >
              <GripVertical className="h-4 w-4" />
            </Button>

            <SlideEditPopover index={index} />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="!size-8 rounded-full shadow-sm hover:text-destructive"
                  title="Xóa slide"
                >
                  <Trash className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Xóa Slide</AlertDialogTitle>
                  <AlertDialogDescription>
                    Bạn có chắc chắn muốn xóa slide {index + 1}? Hành động này
                    không thể hoàn tác.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                  <AlertDialogAction asChild>
                    <Button variant="destructive" onClick={xoaSlide}>
                      Xóa
                    </Button>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}

        {children}
      </div>

      {!isPresenting && (
        <div className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2 translate-y-1/2 opacity-0 transition-opacity duration-200 group-hover/card-container:opacity-100">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full bg-background shadow-md"
            onClick={() => themSlideMoi("after")}
            title="Thêm slide mới"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}

      {isPresenting && (
        <div className="absolute bottom-0.5 left-1 right-1 z-[1001]">
          <div className="flex h-1.5 w-full gap-1">
            {slides.map((_, slideIndex) => (
              <button
                key={slideIndex}
                className={`h-full flex-1 rounded-full transition-all ${
                  slideIndex === currentSlideIndex
                    ? "bg-primary shadow-sm"
                    : "bg-white/20 hover:bg-white/40"
                }`}
                onClick={() => setCurrentSlideIndex(slideIndex)}
                aria-label={`Chuyển đến slide ${slideIndex + 1}`}
                title={`Slide ${slideIndex + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}