import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { TrackerScreen } from "@/components/forecaster/TrackerScreen";
import { gateForecasterPage } from "@/lib/forecaster/page-access";

export const dynamic = "force-dynamic";

export default async function TrackerPage() {
  const gate = await gateForecasterPage("tracker", "/tracker");
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Submission tracker" />;
  return (
    <ForecasterFrame access={gate.context}>
      <TrackerScreen access={gate.context} />
    </ForecasterFrame>
  );
}
