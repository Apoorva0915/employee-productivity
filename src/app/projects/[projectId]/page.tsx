import { notFound } from "next/navigation";
import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { ProjectBaselineScreen } from "@/components/forecaster/ProjectBaselineScreen";
import { gateForecasterPage } from "@/lib/forecaster/page-access";
import { resolveProjectActivity } from "@/lib/forecaster/projects";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const gate = await gateForecasterPage("projects", `/projects/${projectId}`);
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Project baseline" />;
  try {
    const activity = await resolveProjectActivity(projectId);
    if (activity !== "active") notFound();
  } catch (err) {
    if (isNotFound(err)) throw err;
    return <UnavailableForecasterPage title="Project baseline" />;
  }
  const projectGate = await gateForecasterPage("projects", `/projects/${projectId}`, {
    projectId,
    action: "view",
  });
  if (projectGate.kind === "unavailable") return <UnavailableForecasterPage title="Project baseline" />;
  return (
    <ForecasterFrame access={projectGate.context}>
      <ProjectBaselineScreen access={projectGate.context} projectId={projectId} />
    </ForecasterFrame>
  );
}

function isNotFound(err: unknown): boolean {
  return typeof err === "object" && err !== null && "digest" in err && String((err as { digest?: string }).digest).includes("NEXT_NOT_FOUND");
}
