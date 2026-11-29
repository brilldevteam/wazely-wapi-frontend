import ConversationReports from "@/src/components/reports/ConversationReports";
import NonAgentReportGate from "@/src/components/reports/NonAgentReportGate";

export default function ConversationReportsPage() {
  return <NonAgentReportGate><ConversationReports /></NonAgentReportGate>;
}
