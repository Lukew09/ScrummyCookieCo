export type CollectionSlotAvailability = {
  date: Date;
  isActive: boolean;
  capacity: number;
  bookedCount: number;
  cutoffAt: Date | null;
};

export function ukTodayStart(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return new Date(`${part("year")}-${part("month")}-${part("day")}T00:00:00.000Z`);
}

export function parseUkLocalDateTime(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText, hourText, minuteText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const wallClock = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(wallClock);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day || hour > 23 || minute > 59) return null;

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(new Date(wallClock));
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);
  const localAsUtc = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"));
  const result = new Date(wallClock - (localAsUtc - wallClock));
  const verified = formatter.formatToParts(result);
  const valueOf = (type: string) => verified.find((item) => item.type === type)?.value;
  if (valueOf("year") !== yearText || valueOf("month") !== monthText || valueOf("day") !== dayText || valueOf("hour") !== hourText || valueOf("minute") !== minuteText) return null;
  return result;
}

export function isCollectionSlotAvailable(slot: CollectionSlotAvailability, now = new Date()) {
  return slot.isActive
    && slot.date >= ukTodayStart(now)
    && slot.bookedCount < slot.capacity
    && (slot.cutoffAt === null || slot.cutoffAt > now);
}
