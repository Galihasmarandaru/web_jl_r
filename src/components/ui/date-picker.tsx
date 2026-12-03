import * as React from "react";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agt",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const DAY_HEADERS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const DAY_SHORT_BY_JS_DAY = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function getTodayParts() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth(), // 0-indexed
    day: now.getDate(),
    dateStr: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`,
    monthStr: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`,
  };
}

function parseDateStr(value: string): { year: number; month: number; day: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { year: y, month: m - 1, day: d };
}

function parseMonthStr(value: string): { year: number; month: number } | null {
  if (!/^\d{4}-\d{2}$/.test(value)) return null;
  const [y, m] = value.split("-").map(Number);
  if (m < 1 || m > 12) return null;
  return { year: y, month: m - 1 };
}

function formatDateDisplayID(value: string): string {
  const parsed = parseDateStr(value);
  if (!parsed) return "";
  const dt = new Date(parsed.year, parsed.month, parsed.day);
  const dayLabel = DAY_SHORT_BY_JS_DAY[dt.getDay()];
  return `${dayLabel}, ${parsed.day} ${MONTH_SHORT_ID[parsed.month]} ${parsed.year}`;
}

function formatMonthDisplayID(value: string): string {
  const parsed = parseMonthStr(value);
  if (!parsed) return "";
  return `${MONTH_NAMES_ID[parsed.month]} ${parsed.year}`;
}

/* ============================================================================
 * MONTH PICKER (YYYY-MM)
 * ========================================================================== */

export interface MonthPickerProps {
  id?: string;
  value: string; // YYYY-MM or ""
  onChange: (nextValue: string) => void;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
}

