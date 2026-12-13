import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { TIME_ZONE } from "@/lib/config";

/** Dates are passed around as plain "yyyy-MM-dd" strings (a calendar day in Dubai), never as Date objects. */
export type ISODate = string;

export function todayInDubai(now: Date = new Date()): ISODate {
  return formatInTimeZone(now, TIME_ZONE, "yyyy-MM-dd");
}
export function tomorrowInDubai(now: Date = new Date()): ISODate {
  return addDaysISO(todayInDubai(now), 1);
}
export function addDaysISO(day: ISODate, days: number): ISODate {
  return format(addDays(parseISO(day), days), "yyyy-MM-dd");
}
export function daysBetween(from: ISODate, to: ISODate): number {
  return differenceInCalendarDays(parseISO(to), parseISO(from));
}
/** First day of the month, e.g. "2026-12-01". */
export function monthStart(day: ISODate): ISODate {
  return `${day.slice(0, 7)}-01`;
}
export function addMonthsISO(month: ISODate, n: number): ISODate {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`;
}
export function monthEnd(month: ISODate): ISODate {
  return addDaysISO(addMonthsISO(month, 1), -1);
}
/** "December 2026" */
export function monthLabel(month: ISODate): string {
  return format(parseISO(month), "MMMM yyyy");
}
/** "Monday, 14 December" */
export function dayLong(day: ISODate): string {
  return format(parseISO(day), "EEEE, d MMMM");
}
/** "Mon, 14 Dec" */
export function dayShort(day: ISODate): string {
  return format(parseISO(day), "EEE, d MMM");
}
/** "14 Dec" */
export function dayMonth(day: ISODate): string {
  return format(parseISO(day), "d MMM");
}
export function weekdayShort(day: ISODate): string {
  return format(parseISO(day), "EEE");
}
export function dayOfMonth(day: ISODate): number {
  return Number(day.slice(8, 10));
}

/** Current time in Dubai as minutes since midnight. */
export function dubaiMinutesNow(now: Date = new Date()): number {
  const [h, m] = formatInTimeZone(now, TIME_ZONE, "HH:mm").split(":").map(Number);
  return h * 60 + m;
}
/** Has today's pause cut-off ("10:00" or "10:00:00") already passed in Dubai? */
export function isPastCutoff(cutoff: string, now: Date = new Date()): boolean {
  const [h, m] = cutoff.split(":").map(Number);
  return dubaiMinutesNow(now) >= h * 60 + (m || 0);
}
export function greeting(now: Date = new Date()): "Good morning" | "Good afternoon" | "Good evening" {
  const mins = dubaiMinutesNow(now);
  if (mins < 12 * 60) return "Good morning";
  if (mins < 17 * 60) return "Good afternoon";
  return "Good evening";
}
/** "10:00" or "10:00:00" -> "10:00 AM". */
export function timeLabel(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
