"use client";

import { Dialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { t } from "@/lib/copy/en";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
};

/**
 * One component for every form: a bottom sheet on phones (drag the handle down to close)
 * and a centred dialog on tablet/desktop. Focus is trapped and Escape closes it.
 */
export function ResponsiveSheet({ open, onOpenChange, title, description, children }: Props) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const drag = useDragControls();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal keepMounted>
            <Dialog.Backdrop
              render={
                <motion.div
                  className="fixed inset-0 z-50 bg-[rgb(10_20_24/0.45)] backdrop-blur-[2px]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                />
              }
            />
            {isDesktop ? (
              <Dialog.Popup
                render={
                  <motion.div
                    className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(88dvh,760px)] w-[min(520px,calc(100vw-48px))] flex-col overflow-hidden rounded-[28px] bg-card shadow-[var(--shadow-float)] outline-none"
                    initial={{ opacity: 0, scale: 0.96, x: "-50%", y: "-46%" }}
                    animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
                    exit={{ opacity: 0, scale: 0.97, x: "-50%", y: "-48%", transition: { duration: 0.15 } }}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                }
              >
                <header className="flex items-start gap-3 px-7 pt-7">
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="font-display text-2xl font-bold tracking-tight">{title}</Dialog.Title>
                    {description && <Dialog.Description className="mt-1 text-muted-foreground">{description}</Dialog.Description>}
                  </div>
                  <Dialog.Close className="-mt-1 -mr-2 grid size-11 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={t.common.close}>
                    <X className="size-5" />
                  </Dialog.Close>
                </header>
                <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-7 pt-5 pb-7">{children}</div>
              </Dialog.Popup>
            ) : (
              <Dialog.Popup
                render={
                  <motion.div
                    className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-[30px] bg-card shadow-[var(--shadow-float)] outline-none"
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%", transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
                    transition={{ type: "spring", stiffness: 380, damping: 38 }}
                    drag="y"
                    dragListener={false}
                    dragControls={drag}
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0, bottom: 0.7 }}
                    onDragEnd={(_, info) => {
                      if (info.offset.y > 110 || info.velocity.y > 600) onOpenChange(false);
                    }}
                  />
                }
              >
                <div
                  className="flex cursor-grab touch-none justify-center pt-3 pb-2 active:cursor-grabbing"
                  onPointerDown={(e) => drag.start(e)}
                  aria-hidden
                >
                  <span className="h-[5px] w-11 rounded-full bg-border" />
                </div>
                <header className="flex items-start gap-3 px-5 pt-1">
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="font-display text-[26px] leading-tight font-bold tracking-tight">{title}</Dialog.Title>
                    {description && <Dialog.Description className="mt-1 text-muted-foreground">{description}</Dialog.Description>}
                  </div>
                  <Dialog.Close className="-mr-1 grid size-11 cursor-pointer place-items-center rounded-full bg-muted text-muted-foreground" aria-label={t.common.close}>
                    <X className="size-5" />
                  </Dialog.Close>
                </header>
                <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pt-5 pb-[calc(env(safe-area-inset-bottom)+24px)]">{children}</div>
              </Dialog.Popup>
            )}
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
