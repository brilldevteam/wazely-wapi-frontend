import AgentPerformanceReports from "@/src/components/reports/AgentPerformanceReports";
import NonAgentReportGate from "@/src/components/reports/NonAgentReportGate";

export default function AgentPerformanceReportsPage() {
  return <NonAgentReportGate><AgentPerformanceReports /></NonAgentReportGate>;
}
