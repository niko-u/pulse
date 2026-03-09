import { CryptoAsset, FearGreedData, ChartDataPoint, StockAsset } from './types';

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

export async function fetchCryptoMarkets(ids?: string[]): Promise<CryptoAsset[]> {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: '50',
    page: '1',
    sparkline: 'true',
    price_change_percentage: '24h',
  });
  if (ids?.length) params.set('ids', ids.join(','));
  const res = await fetch(`${COINGECKO_BASE}/coins/markets?${params}`);
  if (!res.ok) throw new Error('CoinGecko API error');
  return res.json();
}

export async function fetchCryptoChart(id: string, days: number): Promise<ChartDataPoint[]> {
  const res = await fetch(`${COINGECKO_BASE}/coins/${id}/market_chart?vs_currency=usd&days=${days}`);
  if (!res.ok) throw new Error('Chart API error');
  const data = await res.json();
  return data.prices.map(([timestamp, price]: [number, number]) => ({ timestamp, price }));
}

export async function fetchFearGreed(): Promise<FearGreedData> {
  const res = await fetch('https://api.alternative.me/fng/?limit=1');
  if (!res.ok) throw new Error('Fear & Greed API error');
  const data = await res.json();
  return data.data[0];
}

export async function fetchGlobalData(): Promise<{
  total_market_cap: number;
  btc_dominance: number;
  eth_dominance: number;
  market_cap_change_percentage_24h: number;
}> {
  const res = await fetch(`${COINGECKO_BASE}/global`);
  if (!res.ok) throw new Error('Global API error');
  const data = await res.json();
  return {
    total_market_cap: data.data.total_market_cap.usd,
    btc_dominance: data.data.market_cap_percentage.btc,
    eth_dominance: data.data.market_cap_percentage.eth,
    market_cap_change_percentage_24h: data.data.market_cap_change_percentage_24h_usd,
  };
}

export async function fetchTrending(): Promise<{ name: string; symbol: string; thumb: string; market_cap_rank: number }[]> {
  const res = await fetch(`${COINGECKO_BASE}/search/trending`);
  if (!res.ok) throw new Error('Trending API error');
  const data = await res.json();
  return data.coins.map((c: any) => ({
    name: c.item.name,
    symbol: c.item.symbol,
    thumb: c.item.thumb,
    market_cap_rank: c.item.market_cap_rank,
  }));
}

// Mock stock data since Yahoo Finance requires CORS proxy / API key
const MOCK_STOCKS: Record<string, StockAsset> = {
  AAPL: { symbol: 'AAPL', name: 'Apple Inc.', price: 178.72, change: 2.15, changePercent: 1.22, isMock: true },
  TSLA: { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.48, change: -3.22, changePercent: -1.28, isMock: true },
  NVDA: { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 875.28, change: 12.45, changePercent: 1.44, isMock: true },
  SPY: { symbol: 'SPY', name: 'SPDR S&P 500', price: 512.15, change: 1.87, changePercent: 0.37, isMock: true },
  MSFT: { symbol: 'MSFT', name: 'Microsoft Corp.', price: 415.50, change: 3.20, changePercent: 0.78, isMock: true },
  GOOGL: { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 153.80, change: -0.95, changePercent: -0.61, isMock: true },
  AMZN: { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 182.30, change: 1.55, changePercent: 0.86, isMock: true },
  META: { symbol: 'META', name: 'Meta Platforms', price: 505.75, change: 8.30, changePercent: 1.67, isMock: true },
};

export function getStockData(symbol: string): StockAsset | null {
  return MOCK_STOCKS[symbol.toUpperCase()] || null;
}

export function getAllMockStocks(): StockAsset[] {
  return Object.values(MOCK_STOCKS);
}
