import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Props = ComponentProps<"input"> & { label: string; error?: string; hint?: string };

/** Labelled input with helper text and an error message linked for screen readers. */
export function TextField({ label, error, hint, className, id, ...props }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className="grid gap-2">
      <label htmlFor={inputId} className="text-sm font-bold text-muted-foreground">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-13 w-full rounded-2xl border-[1.5px] border-input bg-card px-4 text-base text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-faint",
          "focus:border-primary focus:shadow-[0_0_0_4px_var(--primary-soft)]",
          "aria-invalid:border-unpaid aria-invalid:focus:shadow-[0_0_0_4px_var(--unpaid-soft)]",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-sm font-semibold text-unpaid">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
