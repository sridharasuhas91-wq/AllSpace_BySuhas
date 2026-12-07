import React, { useState, useEffect } from 'react';

interface LiveClockProps {
  timeFormat?: '12h' | '24h';
}

export const LiveClock: React.FC<LiveClockProps> = ({
  timeFormat = '12h',
}) => {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = React.useMemo(() => {
    try {
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
      };
      const parts = new Intl.DateTimeFormat('en-GB', options).formatToParts(now);
      const weekday = parts.find((p) => p.type === 'weekday')?.value || '';
      const day = parts.find((p) => p.type === 'day')?.value || '';
      const month = parts.find((p) => p.type === 'month')?.value || '';
      return `${weekday}, ${day} ${month}`;
    } catch {
      return now.toDateString();
    }
  }, [now]);

  const formattedTime = React.useMemo(() => {
    try {
      const is12h = timeFormat === '12h';
      const options: Intl.DateTimeFormatOptions = {
        hour: is12h ? 'numeric' : '2-digit',
        minute: '2-digit',
        hour12: is12h,
      };
      return new Intl.DateTimeFormat(is12h ? 'en-US' : 'en-GB', options).format(now);
    } catch {
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      return `${hours}:${mins}`;
    }
  }, [now, timeFormat]);

  return (
    <div className="inline-flex items-center gap-1.5 sm:gap-2 text-xs text-[#6E7187] dark:text-slate-300 tracking-tight select-none whitespace-nowrap shrink-0">
      <span className="hidden lg:inline font-medium">{formattedDate}</span>
      <span className="hidden lg:inline text-[#D9D4EE] dark:text-slate-700">·</span>
      <span className="font-bold text-[#18183A] dark:text-white tabular-nums tracking-normal text-xs sm:text-[13px]">
        {formattedTime}
      </span>
    </div>
  );
};
