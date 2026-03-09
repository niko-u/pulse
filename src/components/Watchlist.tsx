'use client';
import { useEffect, useState, useCallback } from 'react';
import { CryptoAsset, StockAsset } from '@/lib/types';
import { fetchCryptoMarkets, getStockData } from '@/lib/api';
import { getWatchlist, saveWatchlist } from '@/lib/storage';
import { formatCurrency, formatPercent, cn } from '@/lib/utils';
import SparklineChart from './SparklineChart';
import PriceChartModal from './PriceChartModal';

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState(getWatchlist());
  const [cryptoData, setCryptoData] = useState<CryptoAsset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<{ id: string; name: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [newTicker, setNewTicker] = useState('');

  const cryptoIds = watchlist.filter(w => w.type === 'crypto').map(w => w.cryptoId!);

  const loadData = useCallback(() => {
    if (cryptoIds.length > 0) {
      fetchCryptoMarkets(cryptoIds).then(setCryptoData).catch(console.error);
    }
  }, [cryptoIds.join(',')]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, [loadData]);

  const removeItem = (id: string) => {
    const updated = watchlist.filter(w => w.id !== id);
    setWatchlist(updated);
    saveWatchlist(updated);
  };

  const addItem = () => {
    if (!newTicker.trim()) return;
    const ticker = newTicker.trim().toUpperCase();
    const stock = getStockData(ticker);
    const newItem = stock
      ? { id: ticker.toLowerCase(), type: 'stock' as const, symbol: ticker }
      : { id: ticker.toLowerCase(), type: 'crypto' as const, symbol: ticker, cryptoId: ticker.toLowerCase() };
    const updated = [...watchlist, newItem];
    setWatchlist(updated);
    saveWatchlist(updated);
    setNewTicker('');
    setAdding(false);
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-medium text-gray-500">Watchlist</h2>
          <button onClick={() => setAdding(!adding)} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
            {adding ? 'Cancel' : '+ Add'}
          </button>
        </div>
        {adding && (
          <div className="px-6 py-3 border-b border-gray-100 flex gap-2">
            <input
              type="text"
              value={newTicker}
              onChange={e => setNewTicker(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addItem()}
              placeholder="BTC, ETH, AAPL..."
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-300"
            />
            <button onClick={addItem} className="text-sm bg-gray-900 text-white px-3 py-1.5 rounded-lg hover:bg-gray-800">Add</button>
          </div>
        )}
        <div className="divide-y divide-gray-50">
          {watchlist.map(item => {
            const crypto = cryptoData.find(c => c.id === item.cryptoId);
            const stock = item.type === 'stock' ? getStockData(item.symbol) : null;
            const price = crypto?.current_price ?? stock?.price;
            const change = crypto?.price_change_percentage_24h ?? stock?.changePercent;
            const sparkline = crypto?.sparkline_in_7d?.price;

            return (
              <div
                key={item.id}
                className="flex items-center px-6 py-3 hover:bg-gray-50 transition-colors cursor-pointer group"
                onClick={() => crypto && setSelectedAsset({ id: crypto.id, name: crypto.name })}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {crypto?.image && <img src={crypto.image} alt="" className="w-7 h-7 rounded-full" />}
                  {!crypto?.image && (
                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-500">
                      {item.symbol.slice(0, 2)}
                    </div>
                  )}
                  <div>
                    <span className="text-sm font-semibold text-gray-900">{item.symbol}</span>
                    {stock?.isMock && <span className="ml-1.5 text-[10px] text-gray-400">demo</span>}
                  </div>
                </div>
                {sparkline && (
                  <div className="w-20 mx-4 hidden sm:block">
                    <SparklineChart data={sparkline} color={change && change >= 0 ? '#10b981' : '#ef4444'} />
                  </div>
                )}
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-900">
                    {price ? formatCurrency(price, price < 1 ? 4 : 2) : '—'}
                  </div>
                  {change !== undefined && (
                    <div className={cn('text-xs font-medium', change >= 0 ? 'text-emerald-600' : 'text-red-500')}>
                      {formatPercent(change)}
                    </div>
                  )}
                </div>
                <button
                  onClick={e => { e.stopPropagation(); removeItem(item.id); }}
                  className="ml-3 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      </div>
      {selectedAsset && (
        <PriceChartModal
          assetId={selectedAsset.id}
          assetName={selectedAsset.name}
          onClose={() => setSelectedAsset(null)}
        />
      )}
    </>
  );
}
