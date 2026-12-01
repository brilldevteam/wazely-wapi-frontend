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

export interface ResponseTimeReportData {
  range: { start: string; end: string };
  summary: {
    conversations: number;
    answered: number;
    unanswered: number;
    average_first_response_ms: number | null;
    average_response_ms: number | null;
    average_resolution_ms: number | null;
  };
  conversations: Array<{
    contact: { id: string; name: string; phone_number: string | null };
    channel: string;
    status: "open" | "closed";
    started_at: string;
    first_response_ms: number | null;
    average_response_ms: number | null;
    resolution_ms: number | null;
    answered: boolean;
  }>;
}

export interface AgentPerformanceReportData {
  range: { start: string; end: string };
  summary: {
    agents: number;
    conversations_assigned: number;
    conversations_closed: number;
    transfers: number;
    average_first_response_ms: number | null;
    average_response_ms: number | null;
  };
  agents: Array<{
    agent: { id: string; name: string; email: string; active: boolean; team_id: string | null; team_name: string | null };
    conversations_assigned: number;
    conversations_closed: number;
    average_first_response_ms: number | null;
    average_response_ms: number | null;
    transfers_in: number;
    transfers_out: number;
    transfers_total: number;
  }>;
}

export interface SupervisorLiveViewData {
  summary: { conversations: number; open: number; unassigned: number; unanswered: number };
  customer_phone_hidden: boolean;
  conversations: Array<{
    contact: { id: string; name: string; phone_number: string | null };
    channel: string;
    status: "open" | "resolved";
    assignment: {
      status: "assigned" | "unassigned";
      agent: { id: string; name: string; email: string } | null;
      team: { id: string; name: string } | null;
    };
    whatsapp_phone_number_id: string | null;
    last_message: { id: string; content: string | null; direction: "inbound" | "outbound"; message_type: string; created_at: string };
    unread_count: number;
    unanswered: boolean;
  }>;
  pagination: { total: number; page: number; limit: number; has_more: boolean };
  updated_at: string;
}

export interface SupervisorLiveViewFilters {
  page?: number;
  limit?: number;
  channel?: string;
  agent_id?: string;
  team_id?: string;
  workspace_id?: string;
  status?: string;
  assignment?: string;
  unanswered?: boolean;
  search?: string;
}
