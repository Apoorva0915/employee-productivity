import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { AdvisorScreen } from "@/components/forecaster/AdvisorScreen";
import { gateForecasterPage } from "@/lib/forecaster/page-access";

export const dynamic = "force-dynamic";

export default async function AdvisorPage() {
  const gate = await gateForecasterPage("advisor", "/advisor");
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Reskill vs hire advisor" />;
  return (
    <ForecasterFrame access={gate.context}>
      <AdvisorScreen access={gate.context} />
    </ForecasterFrame>
  );
}
