import { AuditScreen } from "@/components/forecaster/AuditScreen";
import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { gateForecasterPage } from "@/lib/forecaster/page-access";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const gate = await gateForecasterPage("audit", "/audit");
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Audit & AI log" />;
  return (
    <ForecasterFrame access={gate.context}>
      <AuditScreen />
    </ForecasterFrame>
  );
}
