import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown, Check, Clock } from 'lucide-react';

export interface TimeZoneOption {
  value: string;
  label: string;
  short: string;
  city: string;
  offset: string;
}

export const TIME_ZONE_OPTIONS: TimeZoneOption[] = [
  { value: 'local', label: 'Local (Device)', short: 'LOCAL', city: 'System Time', offset: '' },
  { value: 'UTC', label: 'UTC (Universal Time)', short: 'UTC', city: 'UTC', offset: '±00:00' },
  { value: 'Asia/Kolkata', label: 'India Standard Time (IST)', short: 'IST', city: 'New Delhi / Bangalore', offset: '+05:30' },
  { value: 'America/New_York', label: 'US Eastern (EST/EDT)', short: 'EST', city: 'New York', offset: '-04:00' },
  { value: 'America/Chicago', label: 'US Central (CST/CDT)', short: 'CST', city: 'Chicago', offset: '-05:00' },
  { value: 'America/Denver', label: 'US Mountain (MST/MDT)', short: 'MST', city: 'Denver', offset: '-06:00' },
  { value: 'America/Los_Angeles', label: 'US Pacific (PST/PDT)', short: 'PST', city: 'San Francisco / LA', offset: '-07:00' },
  { value: 'Europe/London', label: 'UK (GMT/BST)', short: 'GMT', city: 'London', offset: '+01:00' },
  { value: 'Europe/Paris', label: 'Central European (CET/CEST)', short: 'CET', city: 'Paris / Berlin', offset: '+02:00' },
  { value: 'Asia/Dubai', label: 'Gulf Standard Time (GST)', short: 'GST', city: 'Dubai', offset: '+04:00' },
  { value: 'Asia/Singapore', label: 'Singapore Time (SGT)', short: 'SGT', city: 'Singapore', offset: '+08:00' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST)', short: 'JST', city: 'Tokyo', offset: '+09:00' },
  { value: 'Australia/Sydney', label: 'Australian Eastern (AEST)', short: 'AEST', city: 'Sydney', offset: '+10:00' },
];

interface LiveClockProps {
  timeZone?: string;
  timeFormat?: '12h' | '24h';
  onChangeTimeZone?: (timeZone: string) => void;
  showSyncedIndicator?: boolean;
  selectable?: boolean;
}

export const LiveClock: React.FC<LiveClockProps> = ({
  timeZone = 'local',
  timeFormat = '12h',
  onChangeTimeZone,
  showSyncedIndicator = false,
  selectable = false,
}) => {
  const [now, setNow] = useState<Date>(new Date());
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    if (!selectable) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen, selectable]);

  // Format date: "THU 14 MAR"
  const formattedDate = React.useMemo(() => {
    try {
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        ...(timeZone !== 'local' ? { timeZone } : {}),
      };
      const parts = new Intl.DateTimeFormat('en-GB', options).formatToParts(now);
      const weekday = parts.find((p) => p.type === 'weekday')?.value?.toUpperCase() || '';
      const day = parts.find((p) => p.type === 'day')?.value || '';
      const month = parts.find((p) => p.type === 'month')?.value?.toUpperCase() || '';
      return `${weekday} ${day} ${month}`;
    } catch {
      return now.toDateString().toUpperCase();
    }
  }, [now, timeZone]);

  // Format time: "02:32:05 PM" (12h) or "14:32:05" (24h)
  const formattedTime = React.useMemo(() => {
    try {
      const is12h = timeFormat === '12h';
      const options: Intl.DateTimeFormatOptions = {
        hour: is12h ? 'numeric' : '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: is12h,
        ...(timeZone !== 'local' ? { timeZone } : {}),
      };
      return new Intl.DateTimeFormat(is12h ? 'en-US' : 'en-GB', options).format(now);
    } catch {
      return now.toTimeString().split(' ')[0];
    }
  }, [now, timeZone, timeFormat]);

  const currentTzOption = TIME_ZONE_OPTIONS.find((t) => t.value === timeZone) || TIME_ZONE_OPTIONS[0];

  const filteredOptions = TIME_ZONE_OPTIONS.filter(
    (opt) =>
      opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opt.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opt.short.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative inline-flex items-center gap-2 sm:gap-3 shrink-0" ref={dropdownRef}>
      {/* Date and Live Clock */}
      <div className="flex items-center gap-1 sm:gap-2 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 tracking-tight select-none whitespace-nowrap">
        <span className="hidden md:inline font-semibold text-slate-700 dark:text-slate-200">{formattedDate}</span>
        <span className="hidden md:inline text-slate-300 dark:text-slate-700">/</span>
        <span className="font-bold text-slate-900 dark:text-white tabular-nums tracking-normal text-[11px] sm:text-xs">
          {formattedTime}
        </span>
      </div>

      {/* Timezone Indicator or Trigger */}
      {selectable ? (
        <button
          type="button"
          id="btn-timezone-select"
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 transition-colors"
          title="Select Timezone"
        >
          <Globe className="w-3 h-3 text-slate-400 dark:text-slate-500" />
          <span>{currentTzOption.short}</span>
          <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
        </button>
      ) : (
        <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-800">
          {currentTzOption.short}
        </span>
      )}

      {/* Synced Status Indicator */}
      {showSyncedIndicator && (
        <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-bold tracking-wide">SYNCED</span>
        </div>
      )}

      {/* Timezone Dropdown Menu (only if selectable) */}
      {selectable && dropdownOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-2 text-xs animate-in fade-in zoom-in-95 duration-100">
          <div className="px-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Select Timezone
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Live Clock</span>
            </div>
            <input
              type="text"
              placeholder="Search timezones..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="mt-2 w-full px-2.5 py-1 text-xs rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              autoFocus
            />
          </div>

          <div className="max-h-60 overflow-y-auto py-1 space-y-0.5">
            {filteredOptions.map((opt) => {
              const isSelected = opt.value === timeZone;
              // Format current time in that timezone
              let previewTime = '';
              try {
                previewTime = new Intl.DateTimeFormat('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                  ...(opt.value !== 'local' ? { timeZone: opt.value } : {}),
                }).format(now);
              } catch {
                previewTime = '';
              }

              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChangeTimeZone?.(opt.value);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {isSelected ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <span className="w-3 h-3 shrink-0" />
                    )}
                    <div className="truncate">
                      <p className="truncate font-medium">{opt.label}</p>
                      <p className="text-[10px] text-slate-400 truncate">{opt.city}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-2 shrink-0 tabular-nums">
                    {previewTime}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
