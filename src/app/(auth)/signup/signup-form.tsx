"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { signupSchema, type SignupInput } from "@/lib/schemas/auth";
import { signup } from "../actions";

export function SignupForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    startTransition(async () => {
      const result = await signup(values);
      if (result && !result.ok) {
        setFormError(result.error);
        for (const [k, v] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof SignupInput, { message: v });
      }
    });
  });

  return (
    <div>
      <h2 className="font-display text-3xl font-bold tracking-tight">Set up your mess</h2>
      <p className="mt-2 text-muted-foreground">Takes one minute. You can change these later.</p>
      <form onSubmit={onSubmit} noValidate className="mt-7 grid gap-4">
        <TextField label="Mess name" placeholder="e.g. Amaravati Mess" autoComplete="organization" error={errors.messName?.message} {...register("messName")} />
        <TextField label="Your name" placeholder="e.g. Ravi Teja" autoComplete="name" error={errors.ownerName?.message} {...register("ownerName")} />
        <TextField label="Email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <TextField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" error={errors.password?.message} {...register("password")} />
        {formError && (
          <p role="alert" className="rounded-2xl bg-unpaid-soft px-4 py-3 text-sm font-semibold text-unpaid">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
