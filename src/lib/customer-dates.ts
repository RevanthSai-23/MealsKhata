import { addMonths, format, parseISO } from "date-fns";
import type { ISODate } from "@/lib/dates";

/** Same day next month (31 Jan -> 28/29 Feb). */
export function addMonthsToDate(day: ISODate, months: number): ISODate {
  return format(addMonths(parseISO(day), months), "yyyy-MM-dd");
}
