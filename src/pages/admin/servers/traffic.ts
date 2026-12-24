export const trafficModes = ["sum", "max", "min", "up", "down"] as const;
export const resetCycles = ["none", "monthly", "weekly", "yearly", "days"] as const;
export type Schedule = { traffic_reset?: string; traffic_anchor?: string; traffic_zone?: string; traffic_days?: number };

export function scheduleFields(node: Schedule) {
  return { cycle: node.traffic_reset || "none", anchor: node.traffic_anchor || "",
    zone: node.traffic_zone || "UTC", days: String(node.traffic_days || 30), calibration: "", unit: "GB" };
}

export function trafficPayload(form: ReturnType<typeof scheduleFields>) {
  if (form.cycle === "none") return { traffic_reset: "none" };
  const days = form.cycle === "days" ? Number(form.days) : 0;
  if (!resetCycles.some(c => c === form.cycle) ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(form.anchor) ||
      !Number.isInteger(days) || days > 3660 || (form.cycle === "days" && days < 1)) return null;
  const zone = form.zone.trim();
  try { new Intl.DateTimeFormat("en", { timeZone: zone }); } catch { return null; }
  const amount = form.calibration.trim();
  const bytes = Math.round(Number(amount) * (form.unit === "GB" ? 1e9 : 2 ** 30));
  if (amount && (!/^\d+(\.\d+)?$/.test(amount) || !Number.isSafeInteger(bytes))) return null;
  return { traffic_reset: form.cycle, traffic_anchor: form.anchor, traffic_zone: zone, traffic_days: days,
    ...(amount ? { traffic_calibration: bytes } : {}) };
}

export function quotaText(bytes: number) {
  for (const [label, size] of [["TB", 1e12], ["GB", 1e9], ["MB", 1e6], ["KB", 1e3]] as const) {
    if (bytes >= size && bytes % (size / 100) === 0) return String(bytes / size) + " " + label;
  }
  return String(bytes) + " B";
}

export function decimalQuota(value: string) {
  const match = /^(\d+(?:\.\d+)?|\.\d+)\s*([kmgtp])b$/i.exec(value.trim());
  if (!match) return undefined;
  const bytes = Math.round(Number(match[1]) * 1000 ** ("kmgtp".indexOf(match[2].toLowerCase()) + 1));
  return Number.isSafeInteger(bytes) ? bytes : null;
}
