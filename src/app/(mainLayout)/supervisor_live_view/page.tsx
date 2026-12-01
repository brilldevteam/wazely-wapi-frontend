import SupervisorLiveView from "@/src/components/reports/SupervisorLiveView";
import NonAgentReportGate from "@/src/components/reports/NonAgentReportGate";

export default function SupervisorLiveViewPage() {
  return <NonAgentReportGate agentPermission="view.supervisor_live"><SupervisorLiveView /></NonAgentReportGate>;
}
