import dayjs from 'dayjs';

export const formatDate = (date: string | Date, format: string = 'YYYY-MM-DD'): string => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
};

export const getToday = (): string => {
  return dayjs().format('YYYY-MM-DD');
};

export const generateId = (): string => {
  return `${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
};

export const getDateGroupLabel = (date: string): string => {
  const today = dayjs();
  const target = dayjs(date);
  const diff = target.diff(today, 'day');
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  if (diff === -1) return '昨天';
  if (diff > 1 && diff <= 7) return `${diff}天后`;
  if (diff < -1 && diff >= -7) return `${Math.abs(diff)}天前`;
  return formatDate(date);
};
