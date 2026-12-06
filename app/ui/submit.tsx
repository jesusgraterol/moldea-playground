"use client";

import { useFormStatus } from "react-dom";

export function Submit({ children, pending = "Working…", quiet = false }: {
  children: React.ReactNode;
  pending?: string;
  quiet?: boolean;
}) {
  const status = useFormStatus();
  return <button className={quiet ? "quiet" : undefined} type="submit" disabled={status.pending}>
    {status.pending ? pending : children}
  </button>;
}
