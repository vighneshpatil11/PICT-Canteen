import { Clock, MapPin, Store, UtensilsCrossed } from 'lucide-react';
import { CANTEEN_INFO, isCanteenOpen } from '../data/menu';

export function InfoView() {
  const open = isCanteenOpen();

  return (
    <section className="mx-auto max-w-3xl px-4 py-6 pb-28 lg:px-6 lg:py-10 lg:pb-16">
      <div className="mb-6">
        <span
          className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
            open ? 'bg-[#e8f8f1] text-[#1BA672]' : 'bg-red-50 text-red-600'
          }`}
        >
          {open ? 'Open Now' : 'Closed'} · {CANTEEN_INFO.openTime} – {CANTEEN_INFO.closeTime}
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-[#1c1c1c] sm:text-3xl">
          Hours & Counters
        </h1>
        <p className="mt-1 text-[13.5px] text-[#686b78]">
          {CANTEEN_INFO.subtitle} · Managed by {CANTEEN_INFO.operator}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#e9e9eb] bg-white p-5">
          <Clock className="mb-2.5 h-5 w-5 text-[#fc8019]" />
          <h2 className="text-[15px] font-bold text-[#1c1c1c]">Daily Hours</h2>
          <p className="mt-1 text-[13.5px] text-[#686b78]">
            {CANTEEN_INFO.openTime} – {CANTEEN_INFO.closeTime} daily
          </p>
        </div>

        <div className="rounded-xl border border-[#e9e9eb] bg-white p-5">
          <MapPin className="mb-2.5 h-5 w-5 text-[#fc8019]" />
          <h2 className="text-[15px] font-bold text-[#1c1c1c]">Location</h2>
          <p className="mt-1 text-[13.5px] text-[#686b78]">{CANTEEN_INFO.location}</p>
        </div>

        <div className="rounded-xl border border-[#e9e9eb] bg-white p-5">
          <Store className="mb-2.5 h-5 w-5 text-[#1BA672]" />
          <h2 className="text-[15px] font-bold text-[#1c1c1c]">
            {CANTEEN_INFO.counters.basecanteen.label}
          </h2>
          <p className="mt-0.5 text-[12px] font-semibold text-[#fc8019]">
            {CANTEEN_INFO.counters.basecanteen.floor}
          </p>
          <p className="mt-1 text-[13px] text-[#686b78]">{CANTEEN_INFO.counters.basecanteen.note}</p>
        </div>

        <div className="rounded-xl border border-[#e9e9eb] bg-white p-5">
          <UtensilsCrossed className="mb-2.5 h-5 w-5 text-[#1BA672]" />
          <h2 className="text-[15px] font-bold text-[#1c1c1c]">
            {CANTEEN_INFO.counters.mealcanteen.label}
          </h2>
          <p className="mt-0.5 text-[12px] font-semibold text-[#fc8019]">
            {CANTEEN_INFO.counters.mealcanteen.floor}
          </p>
          <p className="mt-1 text-[13px] text-[#686b78]">{CANTEEN_INFO.counters.mealcanteen.note}</p>
        </div>
      </div>
    </section>
  );
}
