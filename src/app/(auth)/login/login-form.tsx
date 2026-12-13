"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import { login, loginDemo } from "../actions";

export function LoginForm({ demoMode }: { demoMode: boolean }) {
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, startTransition] = useTransition();
  const [demoPending, startDemo] = useTransition();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    startTransition(async () => {
      const result = await login(values);
      if (result && !result.ok) {
        setFormError(result.error);
        for (const [k, v] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof LoginInput, { message: v });
      }
    });
  });

  const onDemo = () => {
    setFormError(null);
    startDemo(async () => {
      const result = await loginDemo();
      if (result && !result.ok) setFormError(result.error);
    });
  };

  return (
    <div>
      <h2 className="font-display text-3xl font-bold tracking-tight">Welcome back</h2>
      <p className="mt-2 text-muted-foreground">Sign in to see today’s meals and payments.</p>

      {demoMode && (
        <>
          <Button type="button" variant="turmeric" size="lg" className="mt-7 w-full" onClick={onDemo} disabled={demoPending}>
            {demoPending ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
            Try the demo
          </Button>
          <div className="my-6 flex items-center gap-3 text-sm font-semibold text-muted-foreground">
            <span className="h-px flex-1 bg-border" />or sign in<span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form onSubmit={onSubmit} noValidate className={demoMode ? "grid gap-4" : "mt-7 grid gap-4"}>
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <div className="relative">
          <TextField label="Password" type={showPassword ? "text" : "password"} autoComplete="current-password" error={errors.password?.message} className="pr-14" {...register("password")} />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute top-[34px] right-1 grid size-11 place-items-center rounded-xl text-muted-foreground hover:text-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
        {formError && (
          <p role="alert" className="rounded-2xl bg-unpaid-soft px-4 py-3 text-sm font-semibold text-unpaid">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Sign in
        </Button>
      </form>
      <p className="mt-6 text-center text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-bold text-primary underline-offset-4 hover:underline">
          Create your mess account
        </Link>
      </p>
    </div>
  );
}
