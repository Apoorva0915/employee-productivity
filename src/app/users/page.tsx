import { ForecasterFrame, UnavailableForecasterPage } from "@/components/forecaster/ForecasterFrame";
import { UsersScreen } from "@/components/forecaster/UsersScreen";
import { gateForecasterPage } from "@/lib/forecaster/page-access";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const gate = await gateForecasterPage("users", "/users");
  if (gate.kind === "unavailable") return <UnavailableForecasterPage title="Users & roles" />;
  return (
    <ForecasterFrame access={gate.context}>
      <UsersScreen />
    </ForecasterFrame>
  );
}
