import { ArrowRight, Clock, MessageSquareText, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { CartItem, MenuItem } from '../types';
import { CANTEEN_INFO } from '../data/menu';

interface CartContentProps {
  items: CartItem[];
  note: string;
  onNoteChange: (note: string) => void;
  onAdd: (item: MenuItem) => void;
  onRemove: (item: MenuItem) => void;
  onClear: () => void;
  onCheckout: () => void;
  suggestedItem?: MenuItem;
  onBrowseMenu?: () => void;
}

export function CartContent({
  items,
  note,
  onNoteChange,
  onAdd,
  onRemove,
  onClear,
  onCheckout,
  suggestedItem,
  onBrowseMenu,
}: CartContentProps) {
  const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalPrice = items.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const maxPrep = items.reduce((max, entry) => Math.max(max, entry.item.prepMinutes), 0);
  const groupedCounters = Array.from(new Set(items.map((e) => e.item.counter)));

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#f1f1f6] text-[#93959f]">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h3 className="text-[16px] font-extrabold text-[#1c1c1c]">Good food is always cooking</h3>
        <p className="mt-1 max-w-[220px] text-[13px] text-[#686b78]">
          Your cart is empty. Add something delicious from the menu.
        </p>
        {onBrowseMenu && (
          <button
            type="button"
            onClick={onBrowseMenu}
            className="mt-5 rounded-lg bg-[#fc8019] px-5 py-2.5 text-[13px] font-extrabold uppercase tracking-wide text-white transition hover:bg-[#e06d0c]"
          >
            See Menu
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#e9e9eb] px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1BA672]">
          <Clock className="h-3.5 w-3.5" />
          {maxPrep === 0 ? 'Ready now' : `Ready in ~${maxPrep}–${maxPrep + 3} mins`}
        </span>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#686b78] hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4">
        {groupedCounters.length > 1 && (
          <div className="mt-3 rounded-lg bg-[#fff5eb] px-3 py-2 text-[11.5px] font-semibold text-[#b85a06]">
            2 pickup counters:{' '}
            {groupedCounters.map((c) => CANTEEN_INFO.counters[c].label).join(' & ')}
          </div>
        )}

        <ul className="divide-y divide-[#e9e9eb]">
          {items.map(({ item, quantity }) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3.5">
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <span className="mt-1 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-[#1BA672]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1BA672]" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-[#1c1c1c]">{item.name}</p>
                  <p className="text-[11.5px] text-[#686b78]">
                    ₹{item.price} · {CANTEEN_INFO.counters[item.counter].label}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <div className="inline-flex h-7 items-center rounded border border-[#d4d5d9] bg-white text-[#1BA672]">
                  <button
                    type="button"
                    onClick={() => onRemove(item)}
                    aria-label={`Remove one ${item.name}`}
                    className="flex h-7 w-6 items-center justify-center hover:bg-[#f2fbf7]"
                  >
                    <Minus className="h-3 w-3 stroke-[2.5]" />
                  </button>
                  <span className="min-w-[18px] text-center text-[12px] font-extrabold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdd(item)}
                    aria-label={`Add another ${item.name}`}
                    className="flex h-7 w-6 items-center justify-center hover:bg-[#f2fbf7]"
                  >
                    <Plus className="h-3 w-3 stroke-[2.5]" />
                  </button>
                </div>
                <span className="w-11 text-right text-[13.5px] font-semibold tabular-nums text-[#1c1c1c]">
                  ₹{item.price * quantity}
                </span>
              </div>
            </li>
          ))}
        </ul>

        {/* Cooking Note / Instructions */}
        <div className="mb-3 mt-1">
          <label
            htmlFor="cooking-note"
            className="flex items-center gap-1.5 rounded-lg bg-[#f7f7f9] px-3 py-2 text-[#686b78] ring-1 ring-[#e9e9eb] focus-within:bg-white focus-within:ring-[#fc8019]"
          >
            <MessageSquareText className="h-3.5 w-3.5 shrink-0" />
            <input
              id="cooking-note"
              type="text"
              value={note}
              onChange={(e) => onNoteChange(e.target.value)}
              maxLength={120}
              placeholder="Add note (less spicy, extra chutney...)"
              className="w-full bg-transparent text-[12px] font-medium text-[#1c1c1c] placeholder:text-[#93959f] focus:outline-none"
            />
          </label>
        </div>

        {suggestedItem && (
          <div className="my-3 flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#fc8019]/50 bg-[#fff8f2] px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#fc8019]">
                Pair with
              </p>
              <p className="truncate text-[12.5px] font-bold text-[#1c1c1c]">
                {suggestedItem.name} · ₹{suggestedItem.price}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAdd(suggestedItem)}
              className="shrink-0 rounded border border-[#1BA672] bg-white px-2.5 py-1 text-[11px] font-extrabold uppercase text-[#1BA672] hover:bg-[#f2fbf7]"
            >
              Add
            </button>
          </div>
        )}

        {/* Bill Details */}
        <div className="border-t-2 border-dashed border-[#e9e9eb] py-3.5 text-[12.5px]">
          <p className="mb-2 font-bold text-[#1c1c1c]">Bill Details</p>
          <div className="flex justify-between text-[#686b78]">
            <span>Item Total ({totalCount})</span>
            <span className="tabular-nums">₹{totalPrice}</span>
          </div>
          <div className="mt-1 flex justify-between text-[#686b78]">
            <span>Packaging / Handling</span>
            <span className="font-semibold text-[#1BA672]">FREE</span>
          </div>
        </div>
      </div>

      <div className="border-t border-[#e9e9eb] bg-white px-4 pb-4 pt-3">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[14px] font-extrabold uppercase text-[#1c1c1c]">To Pay</span>
          <span className="text-[18px] font-extrabold tabular-nums text-[#1c1c1c]">
            ₹{totalPrice}
          </span>
        </div>
        <button
          type="button"
          onClick={onCheckout}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1BA672] px-4 py-3 text-[14px] font-extrabold uppercase tracking-wide text-white transition hover:bg-[#148a5d] active:scale-[0.99]"
        >
          Proceed to Order
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
