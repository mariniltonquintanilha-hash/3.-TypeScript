
export interface Person {
  id: string;
  name: string;
  createdAt: number;
}

// State values: 1 = Present (Cyan), 2 = Absent (Red), undefined = Unset
export type AttendanceStatus = 1 | 2 | undefined;

export type AttendanceRecord = Record<string, Record<string, AttendanceStatus>>;

export interface MonthData {
  name: string;
  index: number;
}

export interface AttendanceSummary {
  personId: string;
  name: string;
  totalClasses: number;
  attended: number;
  absent: number;
  percentage: number;
}
