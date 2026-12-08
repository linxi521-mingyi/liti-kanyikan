import { AppProvider, useApp } from "./app/AppContext";
import { Shell } from "./components/Shell/Shell";
import { Home } from "./modules/Home/Home";
import { GeometryLab } from "./modules/GeometryLab/GeometryLab";
import { BlockStack } from "./modules/BlockStack/BlockStack";
import { RollCall } from "./modules/RollCall/RollCall";

function ModuleSwitch() {
  const { module } = useApp();
  switch (module) {
    case "lab":
      return <GeometryLab />;
    case "stack":
      return <BlockStack />;
    case "rollcall":
      return <RollCall />;
    default:
      return <Home />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Shell>
        <ModuleSwitch />
      </Shell>
    </AppProvider>
  );
}
