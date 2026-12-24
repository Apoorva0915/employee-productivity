import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { ReportScreen } from "@/components/forecaster/ReportScreen";
import { gateForecasterPage } from "@/lib/forecaster/page-access";

export const dynamic = "force-dynamic";

export default async function ReportPage() {
  const gate = await gateForecasterPage("report", "/report");
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Org report" />;
  return (
    <ForecasterFrame access={gate.context}>
      <ReportScreen access={gate.context} />
    </ForecasterFrame>
  );
}
