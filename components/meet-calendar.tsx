import { useMemo, useState } from "react";
import { addMonths, formatKoreanDate, monthCells, monthKey } from "@/lib/dates";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

type MeetCalendarProps = {
  today: string;
  selected: string;
  onSelect: (date: string) => void;
};

export function MeetCalendar({ today, selected, onSelect }: MeetCalendarProps) {
  const todayYear = Number(today.slice(0, 4));
  const todayMonth = Number(today.slice(5, 7)) - 1;
  const [cursor, setCursor] = useState({ year: todayYear, monthIndex: todayMonth });
  const cells = useMemo(
    () => monthCells(cursor.year, cursor.monthIndex),
    [cursor.year, cursor.monthIndex],
  );
  const currentKey = monthKey(todayYear, todayMonth);
  const cursorKey = monthKey(cursor.year, cursor.monthIndex);
  const maxKey = currentKey + 12;

  function shift(delta: number) {
    setCursor((current) => addMonths(current.year, current.monthIndex, delta));
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          className="px-2 py-2 text-sm text-[#111827] disabled:text-[#d6d3d1]"
          onClick={() => shift(-1)}
          disabled={cursorKey <= currentKey}
        >
          이전 달
        </button>
        <p className="text-sm font-medium" aria-live="polite">
          {cursor.year}년 {cursor.monthIndex + 1}월
        </p>
        <button
          type="button"
          className="px-2 py-2 text-sm text-[#111827] disabled:text-[#d6d3d1]"
          onClick={() => shift(1)}
          disabled={cursorKey >= maxKey}
        >
          다음 달
        </button>
      </div>
      <table className="mt-4 w-full border-collapse text-center">
        <caption className="sr-only">미팅 날짜 선택. 지난 날짜는 고를 수 없습니다.</caption>
        <thead>
          <tr>
            {WEEKDAYS.map((day) => (
              <th key={day} scope="col" className="pb-3 text-xs font-medium text-[#4b5563]">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chunk(cells, 7).map((week, weekIndex) => (
            <tr key={`${cursor.year}-${cursor.monthIndex}-${weekIndex}`}>
              {week.map((date, index) => (
                <td key={date ?? `empty-${index}`} className="p-0.5">
                  {date ? (
                    <button
                      type="button"
                      disabled={date < today}
                      aria-pressed={date === selected}
                      aria-label={formatKoreanDate(date)}
                      onClick={() => onSelect(date)}
                      className={dayClass(date, today, selected)}
                    >
                      {Number(date.slice(8, 10))}
                    </button>
                  ) : (
                    <span className="block h-11" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function dayClass(date: string, today: string, selected: string): string {
  const base = "mx-auto flex h-11 w-11 items-center justify-center text-sm disabled:text-[#d6d3d1]";
  if (date === selected) {
    return `${base} bg-[#111827] text-[#fafafa]`;
  }
  if (date === today) {
    return `${base} text-[#111827] shadow-[inset_0_-1px_0_#d97706]`;
  }
  return `${base} text-[#111827]`;
}

function chunk(cells: Array<string | null>, size: number): Array<Array<string | null>> {
  const rows: Array<Array<string | null>> = [];
  for (let index = 0; index < cells.length; index += size) {
    rows.push(cells.slice(index, index + size));
  }
  return rows;
}
