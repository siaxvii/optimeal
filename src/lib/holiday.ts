/** A change to the plan for a few days. The usual settings come back after. */
export type Holiday = {
  kind: 'hosting' | 'away' | 'easy';
  /** The first and last day, such as "2026-12-24". */
  start: string;
  end: string;
  /** Only used when hosting. */
  guests: number;
  /** What the guests can't eat. Applied to every dish on those days. */
  guestAllergies: string[];
};

const easyMinutes = 20;

/** What changes on this date. Undefined on a normal day. */
export function getHolidayRule(holiday: Holiday | null, date: string) {
  if (!holiday || date < holiday.start || date > holiday.end) return undefined;
  const isHosting = holiday.kind === 'hosting';
  return {
    kind: holiday.kind,
    maxMinutes: easyMinutes,
    guests: isHosting ? holiday.guests : 0,
    neverInclude: isHosting ? holiday.guestAllergies : [],
  };
}
