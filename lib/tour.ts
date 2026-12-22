/** Next Saturday, Sunday and Monday, so the dates never look stale. */
export function tourDays(now = new Date()) {
  const toSat = (6 - now.getDay() + 7) % 7 || 7;
  return [0, 1, 2].map((i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + toSat + i);
    const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", o);
    return { long: f({ weekday: "long" }), short: f({ weekday: "short" }), date: f({ month: "short", day: "numeric" }) };
  });
}
