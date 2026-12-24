import { notFound } from "next/navigation";
import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { ForecastMonthScreen } from "@/components/forecaster/ForecastMonthScreen";
import { gateForecasterPage } from "@/lib/forecaster/page-access";
import { resolveProjectActivity } from "@/lib/forecaster/projects";

export const dynamic = "force-dynamic";

export default async function ForecastPage({
  params,
}: {
  params: Promise<{ projectId: string; month: string }>;
}) {
  const { projectId, month } = await params;
  const path = `/projects/${projectId}/forecast/${month}`;
  const gate = await gateForecasterPage("forecast", path);
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Forecast month" />;
  try {
    const activity = await resolveProjectActivity(projectId);
    if (activity !== "active") notFound();
  } catch (err) {
    if (isNotFound(err)) throw err;
    return <UnavailableForecasterPage title="Forecast month" />;
  }
  const projectGate = await gateForecasterPage("forecast", path, {
    projectId,
    action: "view",
  });
  if (projectGate.kind === "unavailable") return <UnavailableForecasterPage title="Forecast month" />;
  return (
    <ForecasterFrame access={projectGate.context}>
      <ForecastMonthScreen access={projectGate.context} projectId={projectId} month={month} />
    </ForecasterFrame>
  );
}

function isNotFound(err: unknown): boolean {
  return typeof err === "object" && err !== null && "digest" in err && String((err as { digest?: string }).digest).includes("NEXT_NOT_FOUND");
}
