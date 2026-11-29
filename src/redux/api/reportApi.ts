import { AgentPerformanceReportData, ConversationReportData, ConversationReportFilters, ResponseTimeReportData, SupervisorLiveViewData, SupervisorLiveViewFilters } from "@/src/types/reports";
import { baseApi } from "./baseApi";

export const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getConversationReport: builder.query<{ success: boolean; data: ConversationReportData }, ConversationReportFilters>({
      query: (params) => ({ url: "/reports/conversations", params }),
    }),
    getResponseTimeReport: builder.query<{ success: boolean; data: ResponseTimeReportData }, ConversationReportFilters>({
      query: (params) => ({ url: "/reports/response-times", params }),
    }),
    getAgentPerformanceReport: builder.query<{ success: boolean; data: AgentPerformanceReportData }, ConversationReportFilters>({
      query: (params) => ({ url: "/reports/agent-performance", params }),
    }),
    getSupervisorLiveView: builder.query<{ success: boolean; data: SupervisorLiveViewData }, SupervisorLiveViewFilters>({
      query: (params) => ({ url: "/reports/supervisor-live", params }),
      providesTags: ["Chats"],
    }),
  }),
});

export const { useGetAgentPerformanceReportQuery, useGetConversationReportQuery, useGetResponseTimeReportQuery, useGetSupervisorLiveViewQuery } = reportApi;
