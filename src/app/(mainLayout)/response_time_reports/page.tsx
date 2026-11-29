import ResponseTimeReports from "@/src/components/reports/ResponseTimeReports";
import NonAgentReportGate from "@/src/components/reports/NonAgentReportGate";

export default function ResponseTimeReportsPage() {
  return <NonAgentReportGate><ResponseTimeReports /></NonAgentReportGate>;
}
