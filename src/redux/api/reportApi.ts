import { ConversationReportData, ConversationReportFilters } from "@/src/types/reports";
import { baseApi } from "./baseApi";

export const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getConversationReport: builder.query<{ success: boolean; data: ConversationReportData }, ConversationReportFilters>({
      query: (params) => ({ url: "/reports/conversations", params }),
    }),
  }),
});

export const { useGetConversationReportQuery } = reportApi;
