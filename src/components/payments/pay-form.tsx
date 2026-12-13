"use client";

import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { ChoiceGroup } from "@/components/app/choice-group";
import { paymentSchema, type PaymentFormInput, type PaymentFormOutput } from "@/lib/schemas/payment";
import { Constants } from "@/lib/database.types";
import { t } from "@/lib/copy/en";
import { formatAmount } from "@/lib/money";
import { recordPayment } from "@/app/(app)/payments/actions";
import type { PayRow } from "./payments-view";
import { cn } from "@/lib/utils";

export function PayForm({ row, month, today, onDone }: { row: PayRow; month: string; today: string; onDone: () => void }) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<PaymentFormInput, unknown, PaymentFormOutput>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      customerId: row.customer.id,
      forMonth: month,
      amount: String(row.status.remaining || row.status.due),
      paidOn: today,
      method: "CASH",
      notes: "",
    },
  });

  const submit = handleSubmit(() => {
    const values = getValues();
    startTransition(async () => {
      const res = await recordPayment(values);
      if (!res.ok) {
        toast.error(res.error);
        for (const [k, v] of Object.entries(res.fieldErrors ?? {})) setError(k as keyof PaymentFormInput, { message: v });
        return;
      }
      const paidNow = Number(values.amount);
      const left = row.status.remaining - paidNow;
      toast.success(left > 0 ? `AED ${formatAmount(paidNow)} saved. AED ${formatAmount(left)} still to pay.` : `${row.customer.name.split(" ")[0]} is paid for the month`);
      onDone();
    });
  });

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
      <div className="grid gap-2">
        <label htmlFor="pay-amount" className="text-sm font-bold text-muted-foreground">Amount</label>
        <div className={cn("flex h-16 items-center gap-2 rounded-2xl border-[1.5px] border-input bg-card px-4 focus-within:border-primary focus-within:shadow-[0_0_0_4px_var(--primary-soft)]", errors.amount && "border-unpaid")}>
          <span className="font-extrabold text-muted-foreground">AED</span>
          <input
            id="pay-amount"
            inputMode="decimal"
            autoFocus
            aria-invalid={errors.amount ? true : undefined}
            aria-describedby={errors.amount ? "pay-amount-error" : "pay-amount-hint"}
            className="tabular w-0 min-w-0 flex-1 bg-transparent font-display text-3xl font-bold outline-none"
            {...register("amount")}
          />
        </div>
        {errors.amount ? (
          <p id="pay-amount-error" role="alert" className="text-sm font-semibold text-unpaid">{errors.amount.message}</p>
        ) : (
          <p id="pay-amount-hint" className="text-sm text-muted-foreground">
            {row.status.paid > 0 ? `Already paid AED ${formatAmount(row.status.paid)} of ${formatAmount(row.status.due)}.` : "Change it if they paid only part."}
          </p>
        )}
      </div>

      <TextField label="Paid on" type="date" max={today} error={errors.paidOn?.message} {...register("paidOn")} />

      <Controller
        control={control}
        name="method"
        render={({ field }) => (
          <ChoiceGroup
            label="How did they pay?"
            value={field.value}
            onChange={field.onChange}
            size="sm"
            error={errors.method?.message}
            options={Constants.public.Enums.payment_method.map((m) => ({ value: m, label: t.method[m] }))}
          />
        )}
      />

      <TextField label="Note (optional)" placeholder="e.g. Paid by his brother" autoComplete="off" error={errors.notes?.message} {...register("notes")} />

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        Save payment
      </Button>
    </form>
  );
}
