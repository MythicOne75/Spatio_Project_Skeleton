import Header from "./Header";
import BuildingViewport from "./BuildingViewport";
import ConversationPanel from "./ConversationPanel";
import ProjectIntelligence from "./ProjectIntelligence";

export default function StudioLayout() {
  return (
    <div className="min-h-screen bg-white flex flex-col">

      <Header />

      <BuildingViewport />

      <ConversationPanel />

      <ProjectIntelligence />

    </div>
  );
}