"use client";

import { useAppSelector } from "@/src/redux/hooks";
import AccessDenied from "@/src/shared/AccessDenied";
import type { ReactNode } from "react";

export default function NonAgentReportGate({ children }: { children: ReactNode }) {
  const user = useAppSelector((state) => state.auth.user);
  return user?.role === "agent" ? <AccessDenied /> : children;
}
