import { useEffect, useState } from 'react';

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function format(date) {
  try {
    return formatter.format(date);
  } catch {
    // Extremely old engines without IANA timezone data: fall back to UTC+7.
    const utc = date.getTime() + date.getTimezoneOffset() * 60000 + 7 * 3600000;
    const d = new Date(utc);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
}

/** Live Bandung (WIB / UTC+7) clock as HH:MM. */
export function useBandungTime() {
  const [time, setTime] = useState(() => format(new Date()));

  useEffect(() => {
    const tick = () => setTime(format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}
