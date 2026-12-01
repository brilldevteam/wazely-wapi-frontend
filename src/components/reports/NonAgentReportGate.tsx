"use client";

import { useAppSelector } from "@/src/redux/hooks";
import { usePermissions } from "@/src/hooks/usePermissions";
import AccessDenied from "@/src/shared/AccessDenied";
import type { ReactNode } from "react";

export default function NonAgentReportGate({ children, agentPermission }: { children: ReactNode; agentPermission?: string }) {
  const user = useAppSelector((state) => state.auth.user);
  const { hasPermission } = usePermissions();
  const agentIsAllowed = user?.role !== "agent" || Boolean(agentPermission && hasPermission(agentPermission));
  return agentIsAllowed ? children : <AccessDenied />;
}
