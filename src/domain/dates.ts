/** Local calendar date as "YYYY-MM-DD". Used as the key for logs. */
export function toDateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** The 7 dates of the week containing `d`, Monday first. */
export function weekDates(d: Date): Date[] {
  const mondayOffset = (d.getDay() + 6) % 7; // Mon = 0 … Sun = 6
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - mondayOffset);
  return Array.from(
    { length: 7 },
    (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i),
  );
}
