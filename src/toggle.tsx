import { getPreferenceValues, Icon, MenuBarExtra, showHUD } from "@raycast/api";
import { useEffect, useState } from "react";
import { isRunning, startLungo, stopLungo } from "./lib/process";

interface Preferences {
  interval: string;
}

export default function Command() {
  const [active, setActive] = useState<boolean | null>(null);
  const { interval } = getPreferenceValues<Preferences>();

  useEffect(() => {
    isRunning().then(setActive);
  }, []);

  async function toggle() {
    if (active) {
      await stopLungo();
      setActive(false);
      await showHUD("Lungo off — sweet dreams ☕");
    } else {
      await startLungo(Number(interval));
      setActive(true);
      await showHUD("Lungo on — staying awake ☕");
    }
  }

  if (active === null) {
    return <MenuBarExtra isLoading />;
  }

  return (
    <MenuBarExtra
      icon={active ? "lungo-active.png" : "lungo-inactive.png"}
      tooltip={active ? `Lungo: active (every ${interval}s)` : "Lungo: inactive"}
    >
      <MenuBarExtra.Item
        title={active ? "Stop Lungo" : "Start Lungo"}
        icon={active ? Icon.Stop : Icon.Play}
        onAction={toggle}
      />
      <MenuBarExtra.Separator />
      <MenuBarExtra.Item
        title={`Interval: ${interval}s`}
        icon={Icon.Clock}
        onAction={() => {
          /* opens preferences via subtitle click — no-op here */
        }}
      />
    </MenuBarExtra>
  );
}
