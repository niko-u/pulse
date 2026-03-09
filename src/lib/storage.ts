import { Holding, WatchlistItem } from './types';

const WATCHLIST_KEY = 'pulse_watchlist';
const PORTFOLIO_KEY = 'pulse_portfolio';

const DEFAULT_WATCHLIST: WatchlistItem[] = [
  { id: 'bitcoin', type: 'crypto', symbol: 'BTC', cryptoId: 'bitcoin' },
  { id: 'ethereum', type: 'crypto', symbol: 'ETH', cryptoId: 'ethereum' },
  { id: 'solana', type: 'crypto', symbol: 'SOL', cryptoId: 'solana' },
  { id: 'aapl', type: 'stock', symbol: 'AAPL' },
  { id: 'tsla', type: 'stock', symbol: 'TSLA' },
  { id: 'nvda', type: 'stock', symbol: 'NVDA' },
  { id: 'spy', type: 'stock', symbol: 'SPY' },
];

const DEFAULT_PORTFOLIO: Holding[] = [
  { id: '1', ticker: 'BTC', name: 'Bitcoin', quantity: 0.5, avgCost: 42000, type: 'crypto', cryptoId: 'bitcoin' },
  { id: '2', ticker: 'ETH', name: 'Ethereum', quantity: 4, avgCost: 2200, type: 'crypto', cryptoId: 'ethereum' },
  { id: '3', ticker: 'SOL', name: 'Solana', quantity: 50, avgCost: 95, type: 'crypto', cryptoId: 'solana' },
  { id: '4', ticker: 'AAPL', name: 'Apple Inc.', quantity: 20, avgCost: 165, type: 'stock' },
  { id: '5', ticker: 'NVDA', name: 'NVIDIA Corp.', quantity: 10, avgCost: 450, type: 'stock' },
];

export function getWatchlist(): WatchlistItem[] {
  if (typeof window === 'undefined') return DEFAULT_WATCHLIST;
  const stored = localStorage.getItem(WATCHLIST_KEY);
  if (!stored) {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(DEFAULT_WATCHLIST));
    return DEFAULT_WATCHLIST;
  }
  return JSON.parse(stored);
}

export function saveWatchlist(items: WatchlistItem[]) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items));
}

export function getPortfolio(): Holding[] {
  if (typeof window === 'undefined') return DEFAULT_PORTFOLIO;
  const stored = localStorage.getItem(PORTFOLIO_KEY);
  if (!stored) {
    localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(DEFAULT_PORTFOLIO));
    return DEFAULT_PORTFOLIO;
  }
  return JSON.parse(stored);
}

export function savePortfolio(holdings: Holding[]) {
  localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(holdings));
}
