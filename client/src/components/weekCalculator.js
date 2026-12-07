export default function getNFLWeek(gameDate) {
  const date = new Date(gameDate);

  if (Number.isNaN(date.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);

  const year = Number(parts.find(p => p.type === "year").value);
  const month = Number(parts.find(p => p.type === "month").value);
  const day = Number(parts.find(p => p.type === "day").value);

  const WEEK1_START = Date.UTC(2026, 8, 9);
  const currentDate = Date.UTC(year, month - 1, day);

  const diffMs = currentDate - WEEK1_START;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return null;

  const week = Math.floor(diffDays / 7) + 1;

  return week <= 18 ? week : null;
}