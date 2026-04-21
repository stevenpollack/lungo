import { LocalStorage } from "@raycast/api";
import { execSync, spawn } from "child_process";

const PID_KEY = "lungo-pid";

const PS_SCRIPT = (intervalSeconds: number) => `
Add-Type -AssemblyName System.Windows.Forms
while ($true) {
    [System.Windows.Forms.SendKeys]::SendWait("{F15}")
    Start-Sleep -Seconds ${intervalSeconds}
}
`.trim();

export async function startLungo(intervalSeconds: number): Promise<void> {
  const script = PS_SCRIPT(intervalSeconds);
  const proc = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
    detached: true,
    stdio: "ignore",
  });
  proc.unref();
  await LocalStorage.setItem(PID_KEY, String(proc.pid));
}

export async function stopLungo(): Promise<void> {
  const pid = await LocalStorage.getItem<string>(PID_KEY);
  if (!pid) return;
  try {
    execSync(`taskkill /PID ${pid} /T /F`, { stdio: "ignore" });
  } catch {
    // process already gone
  }
  await LocalStorage.removeItem(PID_KEY);
}

export async function isRunning(): Promise<boolean> {
  const pid = await LocalStorage.getItem<string>(PID_KEY);
  if (!pid) return false;
  try {
    const out = execSync(`tasklist /FI "PID eq ${pid}" /NH`, { stdio: "pipe" }).toString();
    if (!out.includes(pid)) {
      await LocalStorage.removeItem(PID_KEY);
      return false;
    }
    return true;
  } catch {
    await LocalStorage.removeItem(PID_KEY);
    return false;
  }
}
