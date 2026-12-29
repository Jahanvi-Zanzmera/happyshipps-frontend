import {
  format,
  parseISO,
  isValid,
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
} from 'date-fns';

// Format a date to a specific string format
export const formatDate = (date: Date | string, formatString: string = 'yyyy-MM-dd'): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return isValid(parsedDate) ? format(parsedDate, formatString) : 'Invalid Date';
};

// Parse an ISO string to a Date object
export const parseISODate = (dateString: string): Date => {
  return parseISO(dateString);
};

// Check if a date is valid
export const isValidDate = (date: Date | string): boolean => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return isValid(parsedDate);
};

// Get the difference between two dates in days
export const getDaysDifference = (startDate: Date | string, endDate: Date | string): number => {
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
  const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
  return differenceInDays(end, start);
};

// Get the difference between two dates in hours
export const getHoursDifference = (startDate: Date | string, endDate: Date | string): number => {
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
  const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
  return differenceInHours(end, start);
};

// Get the difference between two dates in minutes
export const getMinutesDifference = (startDate: Date | string, endDate: Date | string): number => {
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
  const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
  return differenceInMinutes(end, start);
};

// Get the start of the day for a given date
export const getStartOfDay = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return startOfDay(parsedDate);
};

// Get the end of the day for a given date
export const getEndOfDay = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return endOfDay(parsedDate);
};

// Get the start of the week for a given date
export const getStartOfWeek = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return startOfWeek(parsedDate);
};

// Get the end of the week for a given date
export const getEndOfWeek = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return endOfWeek(parsedDate);
};

// Get the start of the month for a given date
export const getStartOfMonth = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return startOfMonth(parsedDate);
};

// Get the end of the month for a given date
export const getEndOfMonth = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return endOfMonth(parsedDate);
};

// Get the start of the year for a given date
export const getStartOfYear = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return startOfYear(parsedDate);
};

// Get the end of the year for a given date
export const getEndOfYear = (date: Date | string): Date => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return endOfYear(parsedDate);
};
