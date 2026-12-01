"use client";

import { ROUTES } from "@/src/constants";
import { useGetAgentDataQuery } from "@/src/redux/api/agentApi";
import { useGetSupervisorLiveViewQuery } from "@/src/redux/api/reportApi";
import { useGetTeamsQuery } from "@/src/redux/api/teamApi";
import { useAppSelector } from "@/src/redux/hooks";
import { socket } from "@/src/services/socket-setup";
import type { Agent, Team } from "@/src/types/components";
import { AlertCircle, Clock3, Eye, MessageSquare, Search, UserRoundX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { channelLabel, statusLabel, REPORT_CHANNELS } from "@/src/utils/reportLabels";

const SupervisorLiveView = () => {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const workspaceId = useAppSelector((state) => state.workspace.selectedWorkspace?._id);
  const locallyHideCustomerPhone = user?.role === "agent" && user.is_phoneno_hide;
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: "", channel: "", agent_id: "", team_id: "", status: "", assignment: "", unanswered: false });
  const { data, isLoading, isFetching, error, refetch } = useGetSupervisorLiveViewQuery({
    page, limit: 30, workspace_id: workspaceId, search: filters.search || undefined, channel: filters.channel || undefined,
    agent_id: filters.agent_id || undefined, team_id: filters.team_id || undefined, status: filters.status || undefined,
    assignment: filters.assignment || undefined, unanswered: filters.unanswered || undefined,
  }, { pollingInterval: 30000, refetchOnFocus: true });
  const { data: agentsResult } = useGetAgentDataQuery({ limit: 1000, status: "active" });
  const { data: teamsResult } = useGetTeamsQuery({ limit: 100, status: "active" });
  const agents = (agentsResult as { data?: { agents?: Agent[] } })?.data?.agents || [];
  const teams = teamsResult?.data?.teams || [];
  const report = data?.data;
  const hideCustomerPhone = report?.customer_phone_hidden ?? locallyHideCustomerPhone;
  const set = (key: string, value: string | boolean) => { setPage(1); setFilters((current) => ({ ...current, [key]: value })); };

  useEffect(() => {
    const refresh = () => { void refetch(); };
    socket.on("whatsapp:message", refresh);
    socket.on("chat:assigned", refresh);
    socket.on("chat:queue-updated", refresh);
    return () => {
      socket.off("whatsapp:message", refresh);
      socket.off("chat:assigned", refresh);
      socket.off("chat:queue-updated", refresh);
    };
  }, [refetch]);

  const cards = [
    ["Visible conversations", report?.summary.conversations ?? 0, MessageSquare],
    ["Open", report?.summary.open ?? 0, Clock3],
    ["Unassigned", report?.summary.unassigned ?? 0, UserRoundX],
    ["Unanswered", report?.summary.unanswered ?? 0, AlertCircle],
  ] as const;

  return <div className="min-h-screen space-y-5 bg-(--page-body-bg) p-4 sm:p-8 dark:bg-(--dark-body)">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" /><h1 className="text-2xl font-bold">Supervisor Live View</h1></div><p className="mt-1 text-sm text-slate-500">Monitor team conversations without changing who owns them.</p></div><p className="text-xs text-slate-500">{isFetching ? "Updating…" : report?.updated_at ? `Updated ${new Date(report.updated_at).toLocaleTimeString()}` : "Waiting for data"}</p></div>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{cards.map(([label, value, Icon]) => <div key={label} className="rounded-xl border bg-white p-4 dark:bg-(--card-color)"><Icon className="mb-3 text-emerald-600" size={20} /><p className="text-xl font-bold">{isLoading ? "…" : value}</p><p className="text-xs text-slate-500">{label}</p></div>)}</div>
    <div className="grid gap-2 rounded-xl border bg-white p-3 sm:grid-cols-2 xl:grid-cols-7 dark:bg-(--card-color)">
      <label className="relative sm:col-span-2 xl:col-span-2"><Search className="absolute left-3 top-2.5 text-slate-400" size={16} /><input aria-label="Search conversations" value={filters.search} onChange={(event) => set("search", event.target.value)} placeholder={hideCustomerPhone ? "Search customer" : "Search customer or number"} className="w-full rounded-lg border bg-transparent py-2 pl-9 pr-3 text-sm" /></label>
      <select aria-label="Channel" value={filters.channel} onChange={(event) => set("channel", event.target.value)} className="rounded-lg border bg-transparent px-3 py-2 text-sm"><option value="">All channels</option>{REPORT_CHANNELS.map((item) => <option key={item} value={item}>{channelLabel(item)}</option>)}</select>
      <select aria-label="Agent" value={filters.agent_id} onChange={(event) => set("agent_id", event.target.value)} className="rounded-lg border bg-transparent px-3 py-2 text-sm"><option value="">All agents</option>{agents.map((agent) => <option key={agent._id} value={agent._id}>{agent.name}</option>)}</select>
      <select aria-label="Team" value={filters.team_id} onChange={(event) => set("team_id", event.target.value)} className="rounded-lg border bg-transparent px-3 py-2 text-sm"><option value="">All teams</option>{teams.map((team: Team) => <option key={team._id} value={team._id}>{team.name}</option>)}</select>
      <select aria-label="Status" value={filters.status} onChange={(event) => set("status", event.target.value)} className="rounded-lg border bg-transparent px-3 py-2 text-sm"><option value="">Any status</option><option value="open">Open</option><option value="resolved">Resolved</option></select>
      <select aria-label="Assignment" value={filters.assignment} onChange={(event) => set("assignment", event.target.value)} className="rounded-lg border bg-transparent px-3 py-2 text-sm"><option value="">Any assignment</option><option value="assigned">Assigned</option><option value="unassigned">Unassigned</option></select>
      <label className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><input type="checkbox" checked={filters.unanswered} onChange={(event) => set("unanswered", event.target.checked)} />Unanswered only</label>
    </div>
    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">The supervisor view could not be loaded. Supervisor access may be required.</div>}
    <div className="overflow-hidden rounded-xl border bg-white dark:bg-(--card-color)"><div className="overflow-x-auto"><table className="w-full min-w-230 text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-white/5"><tr><th className="p-4">Conversation</th><th className="p-4">Channel</th><th className="p-4">Assigned to</th><th className="p-4">Team</th><th className="p-4">Latest message</th><th className="p-4">Attention</th><th className="p-4">Action</th></tr></thead><tbody>{report?.conversations.map((row) => <tr key={row.contact.id} className="border-t align-top"><td className="p-4"><p className="font-semibold">{hideCustomerPhone ? "Customer" : row.contact.name}</p>{!hideCustomerPhone && <p className="text-xs text-slate-500">{row.contact.phone_number || "No mobile number"}</p>}<span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] ${row.status === "open" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{statusLabel(row.status)}</span></td><td className="p-4">{channelLabel(row.channel)}</td><td className="p-4">{row.assignment.agent?.name || <span className="font-medium text-amber-600">Unassigned</span>}</td><td className="p-4">{row.assignment.team?.name || "—"}</td><td className="max-w-80 p-4"><p className="truncate">{row.last_message.content || `[${row.last_message.message_type}]`}</p><p className="mt-1 text-xs text-slate-500">{new Date(row.last_message.created_at).toLocaleString()}</p></td><td className="p-4"><div className="flex flex-wrap gap-1">{row.unanswered && <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] text-amber-700">Unanswered</span>}{row.unread_count > 0 && <span className="rounded-full bg-blue-50 px-2 py-1 text-[11px] text-blue-700">{row.unread_count} unread</span>}{!row.unanswered && row.unread_count === 0 && <span className="text-slate-400">Clear</span>}</div></td><td className="p-4"><button onClick={() => router.push(`${ROUTES.WAChat}?contact_id=${row.contact.id}`)} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"><Eye size={14} />Open</button></td></tr>)}</tbody></table>{!isLoading && report?.conversations.length === 0 && <p className="p-10 text-center text-sm text-slate-500">No conversations match these filters.</p>}</div>
      {report && report.pagination.total > report.pagination.limit && <div className="flex items-center justify-between border-t p-4 text-sm"><span>Page {report.pagination.page}</span><div className="flex gap-2"><button disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button disabled={!report.pagination.has_more} onClick={() => setPage((value) => value + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div></div>}
    </div>
  </div>;
};

export default SupervisorLiveView;
