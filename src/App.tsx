import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Clock,
  Heart,
  Info,
  MapPin,
  Search,
  ShoppingBag,
  Star,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { CANTEEN_INFO, CATEGORIES, isCanteenOpen, MENU_ITEMS } from './data/menu';
import type { AppRoute, CartItem, CounterId, MenuItem } from './types';
import { SwiggyAddButton, SwiggyMenuRow } from './components/MenuCard';
import { CartContent } from './components/CartContent';
import { MenuJumpSheet } from './components/MenuJumpSheet';
import { WeeklyMenuView } from './components/WeeklyMenuView';
import { LoginView } from './components/LoginView';
import { InfoView } from './components/InfoView';

const CART_STORAGE_KEY = 'pict_canteen_cart_v2';
const FAVORITES_STORAGE_KEY = 'pict_canteen_favorites_v1';
const NOTE_STORAGE_KEY = 'pict_canteen_note_v1';

const POPULAR_SEARCHES = ['Chai', 'Dosa', 'Maggi', 'Thali', 'Chaat', 'Cold Coffee'];

type QuickFilter = 'favorites' | 'bestseller' | 'under30' | 'instant' | 'jain';
type SortMode = 'default' | 'fastest' | 'price_asc';

interface ToastState {
  message: string;
  undo?: () => void;
}

function getRouteFromPath(pathname: string): AppRoute {
  if (pathname.startsWith('/weekly')) return 'weekly';
  if (pathname.startsWith('/login')) return 'login';
  if (pathname.startsWith('/info') || pathname.startsWith('/about') || pathname.startsWith('/contact')) {
    return 'info';
  }
  return 'menu';
}

