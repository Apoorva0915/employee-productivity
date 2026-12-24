import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { ProjectsScreen } from "@/components/forecaster/ProjectsScreen";
import { gateForecasterPage } from "@/lib/forecaster/page-access";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const gate = await gateForecasterPage("projects", "/projects");
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Projects" />;
  return (
    <ForecasterFrame access={gate.context}>
      <ProjectsScreen access={gate.context} />
    </ForecasterFrame>
  );
}
