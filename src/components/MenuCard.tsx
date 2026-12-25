import { Clock, Heart, Minus, Plus, Star } from 'lucide-react';
import type { MenuItem } from '../types';
import { CANTEEN_INFO } from '../data/menu';

interface MenuCardProps {
  item: MenuItem;
  quantity: number;
  isFavorite?: boolean;
  onToggleFavorite?: (item: MenuItem) => void;
  onAdd: (item: MenuItem) => void;
  onRemove: (item: MenuItem) => void;
}

function VegSymbol() {
  return (
    <span
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-[#1BA672]"
      aria-label="Veg"
      title="Pure Veg"
    >
      <span className="h-2 w-2 rounded-full bg-[#1BA672]" />
    </span>
  );
}

/** Signature Swiggy/Zomato crisp white ADD button -> green stepper */
export function SwiggyAddButton({
  item,
  quantity,
  onAdd,
  onRemove,
}: Pick<MenuCardProps, 'item' | 'quantity' | 'onAdd' | 'onRemove'>) {
  if (!item.available) {
    return (
      <div className="flex h-9 w-[96px] shrink-0 items-center justify-center rounded-lg border border-[#d4d5d9] bg-[#f7f7f9] text-[11px] font-bold uppercase tracking-wide text-[#93959f]">
        Sold out
      </div>
    );
  }

  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={() => onAdd(item)}
        aria-label={`Add ${item.name}`}
        className="swiggy-add-btn flex h-9 w-[96px] shrink-0 items-center justify-center rounded-lg border border-[#d4d5d9] bg-white text-[13px] font-extrabold uppercase tracking-wide text-[#1BA672] transition hover:bg-[#f2fbf7] active:scale-95"
      >
        ADD
      </button>
    );
  }

  return (
    <div className="swiggy-add-btn flex h-9 w-[96px] shrink-0 items-center justify-between rounded-lg bg-[#1BA672] px-1 text-white">
      <button
        type="button"
        onClick={() => onRemove(item)}
        aria-label={`Remove one ${item.name}`}
        className="flex h-7 w-7 items-center justify-center rounded-md transition hover:bg-black/15"
      >
        <Minus className="h-3.5 w-3.5 stroke-[3]" />
      </button>
      <span className="min-w-[18px] text-center text-[13px] font-extrabold tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onAdd(item)}
        aria-label={`Add another ${item.name}`}
        className="flex h-7 w-7 items-center justify-center rounded-md transition hover:bg-black/15"
      >
        <Plus className="h-3.5 w-3.5 stroke-[3]" />
      </button>
    </div>
  );
}

/** Shared Swiggy/Zomato menu item row with favorite heart toggle */
export function SwiggyMenuRow(props: MenuCardProps) {
  const { item, isFavorite = false, onToggleFavorite } = props;
  const isBestseller = item.tags?.includes('Bestseller');
  const isSpicy = item.tags?.includes('Spicy');
  const isJain = item.tags?.includes('Jain');
  const prepLabel = item.prepMinutes === 0 ? 'Ready now' : `${item.prepMinutes} mins`;

  return (
    <article
      className={`flex items-start justify-between gap-4 border-b border-[#e9e9eb] py-5 last:border-b-0 ${
        item.available ? '' : 'opacity-60'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <VegSymbol />
          {isBestseller && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#ee9c00]">
              <Star className="h-3 w-3 fill-[#ee9c00] text-[#ee9c00]" />
              Bestseller
            </span>
          )}
          {isSpicy && (
            <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
              Spicy
            </span>
          )}
          {isJain && (
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-[#1BA672]">
              Jain
            </span>
          )}
        </div>

        <h3 className="text-[16px] font-bold leading-snug text-[#1c1c1c]">{item.name}</h3>

        <div className="mt-1 flex items-center gap-2.5">
          <span className="text-[15px] font-bold tabular-nums text-[#1c1c1c]">₹{item.price}</span>
          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#686b78]">
            <Clock className="h-3 w-3" />
            {prepLabel}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 max-w-xl text-[13px] leading-relaxed text-[#686b78]">
          {item.description}
        </p>

        {item.counter === 'mealcanteen' && (
          <p className="mt-1.5 text-[11px] font-semibold text-[#fc8019]">
            Pickup: {CANTEEN_INFO.counters.mealcanteen.label} (
            {CANTEEN_INFO.counters.mealcanteen.floor})
          </p>
        )}
      </div>

      {/* Right column: favorite heart + ADD stepper */}
      <div className="flex shrink-0 flex-col items-end justify-start gap-2 pt-0.5">
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(item)}
            aria-label={
              isFavorite ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`
            }
            aria-pressed={isFavorite}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#93959f] transition hover:bg-red-50 hover:text-red-500 active:scale-90"
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`}
            />
          </button>
        )}
        <SwiggyAddButton {...props} />
        {item.tags?.includes('Unlimited') && (
          <span className="w-[96px] text-center text-[10px] font-semibold text-[#686b78]">
            Unlimited
          </span>
        )}
      </div>
    </article>
  );
}
