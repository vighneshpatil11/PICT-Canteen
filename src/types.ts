export type CounterId = 'basecanteen' | 'mealcanteen';

export interface MenuCategory {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  description: string;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  prepMinutes: number; // 0 means Instant
  available: boolean;
  counter: CounterId;
  description: string;
  tags?: Array<'Bestseller' | 'Jain' | 'Spicy' | 'Hot' | 'Cold' | 'Unlimited' | 'Ground Floor'>;
  aliases?: string[];
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface WeeklyMenuDay {
  day: string;
  shortDay: string;
  lunch: string[];
  dinner: string[];
  special?: string;
}

export type AppRoute = 'menu' | 'weekly' | 'login' | 'info';
