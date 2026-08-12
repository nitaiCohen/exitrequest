import { LeaveRequest } from '../types';

/**
 * Formats a date string to Google Calendar UTC format (YYYYMMDDTHHmmssZ)
 */
export function formatToGoogleCalendarDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  
  const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
  const year = date.getUTCFullYear();
  const month = pad(date.getUTCMonth() + 1);
  const day = pad(date.getUTCDate());
  const hours = pad(date.getUTCHours());
  const minutes = pad(date.getUTCMinutes());
  const seconds = pad(date.getUTCSeconds());
  
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

/**
 * Generates a direct Google Calendar web URL to add the event with prefilled details
 */
export function generateGoogleCalendarUrl(req: LeaveRequest): string {
  const title = `יציאת בקש"צ - ${req.firstName} ${req.lastName} (${req.location})`;
  const startIso = formatToGoogleCalendarDate(req.departureTime);
  const endIso = formatToGoogleCalendarDate(req.returnTime);
  
  const details = [
    `📋 פרטי יציאת בקש"צ מאושרת`,
    `----------------------------------------`,
    `👤 חניך: ${req.firstName} ${req.lastName}`,
    `🆔 מספר אישי: ${req.personalNumber}`,
    `🏠 מקום מגורים: ${req.residence}`,
    `📍 יעד יציאה: ${req.location}`,
    `📝 סיבת יציאה: ${req.reason}`,
    req.conditions ? `⚠️ תנאי אישור מפקד: ${req.conditions}` : '',
    `----------------------------------------`,
    `🔔 תזכורות מומלצות: יום לפני ושעה לפני זמן היציאה.`
  ].filter(Boolean).join('\n');

  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', title);
  url.searchParams.set('dates', `${startIso}/${endIso}`);
  url.searchParams.set('details', details);
  url.searchParams.set('location', req.location);
  
  return url.toString();
}

/**
 * Generates an .ics file content for downloading to mobile/desktop calendars with embedded reminders (1 day & 1 hour)
 */
export function generateIcsFile(req: LeaveRequest): string {
  const startIso = formatToGoogleCalendarDate(req.departureTime);
  const endIso = formatToGoogleCalendarDate(req.returnTime);
  const title = `יציאת בקש"צ - ${req.firstName} ${req.lastName}`;
  const description = `חניך: ${req.firstName} ${req.lastName}\\nמ"א: ${req.personalNumber}\\nיעד: ${req.location}\\nסיבה: ${req.reason}${req.conditions ? `\\nתנאים: ${req.conditions}` : ''}`;
  
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${req.location}`,
    `DTSTART:${startIso}`,
    `DTEND:${endIso}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:תזכורת: יציאת בקש"צ מחר',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    'DESCRIPTION:תזכורת: יציאת בקש"צ בעוד שעה',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

/**
 * Triggers a download of an .ics calendar file
 */
export function downloadIcsFile(req: LeaveRequest) {
  const icsData = generateIcsFile(req);
  const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `bakshatz-${req.firstName}-${req.lastName}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
