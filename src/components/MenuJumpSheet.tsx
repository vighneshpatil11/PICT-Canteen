import { UtensilsCrossed, X } from 'lucide-react';
import type { MenuCategory } from '../types';

interface MenuJumpSheetProps {
  open: boolean;
  categories: MenuCategory[];
  counts: Record<string, number>;
  activeCategory: string;
  onSelect: (categoryId: string) => void;
  onClose: () => void;
}

export function MenuJumpSheet({
  open,
  categories,
  counts,
  activeCategory,
  onSelect,
  onClose,
}: MenuJumpSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Browse categories"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/45"
        onClick={onClose}
      />
      <div className="animate-sheet-up relative z-10 mb-[74px] mr-3 w-[min(300px,calc(100vw-24px))] overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e9e9eb] bg-[#1c1c1c] px-4 py-3 text-white">
          <span className="inline-flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wider">
            <UtensilsCrossed className="h-4 w-4 text-[#fc8019]" />
            Menu
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu categories"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-[60vh] divide-y divide-[#f1f1f6] overflow-y-auto py-1">
          {categories.map((cat) => {
            const count = counts[cat.id] ?? 0;
            const isActive = cat.id === activeCategory;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(cat.id);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left text-[14px] transition ${
                    isActive
                      ? 'bg-[#fff5eb] font-extrabold text-[#fc8019]'
                      : 'font-semibold text-[#1c1c1c] hover:bg-[#f7f7f9]'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      isActive ? 'bg-white text-[#fc8019]' : 'bg-[#f1f1f6] text-[#686b78]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
