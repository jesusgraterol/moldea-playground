"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export function Submit({ children, name, value, quiet = false }: {
  children: ReactNode;
  name?: string;
  value?: string;
  quiet?: boolean;
}) {
  const { pending } = useFormStatus();
  return <button type="submit" name={name} value={value} disabled={pending} className={quiet ? "quiet" : undefined}>
    {pending ? "Working…" : children}
  </button>;
}
