"use client";

import type { ConversationReportFilters } from "@/src/types/reports";
import { Download, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  report: "conversations" | "response-times" | "agent-performance";
  filters: ConversationReportFilters;
  activeFilterCount: number;
  disabled?: boolean;
  onReset: () => void;
};

const filenameFrom = (disposition: string | null, fallback: string) => disposition?.match(/filename="?([^";]+)"?/i)?.[1] || fallback;

export default function ReportActions({ report, filters, activeFilterCount, disabled, onReset }: Props) {
  const [downloading, setDownloading] = useState<"csv" | "xlsx" | null>(null);

  const download = async (format: "csv" | "xlsx") => {
    setDownloading(format);
    try {
      const params = new URLSearchParams({ format });
      Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, String(value)); });
      const response = await fetch(`/api/reports/${report}/export?${params.toString()}`);
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(body?.error || "The report could not be exported");
      }
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filenameFrom(response.headers.get("content-disposition"), `wazely-${report}.${format}`);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success(`${format.toUpperCase()} report downloaded`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The report could not be exported");
    } finally {
      setDownloading(null);
    }
  };

  return <div className="flex w-full flex-wrap items-center justify-end gap-2 lg:w-auto">
    <button type="button" onClick={onReset} disabled={activeFilterCount === 0} className="inline-flex min-h-10 items-center gap-2 rounded-lg border bg-white px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 dark:bg-(--card-color)">
      <RotateCcw size={15} /> Reset {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
    </button>
    {(["csv", "xlsx"] as const).map((format) => <button key={format} type="button" onClick={() => download(format)} disabled={disabled || downloading !== null} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
      <Download size={15} /> {downloading === format ? "Preparing…" : format.toUpperCase()}
    </button>)}
  </div>;
}
