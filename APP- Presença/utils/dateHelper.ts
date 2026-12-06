
import { WEEKDAYS } from '../constants';

export const getDatesForYear = (year: number) => {
  const dates: Date[] = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const day = d.getDay();
    // 0 = Sunday, 3 = Wednesday
    if (day === 0 || day === 3) {
      dates.push(new Date(d));
    }
  }
  return dates;
};

export const formatDateKey = (date: Date): string => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const getMonthDates = (year: number, monthIndex: number) => {
  return getDatesForYear(year).filter(d => d.getMonth() === monthIndex);
};
