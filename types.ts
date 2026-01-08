
export enum Category {
  Food = 'Food',
  Travel = 'Travel',
  Rent = 'Rent',
  Utilities = 'Utilities',
  Entertainment = 'Entertainment',
  Health = 'Health',
  Shopping = 'Shopping',
  Other = 'Other'
}

export interface Expense {
  id: string;
  date: string;
  category: Category;
  amount: number;
  currency: string;
  note: string;
  source?: string; // e.g., 'GPay', 'PhonePe', 'Manual', 'Manual CSV'
}

export interface SummaryData {
  category: string;
  amount: number;
  percentage: number;
}

export const SUPPORTED_CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
];

export const getSymbol = (code: string) => 
  SUPPORTED_CURRENCIES.find(c => c.code === code.toUpperCase())?.symbol || code.toUpperCase();
