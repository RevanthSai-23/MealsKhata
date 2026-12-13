"use client";

import { useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { ChoiceGroup } from "@/components/app/choice-group";
import { VegMark } from "@/components/app/veg-mark";
import { AREAS, customerSchema, type CustomerFormInput, type CustomerFormOutput } from "@/lib/schemas/customer";
import type { Customer, MealPlan } from "@/lib/database.types";
import { Constants } from "@/lib/database.types";
import { t } from "@/lib/copy/en";
import { createCustomer, updateCustomer } from "@/app/(app)/customers/actions";
import { cn } from "@/lib/utils";

const PLAN_HINT: Record<MealPlan, string> = {
  BREAKFAST: "1 meal a day",
  LUNCH: "1 meal a day",
  DINNER: "1 meal a day",
  BREAKFAST_LUNCH: "2 meals a day",
  LUNCH_DINNER: "2 meals a day",
  BREAKFAST_LUNCH_DINNER: "3 meals a day",
};

export function CustomerForm({ customer, today, onDone }: { customer?: Customer; today: string; onDone: (id?: string) => void }) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<CustomerFormInput, unknown, CustomerFormOutput>({
    resolver: zodResolver(customerSchema),
    mode: "onTouched",
    defaultValues: customer
      ? {
          name: customer.name,
          phone: customer.phone,
          area: customer.area,
          building_or_address: customer.building_or_address ?? "",
          food_type: customer.food_type,
          meal_plan: customer.meal_plan,
          monthly_price: String(customer.monthly_price),
          start_date: customer.start_date,
          end_date: customer.end_date ?? "",
          notes: customer.notes ?? "",
        }
      : { start_date: today, end_date: "", building_or_address: "", notes: "", area: "" },
  });
  const area = useWatch({ control, name: "area" });

  const onSubmit = handleSubmit(
    () => {
      // Send the raw form values: the server validates them again with the same schema.
      const values = getValues();
      startTransition(async () => {
        const res = customer ? await updateCustomer(customer.id, values) : await createCustomer(values);
        if (!res.ok) {
          toast.error(res.error);
          for (const [k, v] of Object.entries(res.fieldErrors ?? {})) setError(k as keyof CustomerFormInput, { message: v });
          return;
        }
        toast.success(customer ? "Changes saved" : `${values.name.split(" ")[0]} added`);
        onDone("data" in res && res.data && typeof res.data === "object" && "id" in res.data ? String(res.data.id) : customer?.id);
      });
    },
    () => {
      // Focus the first invalid field so the owner sees what to fix.
      requestAnimationFrame(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus());
    },
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5">
      <TextField label="Name" autoComplete="off" placeholder="e.g. Anil Kumar" error={errors.name?.message} {...register("name")} />
      <TextField label="Phone (WhatsApp)" type="tel" inputMode="tel" autoComplete="off" placeholder="050 123 4567" error={errors.phone?.message} {...register("phone")} />

      <div className="grid gap-2">
        <TextField label="Area" placeholder="e.g. Hamdan Street" autoComplete="off" error={errors.area?.message} {...register("area")} />
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {AREAS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setValue("area", a, { shouldValidate: true })}
              className={cn(
                "h-9 shrink-0 cursor-pointer rounded-xl border border-border bg-card-2 px-3 text-[13px] font-bold text-muted-foreground",
                area === a && "border-primary bg-primary-soft text-primary",
              )}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
      <TextField label="Building / flat" placeholder="e.g. Al Masaood Tower, Flat 1204" autoComplete="off" error={errors.building_or_address?.message} {...register("building_or_address")} />

      <Controller
        control={control}
        name="food_type"
        render={({ field }) => (
          <ChoiceGroup
            label="Food"
            value={field.value}
            onChange={field.onChange}
            error={errors.food_type?.message}
            options={Constants.public.Enums.food_type.map((f) => ({
              value: f,
              label: (
                <span className="flex items-center gap-2">
                  <VegMark food={f} />
                  {t.food[f]}
                </span>
              ),
            }))}
          />
        )}
      />
      <Controller
        control={control}
        name="meal_plan"
        render={({ field }) => (
          <ChoiceGroup
            label="Meal plan"
            value={field.value}
            onChange={field.onChange}
            error={errors.meal_plan?.message}
            options={Constants.public.Enums.meal_plan.map((p) => ({ value: p, label: t.plan[p], hint: PLAN_HINT[p] }))}
          />
        )}
      />

      <div className="grid gap-2">
        <label htmlFor="monthly_price" className="text-sm font-bold text-muted-foreground">Monthly price</label>
        <div className={cn("flex h-14 items-center gap-2 rounded-2xl border-[1.5px] border-input bg-card px-4 focus-within:border-primary focus-within:shadow-[0_0_0_4px_var(--primary-soft)]", errors.monthly_price && "border-unpaid")}>
          <span className="font-extrabold text-muted-foreground">AED</span>
          <input
            id="monthly_price"
            inputMode="decimal"
            placeholder="450"
            aria-invalid={errors.monthly_price ? true : undefined}
            aria-describedby={errors.monthly_price ? "monthly_price-error" : undefined}
            className="tabular w-0 min-w-0 flex-1 bg-transparent font-display text-2xl font-bold outline-none placeholder:text-faint"
            {...register("monthly_price")}
          />
        </div>
        {errors.monthly_price && <p id="monthly_price-error" role="alert" className="text-sm font-semibold text-unpaid">{errors.monthly_price.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <TextField label="Start date" type="date" error={errors.start_date?.message} {...register("start_date")} />
        <TextField label="End date (optional)" type="date" error={errors.end_date?.message} {...register("end_date")} />
      </div>

      <div className="grid gap-2">
        <label htmlFor="notes" className="text-sm font-bold text-muted-foreground">Notes</label>
        <textarea
          id="notes"
          rows={2}
          placeholder="e.g. Less spicy, leave at reception"
          className="w-full rounded-2xl border-[1.5px] border-input bg-card px-4 py-3 text-base outline-none placeholder:text-faint focus:border-primary focus:shadow-[0_0_0_4px_var(--primary-soft)]"
          {...register("notes")}
        />
      </div>

      <Button type="submit" size="lg" className="sticky bottom-0 mt-1 w-full" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        {customer ? "Save changes" : t.common.addCustomer}
      </Button>
    </form>
  );
}
