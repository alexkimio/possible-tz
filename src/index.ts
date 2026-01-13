import { timeZones } from "./timezones";

/**
 * Interface representing date and time components.
 */
export interface DateTimeComponents {
  /** Year (e.g., 2024) */
  year: number;
  /** Month (0-11, where 0 is January) */
  month: number;
  /** Day of the month (1-31) */
  date: number;
  /** Hours (0-23) */
  hours: number;
  /** Minutes (0-59) */
  minutes: number;
  /** Seconds (0-59), defaults to 0 */
  seconds?: number;
}

/**
 * Class representing local time for verification.
 */
export class CheckingDateTime implements DateTimeComponents {
  constructor(
      public readonly year: number,
      public readonly month: number,
      public readonly date: number,
      public readonly hours: number,
      public readonly minutes: number,
      public readonly seconds: number = 0
  ) {}
}

/**
 * Class representing reference time in UTC.
 */
export class UtcDateTime implements DateTimeComponents {
  constructor(
      public readonly year: number,
      public readonly month: number,
      public readonly date: number,
      public readonly hours: number,
      public readonly minutes: number,
      public readonly seconds: number = 0
  ) {}
}

// Cache formatters to avoid expensive re-initialization
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(tz: string) {
  let formatter = formatterCache.get(tz);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: tz,
    });
    formatterCache.set(tz, formatter);
  }
  return formatter;
}

const utcFormatter = getFormatter('UTC');

/**
 * Finds all possible timezones where the given local time
 * corresponds to the given UTC time.
 * 
 * @param checkingDateTime - The local time to find timezones for.
 * @param utcDateTime - The corresponding time in UTC.
 * @returns An array of IANA timezone identifiers (e.g., ["Europe/London", "America/New_York"]).
 * 
 * @example
 * ```typescript
 * const local = new CheckingDateTime(2024, 0, 1, 15, 0);
 * const utc = new UtcDateTime(2024, 0, 1, 12, 0);
 * const tzs = getPossibleTimezones(local, utc);
 * ```
 */
export function getPossibleTimezones(
    checkingDateTime: CheckingDateTime,
    utcDateTime: UtcDateTime
): string[] {
  const utcDate = new Date(Date.UTC(
      utcDateTime.year,
      utcDateTime.month,
      utcDateTime.date,
      utcDateTime.hours,
      utcDateTime.minutes,
      utcDateTime.seconds
  ));

  const checkingTimeDate = new Date(Date.UTC(
      checkingDateTime.year,
      checkingDateTime.month,
      checkingDateTime.date,
      checkingDateTime.hours,
      checkingDateTime.minutes,
      checkingDateTime.seconds
  ));

  const targetString = utcFormatter.format(checkingTimeDate);
  const result: string[] = [];

  for (const tz of timeZones) {
    try {
      const formatter = getFormatter(tz);
      if (formatter.format(utcDate) === targetString) {
        result.push(tz);
      }
    } catch (e) {
      // Some environments might not support all timezones in the list
    }
  }

  return result.sort();
}
