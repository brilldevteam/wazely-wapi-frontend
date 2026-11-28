export interface ConversationReportData {
  range: { start: string; end: string };
  totals: { conversations: number; unanswered: number; unassigned: number };
  status: { new: number; open: number; closed: number };
  messages: { incoming: number; outgoing: number; total: number };
  channels: Array<{ channel: string; count: number }>;
}

export interface ConversationReportFilters {
  start_date: string;
  end_date: string;
  channel?: string;
  agent_id?: string;
  team_id?: string;
  workspace_id?: string;
}
