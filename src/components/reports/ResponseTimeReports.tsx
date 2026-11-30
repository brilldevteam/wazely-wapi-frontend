"use client";

import { useGetAgentDataQuery } from "@/src/redux/api/agentApi";
import { useGetResponseTimeReportQuery } from "@/src/redux/api/reportApi";
import { useGetTeamsQuery } from "@/src/redux/api/teamApi";
import { useAppSelector } from "@/src/redux/hooks";
import type { Agent, Team } from "@/src/types/components";
import ReportActions from "./ReportActions";
import { CheckCircle2, Clock3, MessageCircleReply, TimerReset } from "lucide-react";
import { useMemo, useState } from "react";
import { channelLabel, statusLabel, REPORT_CHANNELS } from "@/src/utils/reportLabels";

const dateInput = (date: Date) => date.toISOString().slice(0, 10);
const duration = (value: number | null) => {
  if (value === null) return "Not available";
  const seconds = Math.round(value / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
};

const ResponseTimeReports = () => {
  const today = useMemo(() => new Date(), []);
  const start = useMemo(() => new Date(today.getTime() - 29 * 86400000), [today]);
  const initialFilters = useMemo(() => ({ start_date: dateInput(start), end_date: dateInput(today), channel: "", agent_id: "", team_id: "" }), [start, today]);
  const [filters, setFilters] = useState(initialFilters);
  const workspaceId = useAppSelector((state) => state.workspace.selectedWorkspace?._id);
  const { data, isLoading, isFetching, error } = useGetResponseTimeReportQuery({ ...filters, channel: filters.channel || undefined, agent_id: filters.agent_id || undefined, team_id: filters.team_id || undefined, workspace_id: workspaceId });
  const { data: agentsResult } = useGetAgentDataQuery({ limit: 1000, status: "active" });
  const { data: teamsResult } = useGetTeamsQuery({ limit: 100, status: "active" });
  const agents = (agentsResult as { data?: { agents?: Agent[] } })?.data?.agents || [];
  const teams = teamsResult?.data?.teams || [];
  const report = data?.data;
  const set = (key: string, value: string) => setFilters((current) => ({ ...current, [key]: value }));
  const activeFilterCount = [filters.channel, filters.agent_id, filters.team_id].filter(Boolean).length + Number(filters.start_date !== initialFilters.start_date || filters.end_date !== initialFilters.end_date);
  const exportFilters = { ...filters, channel: filters.channel || undefined, agent_id: filters.agent_id || undefined, team_id: filters.team_id || undefined, workspace_id: workspaceId };
  const cards = [
    ["Average first response", duration(report?.summary.average_first_response_ms ?? null), MessageCircleReply],
    ["Average response", duration(report?.summary.average_response_ms ?? null), Clock3],
    ["Average resolution", duration(report?.summary.average_resolution_ms ?? null), TimerReset],
    ["Answered conversations", `${report?.summary.answered ?? 0} / ${report?.summary.conversations ?? 0}`, CheckCircle2],
  ] as const;

  return <div className="min-h-screen space-y-6 bg-(--page-body-bg) p-4 sm:p-8 dark:bg-(--dark-body)">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-bold">Response Time Reports</h1><p className="text-sm text-slate-500">Response averages exclude conversations that have not received an outbound reply.</p></div><div className="grid w-full grid-cols-2 gap-2 lg:w-auto lg:grid-cols-5">
      <input aria-label="Start date" type="date" value={filters.start_date} onChange={(event) => set("start_date", event.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)" />
      <input aria-label="End date" type="date" value={filters.end_date} onChange={(event) => set("end_date", event.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)" />
      <select aria-label="Channel" value={filters.channel} onChange={(event) => set("channel", event.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)"><option value="">All channels</option>{REPORT_CHANNELS.map((item) => <option key={item} value={item}>{channelLabel(item)}</option>)}</select>
      <select aria-label="Agent" value={filters.agent_id} onChange={(event) => set("agent_id", event.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)"><option value="">All agents</option>{agents.map((agent) => <option key={agent._id} value={agent._id}>{agent.name}</option>)}</select>
      <select aria-label="Team" value={filters.team_id} onChange={(event) => set("team_id", event.target.value)} className="col-span-2 rounded-lg border bg-white px-3 py-2 text-sm lg:col-span-1 dark:bg-(--card-color)"><option value="">All teams</option>{teams.map((team: Team) => <option key={team._id} value={team._id}>{team.name}</option>)}</select>
    </div></div>
    <ReportActions report="response-times" filters={exportFilters} activeFilterCount={activeFilterCount} disabled={isLoading || isFetching || !report?.summary.conversations} onReset={() => setFilters(initialFilters)} />
    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">The response-time report could not be loaded.</div>}
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{cards.map(([label, value, Icon]) => <div key={label} className="rounded-xl border bg-white p-4 dark:bg-(--card-color)"><Icon className="mb-4 text-emerald-600" /><p className="text-xl font-bold">{isLoading || isFetching ? "..." : value}</p><p className="text-xs text-slate-500">{label}</p></div>)}</div>
    <div className="overflow-hidden rounded-xl border bg-white dark:bg-(--card-color)"><div className="border-b p-5"><h2 className="font-bold">Per-conversation response times</h2><p className="text-xs text-slate-500">Resolution is shown only when an exact resolved event exists.</p></div><div className="overflow-x-auto"><table className="w-full min-w-190 text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-white/5"><tr><th className="p-4">Customer</th><th className="p-4">Channel</th><th className="p-4">Started</th><th className="p-4">First response</th><th className="p-4">Average response</th><th className="p-4">Resolution</th><th className="p-4">Status</th></tr></thead><tbody>{report?.conversations.map((row) => <tr key={row.contact.id} className="border-t"><td className="p-4 font-medium">{row.contact.name}</td><td className="p-4">{channelLabel(row.channel)}</td><td className="p-4">{new Date(row.started_at).toLocaleString()}</td><td className="p-4">{row.answered ? duration(row.first_response_ms) : <span className="text-amber-600">Unanswered</span>}</td><td className="p-4">{duration(row.average_response_ms)}</td><td className="p-4">{duration(row.resolution_ms)}</td><td className="p-4">{statusLabel(row.status)}</td></tr>)}</tbody></table>{!isLoading && report?.conversations.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No conversations started in this period.</p>}</div></div>
  </div>;
};

export default ResponseTimeReports;
