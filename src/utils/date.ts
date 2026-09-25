/**
 * Real-time date and time utility functions for Thailand (Asia/Bangkok, UTC+7)
 * Ensures accurate day, week, month, and today's expense calculations 24 hours a day,
 * preventing previous day's data from persisting across midnight or due to UTC server time.
 */

export const getTodayDateString = (): string => {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
    return formatter.format(new Date()); // Formats as YYYY-MM-DD in Thailand
  } catch {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }
};

export const getNowTimeString = (): string => {
  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Bangkok",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    return formatter.format(new Date()); // Formats as HH:mm in Thailand
  } catch {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }
};

export const getBangkokDate = (): Date => {
  try {
    const bangkokStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Bangkok" });
    return new Date(bangkokStr);
  } catch {
    return new Date();
  }
};

export const getBangkokWeekRange = (): { start: Date; end: Date } => {
  const now = getBangkokDate();
  const dayOfWeek = now.getDay(); // 0 Sunday, 1 Monday, etc.
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { start: monday, end: sunday };
};
