import { addDays } from "./dates";

export type ScheduleItem = { ageDay: number; name: string };

/** Common layer / gavran schedule by bird age in days */
export const STANDARD_SCHEDULE: ScheduleItem[] = [
  { ageDay: 1, name: "मॅरेक्स (Marek's)" },
  { ageDay: 7, name: "लासोटा / F1 (राणीखेत)" },
  { ageDay: 14, name: "गंबोरो (IBD)" },
  { ageDay: 21, name: "लासोटा बूस्टर" },
  { ageDay: 28, name: "गंबोरो बूस्टर" },
  { ageDay: 42, name: "देवी (Fowl Pox)" },
  { ageDay: 56, name: "R2B (राणीखेत)" },
  { ageDay: 84, name: "जंत निर्मूलन" },
  { ageDay: 112, name: "ND + IB किल्ड (अंडी सुरू होण्यापूर्वी)" },
];

/**
 * Doses still ahead of a batch that arrived on startDate at ageAtStartDays.
 * Doses for ages the birds already passed are skipped.
 */
export function scheduleForBatch(startDate: string, ageAtStartDays: number) {
  return STANDARD_SCHEDULE.filter((s) => s.ageDay >= ageAtStartDays).map((s) => ({
    name: s.name,
    dueDate: addDays(startDate, s.ageDay - ageAtStartDays),
  }));
}
