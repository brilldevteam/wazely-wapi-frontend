"use client";

import { useGetAgentDataQuery } from "@/src/redux/api/agentApi";
import { useGetConversationReportQuery } from "@/src/redux/api/reportApi";
import { useGetTeamsQuery } from "@/src/redux/api/teamApi";
import { useAppSelector } from "@/src/redux/hooks";
import type { Agent, Team } from "@/src/types/components";
import ReportActions from "./ReportActions";
import { ArrowDownLeft, ArrowUpRight, CircleAlert, Clock3, MessageCircle, MessagesSquare } from "lucide-react";
import { useMemo, useState } from "react";

const dateInput = (date: Date) => date.toISOString().slice(0, 10);

const ConversationReports = () => {
  const today = useMemo(() => new Date(), []);
  const initialStart = useMemo(() => new Date(today.getTime() - 29 * 86400000), [today]);
  const initialFilters = useMemo(() => ({ start_date: dateInput(initialStart), end_date: dateInput(today), channel: "", agent_id: "", team_id: "" }), [initialStart, today]);
  const [filters, setFilters] = useState(initialFilters);
  const workspaceId = useAppSelector((state) => state.workspace.selectedWorkspace?._id);
  const { data, isLoading, isFetching, error } = useGetConversationReportQuery({
    ...filters,
    channel: filters.channel || undefined,
    agent_id: filters.agent_id || undefined,
    team_id: filters.team_id || undefined,
    workspace_id: workspaceId,
  });
  const { data: agentsResult } = useGetAgentDataQuery({ limit: 1000, status: "active" });
  const { data: teamsResult } = useGetTeamsQuery({ limit: 100, status: "active" });
  const agents = ((agentsResult as { data?: { agents?: Agent[] } })?.data?.agents || []);
  const teams = teamsResult?.data?.teams || [];
  const report = data?.data;
  const maxChannel = Math.max(1, ...(report?.channels.map((item) => item.count) || [1]));
  const set = (key: string, value: string) => setFilters((current) => ({ ...current, [key]: value }));
  const activeFilterCount = [filters.channel, filters.agent_id, filters.team_id].filter(Boolean).length + Number(filters.start_date !== initialFilters.start_date || filters.end_date !== initialFilters.end_date);
  const exportFilters = { ...filters, channel: filters.channel || undefined, agent_id: filters.agent_id || undefined, team_id: filters.team_id || undefined, workspace_id: workspaceId };
  const cards = [
    ["Total conversations", report?.totals.conversations ?? 0, MessagesSquare, "text-blue-600 bg-blue-50"],
    ["New conversations", report?.status.new ?? 0, MessageCircle, "text-emerald-600 bg-emerald-50"],
    ["Unanswered", report?.totals.unanswered ?? 0, Clock3, "text-amber-600 bg-amber-50"],
    ["Unassigned", report?.totals.unassigned ?? 0, CircleAlert, "text-rose-600 bg-rose-50"],
  ] as const;

  return (
    <div className="min-h-screen space-y-6 bg-(--page-body-bg) p-4 sm:p-8 dark:bg-(--dark-body)">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Conversation Reports</h1><p className="text-sm text-slate-500">Measure customer conversations and message activity without counting reactions or system events.</p></div>
        <div className="grid w-full grid-cols-2 gap-2 lg:w-auto lg:grid-cols-5">
          <input aria-label="Start date" type="date" value={filters.start_date} onChange={(e) => set("start_date", e.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)" />
          <input aria-label="End date" type="date" value={filters.end_date} onChange={(e) => set("end_date", e.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)" />
          <select aria-label="Channel" value={filters.channel} onChange={(e) => set("channel", e.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)"><option value="">All channels</option>{["whatsapp", "instagram", "facebook", "ads", "telegram", "twitter"].map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select>
          <select aria-label="Agent" value={filters.agent_id} onChange={(e) => set("agent_id", e.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-(--card-color)"><option value="">All agents</option>{agents.map((agent: Agent) => <option key={agent._id} value={agent._id}>{agent.name}</option>)}</select>
          <select aria-label="Team" value={filters.team_id} onChange={(e) => set("team_id", e.target.value)} className="col-span-2 rounded-lg border bg-white px-3 py-2 text-sm lg:col-span-1 dark:bg-(--card-color)"><option value="">All teams</option>{teams.map((team: Team) => <option key={team._id} value={team._id}>{team.name}</option>)}</select>
        </div>
      </div>

      <ReportActions report="conversations" filters={exportFilters} activeFilterCount={activeFilterCount} disabled={isLoading || isFetching || !report?.totals.conversations} onReset={() => setFilters(initialFilters)} />
      {error ? <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">The report could not be loaded. Check your analytics access and try again.</div> : null}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{cards.map(([label, value, Icon, color]) => <div key={label} className="rounded-xl border bg-white p-4 dark:bg-(--card-color)"><div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${color}`}><Icon size={20} /></div><p className="text-2xl font-bold">{isLoading || isFetching ? "..." : value.toLocaleString()}</p><p className="text-xs text-slate-500">{label}</p></div>)}</div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border bg-white p-5 dark:bg-(--card-color)"><h2 className="mb-4 font-bold">Conversation status</h2>{[["New", report?.status.new], ["Open", report?.status.open], ["Closed", report?.status.closed]].map(([label, value]) => <div key={label as string} className="flex justify-between border-b py-3 last:border-0"><span className="text-sm text-slate-500">{label}</span><strong>{value ?? 0}</strong></div>)}</section>
        <section className="rounded-xl border bg-white p-5 dark:bg-(--card-color)"><h2 className="mb-4 font-bold">Message direction</h2><div className="grid grid-cols-2 gap-3"><div className="rounded-lg bg-emerald-50 p-4 text-emerald-700"><ArrowDownLeft className="mb-3" /><strong className="text-2xl">{report?.messages.incoming ?? 0}</strong><p className="text-xs">Incoming</p></div><div className="rounded-lg bg-blue-50 p-4 text-blue-700"><ArrowUpRight className="mb-3" /><strong className="text-2xl">{report?.messages.outgoing ?? 0}</strong><p className="text-xs">Outgoing</p></div></div><p className="mt-4 text-sm text-slate-500">Total messages <strong className="float-right text-slate-900 dark:text-white">{report?.messages.total ?? 0}</strong></p></section>
        <section className="rounded-xl border bg-white p-5 dark:bg-(--card-color)"><h2 className="mb-4 font-bold">Conversations by channel</h2><div className="space-y-3">{report?.channels.map((item) => <div key={item.channel}><div className="mb-1 flex justify-between text-sm"><span className="capitalize">{item.channel}</span><strong>{item.count}</strong></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${(item.count / maxChannel) * 100}%` }} /></div></div>)}</div></section>
      </div>
    </div>
  );
};

export default ConversationReports;
