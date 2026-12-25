import { useState } from 'react';
import { Clock, Moon, Sun } from 'lucide-react';
import { WEEKLY_MENU } from '../data/menu';

const JS_DAY_TO_INDEX = [6, 0, 1, 2, 3, 4, 5];

export function WeeklyMenuView() {
  const todayIdx = JS_DAY_TO_INDEX[new Date().getDay()];
  const [selectedIdx, setSelectedIdx] = useState(todayIdx);
  const current = WEEKLY_MENU[selectedIdx];

  return (
    <section className="mx-auto max-w-4xl px-4 py-6 pb-28 lg:px-6 lg:py-10 lg:pb-16">
      <div className="mb-6">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#fc8019]">
          PICT Mess Hall
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#1c1c1c] sm:text-3xl">
          Weekly Mess Menu
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[#686b78]">
          <Clock className="h-3.5 w-3.5" />
          Lunch 12:00 – 2:30 PM · Dinner 7:30 – 9:15 PM
        </p>
      </div>

      <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {WEEKLY_MENU.map((entry, idx) => {
          const isActive = idx === selectedIdx;
          const isToday = idx === todayIdx;
          return (
            <button
              key={entry.day}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`shrink-0 rounded-lg border px-4 py-2 text-[13px] font-bold transition ${
                isActive
                  ? 'border-[#1c1c1c] bg-[#1c1c1c] text-white'
                  : 'border-[#e9e9eb] bg-white text-[#686b78] hover:border-[#1c1c1c]/40'
              }`}
            >
              {entry.shortDay}
              {isToday && (
                <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#fc8019] align-middle" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-[#1c1c1c]">
          {current.day}
          {selectedIdx === todayIdx && (
            <span className="ml-2 rounded bg-[#e8f8f1] px-2 py-0.5 text-[11px] font-bold text-[#1BA672]">
              TODAY
            </span>
          )}
        </h2>
        {current.special && (
          <span className="rounded bg-[#fff5eb] px-2.5 py-1 text-[11.5px] font-bold text-[#fc8019]">
            {current.special}
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#e9e9eb] bg-white p-5">
          <div className="mb-3 flex items-center justify-between border-b border-[#e9e9eb] pb-3">
            <h3 className="flex items-center gap-2 text-[15px] font-extrabold text-[#1c1c1c]">
              <Sun className="h-4 w-4 text-[#fc8019]" />
              Lunch
            </h3>
            <span className="text-[12px] font-medium text-[#686b78]">12:00 – 2:30 PM</span>
          </div>
          <ul className="divide-y divide-[#f1f1f6]">
            {current.lunch.map((dish) => (
              <li key={dish} className="flex items-center gap-2.5 py-2.5 text-[14px] text-[#1c1c1c]">
                <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-[#1BA672]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1BA672]" />
                </span>
                {dish}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#e9e9eb] bg-white p-5">
          <div className="mb-3 flex items-center justify-between border-b border-[#e9e9eb] pb-3">
            <h3 className="flex items-center gap-2 text-[15px] font-extrabold text-[#1c1c1c]">
              <Moon className="h-4 w-4 text-[#686b78]" />
              Dinner
            </h3>
            <span className="text-[12px] font-medium text-[#686b78]">7:30 – 9:15 PM</span>
          </div>
          <ul className="divide-y divide-[#f1f1f6]">
            {current.dinner.map((dish) => (
              <li key={dish} className="flex items-center gap-2.5 py-2.5 text-[14px] text-[#1c1c1c]">
                <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-[#1BA672]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1BA672]" />
                </span>
                {dish}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 hidden overflow-hidden rounded-xl border border-[#e9e9eb] bg-white lg:block">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#e9e9eb] bg-[#f7f7f9] text-[11px] font-extrabold uppercase tracking-wider text-[#686b78]">
            <tr>
              <th className="px-4 py-3">Day</th>
              <th className="px-4 py-3">Lunch</th>
              <th className="px-4 py-3">Dinner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9e9eb]">
            {WEEKLY_MENU.map((row, idx) => (
              <tr
                key={row.day}
                onClick={() => setSelectedIdx(idx)}
                className={`cursor-pointer transition ${
                  idx === selectedIdx ? 'bg-[#fff8f2]' : 'hover:bg-[#f7f7f9]'
                }`}
              >
                <td className="px-4 py-3 font-bold text-[#1c1c1c]">
                  {row.day}
                  {idx === todayIdx && (
                    <span className="ml-2 rounded bg-[#e8f8f1] px-1.5 py-0.5 text-[10px] font-bold text-[#1BA672]">
                      TODAY
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-[#686b78]">{row.lunch.join(', ')}</td>
                <td className="px-4 py-3 text-[#686b78]">{row.dinner.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