function getPathFromRoute(route: AppRoute): string {
  switch (route) {
    case 'weekly':
      return '/weekly';
    case 'login':
      return '/login';
    case 'info':
      return '/info';
    default:
      return '/';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromPath(window.location.pathname));
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>(CATEGORIES[0].id);
  const [counterFilter, setCounterFilter] = useState<'all' | CounterId>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [quickFilters, setQuickFilters] = useState<Set<QuickFilter>>(new Set());
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [menuJumpOpen, setMenuJumpOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [cookingNote, setCookingNote] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTE_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartQuantities));
    } catch {
      // ignore
    }
  }, [cartQuantities]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTE_STORAGE_KEY, cookingNote);
    } catch {
      // ignore
    }
  }, [cookingNote]);

  const showToast = (message: string, undo?: () => void) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undo });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    const onPopState = () => setRoute(getRouteFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keyboard shortcuts: "/" focuses desktop search, Escape closes sheets
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileCartOpen(false);
        setMenuJumpOpen(false);
        return;
      }
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        window.innerWidth >= 1024
      ) {
        e.preventDefault();
        if (route !== 'menu') {
          window.history.pushState({}, '', '/');
          setRoute('menu');
        }
        desktopSearchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route]);

  useEffect(() => {
    const titles: Record<AppRoute, string> = {
      menu: 'PICT Canteen — Order Online',
      weekly: 'Weekly Menu — PICT Canteen',
      login: 'Login — PICT Canteen',
      info: 'Hours & Counters — PICT Canteen',
    };
    document.title = titles[route];
  }, [route]);

  const navigate = (nextRoute: AppRoute, e?: React.MouseEvent) => {
    if (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
    }
    const nextPath = getPathFromRoute(nextRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    setMobileCartOpen(false);
    setMenuJumpOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleQuickFilter = (filter: QuickFilter) => {
    setQuickFilters((prev) => {
      const next = new Set(prev);
      if (next.has(filter)) next.delete(filter);
      else next.add(filter);
      return next;
    });
  };

  const toggleCategoryCollapse = (catId: string) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const addToCart = (item: MenuItem) => {
    if (!item.available) return;
    setCartQuantities((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] ?? 0) + 1,
    }));
    showToast(`Added ${item.name} · ₹${item.price}`);
  };

  const removeFromCart = (item: MenuItem) => {
    setCartQuantities((prev) => {
      const current = prev[item.id] ?? 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[item.id];
        return next;
      }
      return { ...prev, [item.id]: current - 1 };
    });
  };

  const clearCart = () => {
    const snapshot = { ...cartQuantities };
    setCartQuantities({});
    showToast('Cart cleared', () => setCartQuantities(snapshot));
  };

  const toggleFavorite = (item: MenuItem) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(item.id);
      showToast(exists ? `Removed ${item.name} from favorites` : `Saved ${item.name} to favorites`);
      return exists ? prev.filter((id) => id !== item.id) : [...prev, item.id];
    });
  };

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const cartItems: CartItem[] = useMemo(() => {
    return Object.entries(cartQuantities)
      .map(([id, quantity]) => {
        const item = MENU_ITEMS.find((m) => m.id === id);
        return item && quantity > 0 ? { item, quantity } : null;
      })
      .filter((entry): entry is CartItem => entry !== null);
  }, [cartQuantities]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cartItems]
  );

  const suggestedItem = useMemo(() => {
    if (cartItems.length === 0) return undefined;
    const inCart = new Set(cartItems.map((e) => e.item.id));
    const latest = cartItems[cartItems.length - 1].item;

    const pairingMap: Record<string, string[]> = {
      // Specific dishes first
      'pav-bhaji': ['jodi-extra-pav', 'single-pav', 'nimboo-sarbat'],
      'cheese-pav-bhaji': ['jodi-extra-pav', 'single-pav', 'nimboo-sarbat'],
      'misal-pav': ['jodi-extra-pav', 'single-pav', 'nimboo-sarbat'],
      'veg-thali-unlimited': ['single-chapati', 'nimboo-sarbat'],
      'spl-mini-thali': ['single-chapati', 'nimboo-sarbat'],
      'chapati-bhaji': ['single-chapati', 'dal-rice', 'nimboo-sarbat'],
      'paneer-bhaji-chapati': ['single-chapati', 'nimboo-sarbat'],
      'dal-khichadi': ['sabji-dal', 'nimboo-sarbat'],
      'tawa-pulav': ['sabji-dal', 'nimboo-sarbat'],
    };

    const categoryMap: Record<string, string[]> = {
      breakfast: ['single-wada', 'coffee', 'tea'],
      dosa: ['coffee', 'medu-wada-sambar', 'single-idli'],
      snacks: ['special-tea', 'nimboo-sarbat', 'jodi-extra-pav'],
      chaat: ['nimboo-sarbat', 'cold-coffee', 'pani-puri'],
      sandwiches: ['cold-coffee', 'maggi-plain', 'nimboo-sarbat'],
      maggi: ['cold-coffee', 'bread-butter-toast', 'coffee'],
      meals: ['single-chapati', 'sabji-dal', 'nimboo-sarbat'],
      beverages: ['wada-pav', 'samosa-1', 'bread-pattice'],
    };

    const candidates = pairingMap[latest.id] ?? categoryMap[latest.categoryId] ?? ['wada-pav', 'cold-coffee'];
    const pickId = candidates.find((id) => !inCart.has(id));
    return MENU_ITEMS.find((m) => m.id === pickId && m.available);
  }, [cartItems]);

  const normalizedQuery = search.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      if (counterFilter !== 'all' && item.counter !== counterFilter) return false;
      if (quickFilters.has('favorites') && !favoriteSet.has(item.id)) return false;
      if (quickFilters.has('instant') && item.prepMinutes !== 0) return false;
      if (quickFilters.has('under30') && item.price > 30) return false;
      if (quickFilters.has('bestseller') && !item.tags?.includes('Bestseller')) return false;
      if (quickFilters.has('jain') && !item.tags?.includes('Jain')) return false;

      if (!normalizedQuery) return true;
      const haystack = [item.name, item.description, ...(item.aliases ?? []), ...(item.tags ?? [])]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [counterFilter, favoriteSet, quickFilters, normalizedQuery]);

  const groupedCategories = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = filteredItems
        .filter((i) => i.categoryId === cat.id)
        .sort((a, b) => {
          const availDiff = Number(b.available) - Number(a.available);
          if (availDiff !== 0) return availDiff;
          if (sortMode === 'fastest') return a.prepMinutes - b.prepMinutes || a.price - b.price;
          if (sortMode === 'price_asc') return a.price - b.price;
          return 0;
        });
      return { category: cat, items };
    }).filter((group) => group.items.length > 0);
  }, [filteredItems, sortMode]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    groupedCategories.forEach(({ category, items }) => {
      counts[category.id] = items.length;
    });
    return counts;
  }, [groupedCategories]);

  const bestsellerRail = useMemo(() => {
    const favItems = MENU_ITEMS.filter((i) => favoriteSet.has(i.id) && i.available);
    if (favItems.length >= 2) return favItems;
    return MENU_ITEMS.filter((i) => i.available && i.tags?.includes('Bestseller')).slice(0, 8);
  }, [favoriteSet]);

  const railTitle = favoriteIds.length >= 2 ? 'Your Favorites' : 'Top Picks';

  useEffect(() => {
    if (route !== 'menu' || normalizedQuery) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveCategory(visible[0].target.id.replace('cat-', ''));
        }
      },
      { rootMargin: '-120px 0px -65% 0px', threshold: 0.05 }
    );

    groupedCategories.forEach(({ category }) => {
      const el = document.getElementById(`cat-${category.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [route, groupedCategories, normalizedQuery]);

  const scrollToCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      next.delete(categoryId);
      return next;
    });
    const el = document.getElementById(`cat-${categoryId}`);
    if (el) {
      const offset = window.innerWidth >= 1024 ? 88 : 116;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const allCollapsed =
    groupedCategories.length > 0 &&
    groupedCategories.every(({ category }) => collapsedCategories.has(category.id));

  const toggleAllCollapsed = () => {
    if (allCollapsed) {
      setCollapsedCategories(new Set());
    } else {
      setCollapsedCategories(new Set(groupedCategories.map(({ category }) => category.id)));
    }
  };

  const open = isCanteenOpen();
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    counterFilter !== 'all' ||
    quickFilters.size > 0 ||
    sortMode !== 'default';

  const clearAllFilters = () => {
    setSearch('');
    setCounterFilter('all');
    setQuickFilters(new Set());
    setSortMode('default');
  };

  return (
    <div className="min-h-screen bg-white text-[#1c1c1c]">
      {/* ================= DESKTOP TOP BAR (lg+) ================= */}
      <header className="sticky top-0 z-40 hidden border-b border-[#e9e9eb] bg-white shadow-[0_2px_12px_rgba(40,44,63,0.04)] lg:block">
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-6">
            <a
              href="/"
              onClick={(e) => navigate('menu', e)}
              className="flex shrink-0 items-center gap-2.5"
            >
              <img
                src={CANTEEN_INFO.logoUrl}
                alt="PICT Logo"
                className="h-10 w-10 rounded-xl border border-[#e9e9eb] object-cover"
              />
              <div className="leading-tight">
                <span className="font-display block text-[17px] font-extrabold text-[#1c1c1c]">
                  {CANTEEN_INFO.name}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-medium text-[#686b78]">
                  <MapPin className="h-3 w-3 text-[#fc8019]" />
                  Dhankawadi Campus
                </span>
              </div>
            </a>

            <div className="flex items-center gap-1 rounded-lg bg-[#f1f1f6] p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'basecanteen', label: 'Main Canteen' },
                  { id: 'mealcanteen', label: 'Meal Counter' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setCounterFilter(opt.id);
                    if (route !== 'menu') navigate('menu');
                  }}
                  className={`rounded-md px-3 py-1.5 text-[12px] font-bold transition ${
                    counterFilter === opt.id
                      ? 'bg-white text-[#fc8019] shadow-xs'
                      : 'text-[#686b78] hover:text-[#1c1c1c]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-1 items-center justify-end gap-5">
            <div className="relative w-full max-w-[300px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686b78]" />
              <input
                ref={desktopSearchRef}
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (route !== 'menu') navigate('menu');
                }}
                placeholder="Search dishes... (press /)"
                aria-label="Search menu items"
                className="h-10 w-full rounded-lg border border-[#e9e9eb] bg-[#f7f7f9] pl-10 pr-8 text-[13px] font-medium text-[#1c1c1c] placeholder:text-[#93959f] focus:border-[#fc8019] focus:bg-white focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#93959f] hover:text-[#1c1c1c]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <nav aria-label="Primary" className="flex items-center gap-5 text-[14px] font-semibold">
              <a
                href="/weekly"
                onClick={(e) => navigate('weekly', e)}
                className={`flex items-center gap-1.5 transition ${
                  route === 'weekly' ? 'text-[#fc8019]' : 'text-[#3d4152] hover:text-[#fc8019]'
                }`}
              >
                <CalendarDays className="h-4 w-4" />
                Weekly
              </a>
              <a
                href="/info"
                onClick={(e) => navigate('info', e)}
                className={`flex items-center gap-1.5 transition ${
                  route === 'info' ? 'text-[#fc8019]' : 'text-[#3d4152] hover:text-[#fc8019]'
                }`}
              >
                <Info className="h-4 w-4" />
                Hours
              </a>
              <a
                href="/login"
                onClick={(e) => navigate('login', e)}
                className={`flex items-center gap-1.5 transition ${
                  route === 'login' ? 'text-[#fc8019]' : 'text-[#3d4152] hover:text-[#fc8019]'
                }`}
              >
                <User className="h-4 w-4" />
                Sign In
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* ================= MOBILE HEADER (<lg) ================= */}
      <header className="sticky top-0 z-40 border-b border-[#e9e9eb] bg-white lg:hidden">
        <div className="px-4 pb-2.5 pt-2.5">
          <div className="flex items-center justify-between gap-3">
            <a
              href="/"
              onClick={(e) => navigate('menu', e)}
              className="flex min-w-0 items-center gap-2"
            >
              <MapPin className="h-5 w-5 shrink-0 text-[#fc8019]" />
              <div className="min-w-0 leading-tight">
                <span className="font-display block truncate text-[16px] font-extrabold text-[#1c1c1c]">
                  {CANTEEN_INFO.name}
                </span>
                <span className="block truncate text-[11px] font-medium text-[#686b78]">
                  {open ? `Open · till ${CANTEEN_INFO.closeTime}` : `Closed · opens ${CANTEEN_INFO.openTime}`}
                </span>
              </div>
            </a>

            <a
              href="/info"
              onClick={(e) => navigate('info', e)}
              aria-label="Hours and counters"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e9e9eb] text-[#3d4152]"
            >
              <Info className="h-4 w-4" />
            </a>
          </div>

          {route === 'menu' && (
            <div className="relative mt-2.5">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for dosa, chai, maggi..."
                aria-label="Search menu items"
                className="h-11 w-full rounded-xl border border-[#d4d5d9] bg-white pl-4 pr-10 text-[14px] font-medium text-[#1c1c1c] placeholder:text-[#93959f] focus:border-[#fc8019] focus:outline-none"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#686b78]"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686b78]" />
              )}
            </div>
          )}
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main>
        {route === 'weekly' && <WeeklyMenuView />}
        {route === 'login' && <LoginView onBack={() => navigate('menu')} cartCount={cartCount} />}
        {route === 'info' && <InfoView />}

        {route === 'menu' && (
          <div className="mx-auto max-w-[1320px] pb-40 lg:grid lg:grid-cols-[210px_minmax(0,1fr)_340px] lg:gap-7 lg:px-6 lg:pb-16 lg:pt-6">
            {/* LEFT SIDEBAR: Desktop Menu Index */}
            <aside className="hidden lg:block">
              <div className="sticky top-[92px] border-r border-[#e9e9eb] pr-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#93959f]">
                    Categories
                  </p>
                  <button
                    type="button"
                    onClick={toggleAllCollapsed}
                    className="text-[10.5px] font-bold text-[#fc8019] hover:underline"
                  >
                    {allCollapsed ? 'Expand all' : 'Collapse all'}
                  </button>
                </div>
                <nav aria-label="Menu categories" className="space-y-0.5">
                  {CATEGORIES.map((cat) => {
                    const count = categoryCounts[cat.id] ?? 0;
                    const isActive = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => scrollToCategory(cat.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition ${
                          isActive
                            ? 'bg-[#fff5eb] font-bold text-[#fc8019]'
                            : 'font-medium text-[#3d4152] hover:bg-[#f7f7f9]'
                        } ${count === 0 ? 'opacity-40' : ''}`}
                      >
                        <span className="truncate">{cat.shortName}</span>
                        <span className="text-[11px] font-semibold tabular-nums opacity-70">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* CENTER: Restaurant Header + Filters + Accordions */}
            <div className="min-w-0">
              {/* Restaurant Summary Card */}
              <div className="px-4 pt-4 lg:px-0 lg:pt-0">
                <div className="rounded-2xl border border-[#e9e9eb] bg-white p-4 shadow-[0_6px_24px_rgba(40,44,63,0.06)] sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h1 className="font-display text-[22px] font-extrabold text-[#1c1c1c] sm:text-[26px]">
                        {CANTEEN_INFO.name}
                      </h1>
                      <p className="mt-0.5 text-[13px] text-[#686b78]">
                        South Indian, Chaat, Snacks, Thalis, Beverages
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-[#3d4152]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#fc8019]" />
                          {CANTEEN_INFO.openTime} – {CANTEEN_INFO.closeTime}
                        </span>
                        <span className="text-[#d4d5d9]">|</span>
                        <span>Managed by {CANTEEN_INFO.operator}</span>
                      </p>
                    </div>

                    <div className="shrink-0 rounded-xl border border-[#e9e9eb] px-3 py-2 text-center">
                      <span
                        className={`flex items-center justify-center gap-1 text-[12px] font-extrabold ${
                          open ? 'text-[#1BA672]' : 'text-red-600'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${open ? 'bg-[#1BA672]' : 'bg-red-600'}`}
                        />
                        {open ? 'OPEN' : 'CLOSED'}
                      </span>
                      <span className="mt-1 block border-t border-[#e9e9eb] pt-1 text-[10px] font-bold text-[#686b78]">
                        PURE VEG
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Filters + Sort Strip */}
              <div className="flex items-center justify-between gap-2 px-4 py-4 lg:px-0">
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                  {(
                    [
                      { id: 'bestseller', label: 'Bestseller' },
                      { id: 'under30', label: 'Under ₹30' },
                      { id: 'instant', label: 'Ready now' },
                      { id: 'jain', label: 'Jain' },
                      ...(favoriteIds.length > 0
                        ? ([{ id: 'favorites', label: `Favorites (${favoriteIds.length})` }] as const)
                        : []),
                    ] as const
                  ).map((chip) => {
                    const active = quickFilters.has(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => toggleQuickFilter(chip.id)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition ${
                          active
                            ? 'border-[#1c1c1c] bg-[#1c1c1c] text-white'
                            : 'border-[#d4d5d9] bg-white text-[#3d4152] hover:border-[#1c1c1c]'
                        }`}
                      >
                        {chip.id === 'bestseller' && (
                          <Star
                            className={`h-3 w-3 ${
                              active ? 'fill-[#ee9c00] text-[#ee9c00]' : 'text-[#ee9c00]'
                            }`}
                          />
                        )}
                        {chip.id === 'favorites' && (
                          <Heart
                            className={`h-3 w-3 ${
                              active ? 'fill-red-400 text-red-400' : 'fill-red-500 text-red-500'
                            }`}
                          />
                        )}
                        {chip.label}
                      </button>
                    );
                  })}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="shrink-0 px-2 text-[12px] font-bold text-[#fc8019]"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Sort selector */}
                <select
                  aria-label="Sort menu items"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="shrink-0 rounded-full border border-[#d4d5d9] bg-white px-2.5 py-1.5 text-[12px] font-bold text-[#1c1c1c] focus:border-[#fc8019] focus:outline-none"
                >
                  <option value="default">Sort: Default</option>
                  <option value="fastest">Fastest first</option>
                  <option value="price_asc">Price: Low–High</option>
                </select>
              </div>

              {/* Quick Picks / Your Favorites Rail */}
              {!hasActiveFilters && (
                <section className="mb-2 border-b-[10px] border-[#f1f1f6] px-4 pb-5 lg:mb-4 lg:border-b lg:border-[#e9e9eb] lg:px-0">
                  <h2 className="font-display mb-3 text-[17px] font-extrabold text-[#1c1c1c]">
                    {railTitle}
                  </h2>
                  <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
                    {bestsellerRail.map((item) => (
                      <div
                        key={item.id}
                        className="flex w-[168px] shrink-0 flex-col justify-between rounded-xl border border-[#e9e9eb] bg-[#fffaf5] p-3.5"
                      >
                        <div>
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#ee9c00]">
                            {favoriteSet.has(item.id) ? (
                              <>
                                <Heart className="h-3 w-3 fill-red-500 text-red-500" />
                                <span className="text-red-500">Saved</span>
                              </>
                            ) : (
                              <>
                                <Star className="h-3 w-3 fill-[#ee9c00] text-[#ee9c00]" />
                                Bestseller
                              </>
                            )}
                          </span>
                          <p className="mt-1.5 line-clamp-2 text-[14px] font-bold leading-snug text-[#1c1c1c]">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-[#686b78]">
                            {item.prepMinutes === 0 ? 'Ready now' : `${item.prepMinutes} mins`}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[14px] font-extrabold tabular-nums">
                            ₹{item.price}
                          </span>
                          <div className="origin-right scale-[0.82]">
                            <SwiggyAddButton
                              item={item}
                              quantity={cartQuantities[item.id] ?? 0}
                              onAdd={addToCart}
                              onRemove={removeFromCart}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Search count bar */}
              {normalizedQuery && (
                <div className="px-4 pb-3 text-[13px] font-medium text-[#686b78] lg:px-0">
                  Showing <strong className="text-[#1c1c1c]">{filteredItems.length}</strong> dishes
                  matching <strong className="text-[#1c1c1c]">“{search}”</strong>
                </div>
              )}

              {/* Empty state with popular search chips */}
              {groupedCategories.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="text-[16px] font-extrabold text-[#1c1c1c]">No dishes found</p>
                  <p className="mt-1 text-[13px] text-[#686b78]">
                    Try one of these popular campus searches:
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {POPULAR_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setQuickFilters(new Set());
                          setCounterFilter('all');
                          setSearch(term);
                        }}
                        className="rounded-full border border-[#d4d5d9] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#3d4152] hover:border-[#fc8019] hover:text-[#fc8019]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-5 rounded-lg bg-[#fc8019] px-5 py-2.5 text-[13px] font-extrabold uppercase text-white"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div>
                  {groupedCategories.map(({ category, items }) => {
                    const isCollapsed = collapsedCategories.has(category.id);
                    return (
                      <section
                        key={category.id}
                        id={`cat-${category.id}`}
                        className="scroll-mt-24 border-b-[12px] border-[#f1f1f6] px-4 lg:border-b-[10px] lg:px-0"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCategoryCollapse(category.id)}
                          aria-expanded={!isCollapsed}
                          className="flex w-full items-center justify-between py-4 text-left"
                        >
                          <h2 className="font-display text-[17px] font-extrabold text-[#1c1c1c] sm:text-[18px]">
                            {category.name} ({items.length})
                          </h2>
                          <ChevronDown
                            className={`h-5 w-5 text-[#3d4152] transition-transform ${
                              isCollapsed ? '' : 'rotate-180'
                            }`}
                          />
                        </button>

                        {!isCollapsed && (
                          <div className="pb-2">
                            {items.map((item) => (
                              <SwiggyMenuRow
                                key={item.id}
                                item={item}
                                quantity={cartQuantities[item.id] ?? 0}
                                isFavorite={favoriteSet.has(item.id)}
                                onToggleFavorite={toggleFavorite}
                                onAdd={addToCart}
                                onRemove={removeFromCart}
                              />
                            ))}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT SIDEBAR: Persistent Desktop Cart */}
            <aside className="hidden lg:block">
              <div className="sticky top-[92px] flex max-h-[calc(100vh-116px)] flex-col overflow-hidden rounded-xl border border-[#e9e9eb] bg-white shadow-[0_6px_24px_rgba(40,44,63,0.06)]">
                <div className="flex items-center justify-between border-b border-[#e9e9eb] bg-[#fafafa] px-4 py-3.5">
                  <h2 className="font-display text-[16px] font-extrabold text-[#1c1c1c]">
                    Cart
                  </h2>
                  {cartCount > 0 && (
                    <span className="rounded bg-[#e8f8f1] px-2 py-0.5 text-[11px] font-extrabold text-[#1BA672] tabular-nums">
                      {cartCount} {cartCount === 1 ? 'ITEM' : 'ITEMS'}
                    </span>
                  )}
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <CartContent
                    items={cartItems}
                    note={cookingNote}
                    onNoteChange={setCookingNote}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    onClear={clearCart}
                    onCheckout={() => navigate('login')}
                    suggestedItem={suggestedItem}
                  />
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* ================= DESKTOP FOOTER ================= */}
      <footer className="hidden border-t border-[#e9e9eb] bg-[#f7f7f9] lg:block">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-6 text-[12px] text-[#686b78]">
          <p>
            <strong className="font-bold text-[#1c1c1c]">{CANTEEN_INFO.subtitle}</strong> · Managed
            by {CANTEEN_INFO.operator}
          </p>
          <p>
            {CANTEEN_INFO.location} · Open daily {CANTEEN_INFO.openTime} – {CANTEEN_INFO.closeTime}
          </p>
        </div>
      </footer>

      {/* ================= MOBILE FLOATING MENU JUMP BUTTON (signature Swiggy/Zomato UX) ================= */}
      {route === 'menu' && !mobileCartOpen && !menuJumpOpen && groupedCategories.length > 0 && (
        <button
          type="button"
          onClick={() => setMenuJumpOpen(true)}
          className={`fixed right-4 z-40 inline-flex items-center gap-1.5 rounded-full bg-[#1c1c1c] px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-wider text-white shadow-[0_8px_20px_rgba(0,0,0,0.28)] active:scale-95 lg:hidden ${
            cartCount > 0 ? 'bottom-[138px]' : 'bottom-[74px]'
          }`}
        >
          <UtensilsCrossed className="h-3.5 w-3.5 text-[#fc8019]" />
          Menu
        </button>
      )}

      {/* ================= MOBILE GREEN FLOATING CART BAR ================= */}
      {route === 'menu' && cartCount > 0 && !mobileCartOpen && (
        <div className="fixed inset-x-0 bottom-[68px] z-40 px-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="flex w-full items-center justify-between rounded-xl bg-[#1BA672] px-4 py-3.5 text-white shadow-[0_10px_24px_rgba(27,166,114,0.38)] active:scale-[0.99]"
          >
            <div className="text-left leading-tight">
              <span className="block text-[13px] font-extrabold uppercase tracking-wide">
                {cartCount} {cartCount === 1 ? 'Item' : 'Items'} | ₹{cartTotal}
              </span>
              <span className="block text-[10.5px] font-medium text-white/85">
                Pickup at PICT Canteen
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wide">
              View Cart
              <ShoppingBag className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {/* ================= MOBILE BOTTOM NAV (<lg ONLY) ================= */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#e9e9eb] bg-white lg:hidden"
      >
        <div className="grid grid-cols-4 px-2 pt-1.5">
          <a
            href="/"
            onClick={(e) => navigate('menu', e)}
            className={`flex flex-col items-center gap-0.5 py-1 text-[10.5px] font-bold ${
              route === 'menu' && !mobileCartOpen ? 'text-[#fc8019]' : 'text-[#686b78]'
            }`}
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span>Menu</span>
          </a>

          <a
            href="/weekly"
            onClick={(e) => navigate('weekly', e)}
            className={`flex flex-col items-center gap-0.5 py-1 text-[10.5px] font-bold ${
              route === 'weekly' && !mobileCartOpen ? 'text-[#fc8019]' : 'text-[#686b78]'
            }`}
          >
            <CalendarDays className="h-5 w-5" />
            <span>Weekly</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className={`relative flex flex-col items-center gap-0.5 py-1 text-[10.5px] font-bold ${
              mobileCartOpen ? 'text-[#fc8019]' : 'text-[#686b78]'
            }`}
          >
            <span className="relative">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1BA672] px-1 text-[10px] font-extrabold text-white tabular-nums">
                  {cartCount}
                </span>
              )}
            </span>
            <span>Cart</span>
          </button>

          <a
            href="/login"
            onClick={(e) => navigate('login', e)}
            className={`flex flex-col items-center gap-0.5 py-1 text-[10.5px] font-bold ${
              route === 'login' && !mobileCartOpen ? 'text-[#fc8019]' : 'text-[#686b78]'
            }`}
          >
            <User className="h-5 w-5" />
            <span>Account</span>
          </a>
        </div>
      </nav>

      {/* ================= MOBILE MENU JUMP SHEET ================= */}
      <MenuJumpSheet
        open={menuJumpOpen}
        categories={groupedCategories.map((g) => g.category)}
        counts={categoryCounts}
        activeCategory={activeCategory}
        onSelect={scrollToCategory}
        onClose={() => setMenuJumpOpen(false)}
      />

      {/* ================= MOBILE CART BOTTOM SHEET (<lg ONLY) ================= */}
      {mobileCartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Your Cart"
        >
          <div
            className="animate-fade-in fixed inset-0 bg-black/45"
            onClick={() => setMobileCartOpen(false)}
          />
          <div className="animate-sheet-up relative z-10 flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e9e9eb] px-4 py-3.5">
              <h2 className="font-display text-[17px] font-extrabold text-[#1c1c1c]">Your Cart</h2>
              <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                aria-label="Close cart"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f1f6] text-[#3d4152]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pb-safe">
              <CartContent
                items={cartItems}
                note={cookingNote}
                onNoteChange={setCookingNote}
                onAdd={addToCart}
                onRemove={removeFromCart}
                onClear={clearCart}
                onCheckout={() => navigate('login')}
                suggestedItem={suggestedItem}
                onBrowseMenu={() => {
                  setMobileCartOpen(false);
                  navigate('menu');
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= TOAST FEEDBACK (with Undo) ================= */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-in fixed bottom-[192px] left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#1c1c1c] px-4 py-2 text-[12.5px] font-semibold text-white shadow-lg lg:bottom-6"
        >
          <span className="whitespace-nowrap">{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="font-extrabold uppercase text-[#fc8019] hover:underline"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
