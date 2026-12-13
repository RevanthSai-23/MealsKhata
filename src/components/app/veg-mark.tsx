import type { FoodType } from "@/lib/database.types";
import { t } from "@/lib/copy/en";
import { cn } from "@/lib/utils";

/** The familiar Indian food mark: green dot = veg, brown triangle = non-veg. */
export function VegMark({ food, className }: { food: FoodType; className?: string }) {
  const veg = food === "VEG";
  return (
    <span
      role="img"
      aria-label={t.food[food]}
      className={cn("inline-grid size-[15px] shrink-0 place-items-center rounded-[3px] border-[1.7px]", veg ? "border-veg" : "border-nonveg", className)}
    >
      {veg ? (
        <span className="size-[7px] rounded-full bg-veg" />
      ) : (
        <span className="h-[7px] w-2 bg-nonveg [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
      )}
    </span>
  );
}
