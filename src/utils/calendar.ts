import { WeddingData } from '../types/wedding';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsDate(dateStr: string, timeStr: string, addHours = 0): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = (timeStr || '09:30').split(':').map(Number);
  const dt = new Date(year || 2027, (month || 6) - 1, day || 19, hour || 9, minute || 30);
  if (addHours !== 0) {
    dt.setHours(dt.getHours() + addHours);
  }
  return `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(dt.getHours())}${pad2(dt.getMinutes())}00`;
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function downloadWeddingIcs(data: WeddingData): void {
  const dtStart = formatIcsDate(data.ceremonyDate, data.countdownTime, 0);
  const dtEnd = formatIcsDate(data.ceremonyDate, data.countdownTime, 6);
  const title = `Wedding of ${data.brideNickname} & ${data.groomNickname}`;
  const location = `${data.venueName}, ${data.venueAddress}`;
  const description = [
    `Celebrating the union of ${data.brideFullName} & ${data.groomFullName}.`,
    '',
    ...data.schedule.map((item) => `${item.timeRange} — ${item.title}`),
  ].join('\n');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Digital Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${dtStart}-${data.brideNickname.toLowerCase()}@wedding-invite`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.brideNickname}-${data.groomNickname}-Wedding.ics`.replace(/\s+/g, '-');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildGoogleCalendarUrl(data: WeddingData): string {
  const dtStart = formatIcsDate(data.ceremonyDate, data.countdownTime, 0);
  const dtEnd = formatIcsDate(data.ceremonyDate, data.countdownTime, 6);
  const title = `Wedding of ${data.brideNickname} & ${data.groomNickname}`;
  const location = `${data.venueName}, ${data.venueAddress}`;
  const details = `Celebrating the union of ${data.brideFullName} & ${data.groomFullName}.`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${dtStart}/${dtEnd}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
