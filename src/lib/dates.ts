export function todayISO(): string {
  const d = new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function formatDateIN(iso: string, style: "short" | "long" | "dot" = "short"): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  if (style === "long") {
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, "-");
  }
  if (style === "dot") {
    return `${String(d).padStart(2, "0")}-${String(m).padStart(2, "0")}-${String(y).slice(-2)}`;
  }
  return `${String(d).padStart(2, "0")}-${String(m).padStart(2, "0")}-${y}`;
}

export function monthLabel(isoMonth: string): string {
  if (!isoMonth) return "";
  const [y, m] = isoMonth.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export function monthShort(isoMonth: string): string {
  if (!isoMonth) return "";
  const [y, m] = isoMonth.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

export function startOfMonth(isoMonth: string): string {
  return `${isoMonth}-01`;
}

export function endOfMonth(isoMonth: string): string {
  const [y, m] = isoMonth.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return `${isoMonth}-${String(last).padStart(2, "0")}`;
}

export function addMonths(isoMonth: string, count: number): string {
  const [y, m] = isoMonth.split("-").map(Number);
  const date = new Date(y, m - 1 + count, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function currentMonth(): string {
  return todayISO().slice(0, 7);
}

export function displayPeriod(from?: string, to?: string): string {
  if (!from && !to) return "";
  if (from && to) return `${formatDateIN(from)} to ${formatDateIN(to)}`;
  return formatDateIN(from || to || "");
}
