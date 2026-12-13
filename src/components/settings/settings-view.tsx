"use client";

import { motion } from "motion/react";
import { Clock, Loader2, LogOut, MessageCircle, Palette, Store } from "lucide-react";
import { useRef, useTransition, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/shell/page-header";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { settingsSchema, type SettingsInput, type SettingsOutput } from "@/lib/schemas/settings";
import { fillTemplate, TEMPLATE_PLACEHOLDERS } from "@/lib/whatsapp";
import { logout } from "@/app/(auth)/actions";
import { saveSettings } from "@/app/(app)/settings/actions";
import { t } from "@/lib/copy/en";
import { item, list } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PLACEHOLDER_HELP: Record<(typeof TEMPLATE_PLACEHOLDERS)[number], string> = {
  "{name}": "Customer's first name",
  "{messName}": "Your mess name",
  "{amount}": "Amount still to pay",
  "{month}": "Month, like December 2026",
};

export function SettingsView({ initial, email }: { initial: SettingsInput & { phone: string }; email: string }) {
  const [pending, startTransition] = useTransition();
  const templateRef = useRef<HTMLTextAreaElement | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsInput, unknown, SettingsOutput>({ resolver: zodResolver(settingsSchema), defaultValues: initial });
  const [template, messName] = useWatch({ control, name: ["template", "messName"] });

  const onSubmit = handleSubmit(
    () => {
      const values = getValues();
      startTransition(async () => {
        const res = await saveSettings(values);
        if (!res.ok) {
          toast.error(res.error);
          for (const [k, v] of Object.entries(res.fieldErrors ?? {})) setError(k as keyof SettingsInput, { message: v });
          return;
        }
        reset(values);
        toast.success("Settings saved");
      });
    },
    () => requestAnimationFrame(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus()),
  );

  // Put a placeholder where the cursor is in the message box.
  const insert = (token: string) => {
    const el = templateRef.current;
    const cur = getValues("template") ?? "";
    const start = el?.selectionStart ?? cur.length;
    const end = el?.selectionEnd ?? cur.length;
    const next = cur.slice(0, start) + token + cur.slice(end);
    setValue("template", next, { shouldDirty: true, shouldValidate: true });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };
  const { ref: tplRegisterRef, ...tplRest } = register("template");
  const preview = fillTemplate(template ?? "", { name: "Ravi", messName: messName || "Your mess", amount: "450", month: "December 2026" });

  return (
    <motion.form variants={list} initial="hidden" animate="show" onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5 lg:max-w-3xl">
      <motion.div variants={item}>
        <PageHeader title={t.nav.settings} subtitle={email ? `Signed in as ${email}` : undefined} settingsLink={false} />
      </motion.div>

      <Section icon={<Store />} title="Your mess">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Mess name" autoComplete="organization" error={errors.messName?.message} {...register("messName")} />
          <TextField label="Your name" autoComplete="name" error={errors.ownerName?.message} {...register("ownerName")} />
          <TextField label="Your phone (optional)" type="tel" inputMode="tel" autoComplete="tel" placeholder="050 123 4567" error={errors.phone?.message} {...register("phone")} />
        </div>
      </Section>

      <Section icon={<Clock />} title="Pause cut-off" description="Customers should tell you about a pause before this time, the day before. The app warns you when a pause comes in later.">
        <TextField label="Cut-off time (Dubai time)" type="time" className="md:max-w-[220px]" error={errors.cutoff?.message} {...register("cutoff")} />
      </Section>

      <Section icon={<MessageCircle />} title="Payment reminder" description="This message opens in WhatsApp when you tap Remind. Tap a word below to add it.">
        <div className="grid gap-3">
          <label htmlFor="template" className="text-sm font-bold text-muted-foreground">Message</label>
          <textarea
            id="template"
            rows={4}
            aria-invalid={errors.template ? true : undefined}
            aria-describedby={errors.template ? "template-error" : undefined}
            className="w-full rounded-2xl border-[1.5px] border-input bg-card px-4 py-3 text-base leading-relaxed outline-none focus:border-primary focus:shadow-[0_0_0_4px_var(--primary-soft)] aria-invalid:border-unpaid"
            ref={(el) => {
              tplRegisterRef(el);
              templateRef.current = el;
            }}
            {...tplRest}
          />
          {errors.template && <p id="template-error" role="alert" className="text-sm font-semibold text-unpaid">{errors.template.message}</p>}
          <div className="flex flex-wrap gap-2">
            {TEMPLATE_PLACEHOLDERS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => insert(p)}
                className="h-10 cursor-pointer rounded-xl border border-border bg-card-2 px-3 text-sm font-bold text-primary hover:border-primary"
                aria-label={`Add ${PLACEHOLDER_HELP[p]}`}
                title={PLACEHOLDER_HELP[p]}
              >
                {p}
              </button>
            ))}
          </div>
          <div>
            <div className="mb-2 text-sm font-bold text-muted-foreground">Preview</div>
            <div className="relative max-w-[440px] rounded-[18px] rounded-tl-md bg-[#dcf8c6] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-[#111b21] shadow-[var(--shadow-card)] dark:bg-[#005c4b] dark:text-[#e9edef]">
              {preview || " "}
            </div>
          </div>
        </div>
      </Section>

      <Section icon={<Palette />} title="Look">
        <div className="flex flex-wrap gap-2">
          <ThemeToggle withLabel className="h-12 rounded-2xl border border-border bg-card px-4 font-bold" />
          <Button type="button" variant="outline" onClick={() => logout()} className="md:hidden">
            <LogOut aria-hidden />{t.common.signOut}
          </Button>
        </div>
      </Section>

      <motion.div
        initial={false}
        animate={isDirty ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className={cn("sticky bottom-[calc(env(safe-area-inset-bottom)+96px)] z-20 flex justify-end gap-2 md:bottom-6", !isDirty && "pointer-events-none")}
        aria-hidden={!isDirty}
        inert={!isDirty}
      >
        <Button type="button" variant="outline" size="lg" className="bg-card" onClick={() => reset(initial)}>{t.common.cancel}</Button>
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}Save changes
        </Button>
      </motion.div>
    </motion.form>
  );
}

function Section({ icon, title, description, children }: { icon: ReactNode; title: string; description?: string; children: ReactNode }) {
  return (
    <motion.section variants={item} className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)] md:p-6">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-primary-soft text-primary [&_svg]:size-5" aria-hidden>{icon}</span>
        <div>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {description && <p className="mt-0.5 text-[15px] text-muted-foreground">{description}</p>}
        </div>
      </div>
      {children}
    </motion.section>
  );
}