export function MonthPicker({
  id,
  value,
  onChange,
  placeholder = "Pilih bulan...",
  clearable = false,
  disabled = false,
  className,
}: MonthPickerProps) {
  const today = React.useMemo(() => getTodayParts(), []);
  const parsed = parseMonthStr(value);
  const [open, setOpen] = React.useState(false);
  const [viewYear, setViewYear] = React.useState<number>(parsed?.year ?? today.year);

  React.useEffect(() => {
    if (open) {
      const current = parseMonthStr(value);
      setViewYear(current?.year ?? today.year);
    }
  }, [open, value, today.year]);

  const displayLabel = formatMonthDisplayID(value);

  const handleSelectMonth = (monthIdx: number) => {
    onChange(`${viewYear}-${pad2(monthIdx + 1)}`);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 py-1.5 text-sm shadow-2xs transition-colors cursor-pointer text-left",
            "hover:bg-muted/40 hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
        >
          <span className="flex items-center gap-2 min-w-0 truncate">
            <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
            {displayLabel ? (
              <span className="font-semibold text-foreground truncate">
                {displayLabel}
              </span>
            ) : (
              <span className="text-muted-foreground truncate">{placeholder}</span>
            )}
          </span>

          <span className="flex items-center gap-1 shrink-0">
            {clearable && value && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                title="Kosongkan bulan"
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground opacity-70" />
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="z-[90] w-72 p-3 rounded-xl border border-border bg-popover shadow-xl"
      >
        {/* YEAR NAVIGATOR */}
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-border">
          <button
            type="button"
            onClick={() => setViewYear((y) => y - 1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Tahun sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-extrabold tracking-tight text-foreground tabular-nums">
            {viewYear}
          </span>
          <button
            type="button"
            onClick={() => setViewYear((y) => y + 1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Tahun berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* 12 MONTHS GRID */}
        <div className="grid grid-cols-3 gap-1.5">
          {MONTH_SHORT_ID.map((label, idx) => {
            const isSelected = parsed?.year === viewYear && parsed?.month === idx;
            const isCurrent = today.year === viewYear && today.month === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleSelectMonth(idx)}
                className={cn(
                  "h-9 rounded-lg text-xs font-semibold transition-all cursor-pointer relative",
                  isSelected
                    ? "bg-button-primary text-button-primary-foreground font-bold shadow-xs"
                    : isCurrent
                      ? "border border-red-600/50 bg-red-600/5 text-red-600 font-bold hover:bg-red-600/10"
                      : "text-foreground hover:bg-muted"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex items-center justify-between gap-2 pt-2.5 mt-2.5 border-t border-border">
          <button
            type="button"
            onClick={() => {
              onChange(today.monthStr);
              setOpen(false);
            }}
            className="text-[11px] font-bold text-foreground hover:underline cursor-pointer px-1.5 py-1 rounded hover:bg-muted/60"
          >
            Bulan Ini
          </button>
          {clearable && value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="text-[11px] font-semibold text-muted-foreground hover:text-red-600 cursor-pointer px-1.5 py-1 rounded hover:bg-red-500/10"
            >
              Kosongkan
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ============================================================================
 * DATE PICKER (YYYY-MM-DD)
 * ========================================================================== */

export interface DatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD or ""
  onChange: (nextValue: string) => void;
  placeholder?: string;
  min?: string; // YYYY-MM-DD
  defaultMonth?: string; // YYYY-MM (opened when value is empty)
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pilih tanggal...",
  min,
  defaultMonth,
  clearable = false,
  disabled = false,
  className,
}: DatePickerProps) {
  const today = React.useMemo(() => getTodayParts(), []);
  const parsed = parseDateStr(value);
  const parsedDefaultMonth = defaultMonth ? parseMonthStr(defaultMonth) : null;

  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState<"days" | "months">("days");
  const [viewYear, setViewYear] = React.useState<number>(
    parsed?.year ?? parsedDefaultMonth?.year ?? today.year
  );
  const [viewMonth, setViewMonth] = React.useState<number>(
    parsed?.month ?? parsedDefaultMonth?.month ?? today.month
  );

  React.useEffect(() => {
    if (open) {
      setMode("days");
      const cur = parseDateStr(value);
      const defM = defaultMonth ? parseMonthStr(defaultMonth) : null;
      setViewYear(cur?.year ?? defM?.year ?? today.year);
      setViewMonth(cur?.month ?? defM?.month ?? today.month);
    }
  }, [open, value, defaultMonth, today.year, today.month]);

  const displayLabel = formatDateDisplayID(value);

  // Build 42 calendar cells (Monday-first)
  const calendarCells = React.useMemo(() => {
    const firstDayJs = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
    const startOffset = (firstDayJs + 6) % 7; // 0=Mon..6=Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
    const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
    const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;

    const cells: {
      dateStr: string;
      day: number;
      inCurrentMonth: boolean;
      isWeekend: boolean;
    }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const col = cells.length % 7;
      cells.push({
        dateStr: `${prevYear}-${pad2(prevMonth + 1)}-${pad2(d)}`,
        day: d,
        inCurrentMonth: false,
        isWeekend: col >= 5,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const col = cells.length % 7;
      cells.push({
        dateStr: `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`,
        day: d,
        inCurrentMonth: true,
        isWeekend: col >= 5,
      });
    }

    const totalNeeded = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < totalNeeded) {
      const col = cells.length % 7;
      cells.push({
        dateStr: `${nextYear}-${pad2(nextMonth + 1)}-${pad2(nextDay)}`,
        day: nextDay,
        inCurrentMonth: false,
        isWeekend: col >= 5,
      });
      nextDay++;
    }

    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDateDisabled = (dateStr: string) => Boolean(min && dateStr < min);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 py-1.5 text-sm shadow-2xs transition-colors cursor-pointer text-left",
            "hover:bg-muted/40 hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
        >
          <span className="flex items-center gap-2 min-w-0 truncate">
            <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
            {displayLabel ? (
              <span className="font-semibold text-foreground truncate">
                {displayLabel}
              </span>
            ) : (
              <span className="text-muted-foreground truncate">{placeholder}</span>
            )}
          </span>

          <span className="flex items-center gap-1 shrink-0">
            {clearable && value && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                title="Kosongkan tanggal"
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground opacity-70" />
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="z-[90] w-80 p-3 rounded-xl border border-border bg-popover shadow-xl"
      >
        {mode === "days" ? (
          <>
            {/* HEADER MONTH NAV */}
            <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-border">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setMode("months")}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-extrabold tracking-tight text-foreground hover:bg-muted transition-colors cursor-pointer"
                title="Klik untuk pilih bulan & tahun"
              >
                <span>
                  {MONTH_NAMES_ID[viewMonth]} {viewYear}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>

              <button
                type="button"
                onClick={handleNextMonth}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* WEEKDAY HEADERS */}
            <div className="grid grid-cols-7 gap-1 mb-1 text-center">
              {DAY_HEADERS.map((day, idx) => (
                <div
                  key={day}
                  className={cn(
                    "py-1 text-[10px] font-bold uppercase tracking-wider",
                    idx >= 5 ? "text-red-600" : "text-muted-foreground"
                  )}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* DAYS GRID */}
            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell) => {
                const isSelected = value === cell.dateStr;
                const isToday = today.dateStr === cell.dateStr;
                const isDisabled = isDateDisabled(cell.dateStr);

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      onChange(cell.dateStr);
                      setOpen(false);
                    }}
                    className={cn(
                      "h-8 w-full rounded-lg text-xs tabular-nums transition-all cursor-pointer flex items-center justify-center",
                      !cell.inCurrentMonth && "text-muted-foreground/35",
                      cell.inCurrentMonth && !isSelected && (
                        cell.isWeekend
                          ? "text-red-600 font-semibold hover:bg-red-600/10"
                          : "text-foreground font-medium hover:bg-muted"
                      ),
                      !cell.inCurrentMonth && !isSelected && "hover:bg-muted/50",
                      isToday && !isSelected && "ring-1 ring-red-600/70 font-extrabold text-red-600",
                      isSelected &&
                        "bg-button-primary text-button-primary-foreground font-extrabold shadow-xs",
                      isDisabled && "opacity-30 pointer-events-none"
                    )}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* QUICK MONTH / YEAR SWITCHER */}
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-border">
              <button
                type="button"
                onClick={() => setViewYear((y) => y - 1)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
                aria-label="Tahun sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMode("days")}
                className="text-sm font-extrabold text-foreground px-2 py-1 rounded-md hover:bg-muted cursor-pointer tabular-nums"
              >
                {viewYear}
              </button>
              <button
                type="button"
                onClick={() => setViewYear((y) => y + 1)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
                aria-label="Tahun berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {MONTH_SHORT_ID.map((label, idx) => {
                const isActive = viewMonth === idx;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setViewMonth(idx);
                      setMode("days");
                    }}
                    className={cn(
                      "h-9 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                      isActive
                        ? "bg-button-primary text-button-primary-foreground font-bold shadow-xs"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* FOOTER QUICK ACTIONS */}
        <div className="flex items-center justify-between gap-2 pt-2.5 mt-2.5 border-t border-border">
          <button
            type="button"
            disabled={isDateDisabled(today.dateStr)}
            onClick={() => {
              onChange(today.dateStr);
              setOpen(false);
            }}
            className="text-[11px] font-bold text-foreground hover:underline cursor-pointer px-1.5 py-1 rounded hover:bg-muted/60 disabled:opacity-40 disabled:pointer-events-none"
          >
            Hari Ini
          </button>
          {clearable && value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="text-[11px] font-semibold text-muted-foreground hover:text-red-600 cursor-pointer px-1.5 py-1 rounded hover:bg-red-500/10"
            >
              Kosongkan
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
