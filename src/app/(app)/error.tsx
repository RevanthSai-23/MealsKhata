"use client";

import { WifiOff } from "lucide-react";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/copy/en";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="pt-10">
      <EmptyState icon={WifiOff} title={t.common.somethingWrong} body={t.common.somethingWrongBody} action={<Button onClick={reset}>{t.common.retry}</Button>} />
    </div>
  );
}
