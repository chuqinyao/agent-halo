import { useEffect } from "react";
import { useAppStore } from "../stores/appStore";
import { Onboarding } from "../features/onboarding/Onboarding";
import { CollapsedIsland } from "../features/island/CollapsedIsland";
import { ExpandedPanel } from "../features/island/ExpandedPanel";
import { native } from "../services/native";

export function App() {
  const { expanded, hydrated, hydrate, settings, newChat, stop, setExpanded } = useAppStore();
  useEffect(() => void hydrate(), [hydrate]);
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.language;
  }, [settings.language, settings.theme]);
  useEffect(() => {
    let dispose: () => void = () => undefined;
    void native
      .registerTrayHandlers({
        newChat: () => {
          newChat();
          setExpanded(true);
        },
        pause: stop,
        settings: () => {
          setExpanded(true);
          window.dispatchEvent(new Event("agenthalo:settings"));
        },
        toggle: () => setExpanded(!useAppStore.getState().expanded),
      })
      .then((value) => {
        dispose = value;
      });
    return () => dispose();
  }, [newChat, setExpanded, stop]);
  if (!hydrated) return null;
  return (
    <div className={`app-shell ${expanded ? "is-expanded" : "is-collapsed"}`}>
      {expanded ? <ExpandedPanel /> : <CollapsedIsland />}
      <Onboarding />
    </div>
  );
}
