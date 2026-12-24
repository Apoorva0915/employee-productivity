import { DeniedScreen } from "@/components/forecaster/DeniedScreen";
import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { gateSignedIn } from "@/lib/forecaster/page-access";
import type { ForecasterPage } from "@/lib/forecaster/types";

export const dynamic = "force-dynamic";

const PAGES = new Set<ForecasterPage>(["projects", "forecast", "tracker", "report", "advisor", "users", "audit"]);

export default async function DeniedPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = params.page && PAGES.has(params.page as ForecasterPage) ? (params.page as ForecasterPage) : null;
  const gate = await gateSignedIn("/denied");
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Access denied" />;
  return (
    <ForecasterFrame access={gate.context}>
      <DeniedScreen access={gate.context} page={page} />
    </ForecasterFrame>
  );
}
