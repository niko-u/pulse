export interface CryptoAsset {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  sparkline_in_7d?: { price: number[] };
  market_cap_rank: number;
}

export interface StockAsset {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  isMock?: boolean;
}

export interface Holding {
  id: string;
  ticker: string;
  name: string;
  quantity: number;
  avgCost: number;
  type: 'crypto' | 'stock';
  cryptoId?: string;
}

export interface FearGreedData {
  value: string;
  value_classification: string;
  timestamp: string;
}

export interface ChartDataPoint {
  timestamp: number;
  price: number;
}

export interface WatchlistItem {
  id: string;
  type: 'crypto' | 'stock';
  symbol: string;
  cryptoId?: string;
}
