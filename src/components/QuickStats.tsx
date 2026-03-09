'use client';
import { useEffect, useState } from 'react';
import { fetchGlobalData, fetchTrending } from '@/lib/api';
import { formatCompact, formatPercent } from '@/lib/utils';

export default function QuickStats() {
  const [global, setGlobal] = useState<any>(null);
  const [trending, setTrending] = useState<any[]>([]);

  useEffect(() => {
    fetchGlobalData().then(setGlobal).catch(console.error);
    fetchTrending().then(setTrending).catch(console.error);
  }, []);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">Market Stats</h3>
      {global ? (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total Market Cap</span>
            <span className="text-sm font-semibold text-gray-900">{formatCompact(global.total_market_cap)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">24h Change</span>
            <span className={`text-sm font-semibold ${global.market_cap_change_percentage_24h >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {formatPercent(global.market_cap_change_percentage_24h)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">BTC Dominance</span>
            <span className="text-sm font-semibold text-gray-900">{global.btc_dominance.toFixed(1)}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">ETH Dominance</span>
            <span className="text-sm font-semibold text-gray-900">{global.eth_dominance.toFixed(1)}%</span>
          </div>
        </div>
      ) : (
        <div className="h-20 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      )}
      {trending.length > 0 && (
        <div className="mt-5 pt-4 border-t border-gray-100">
          <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Trending</h4>
          <div className="space-y-2">
            {trending.slice(0, 5).map((coin) => (
              <div key={coin.symbol} className="flex items-center gap-2">
                <img src={coin.thumb} alt={coin.name} className="w-5 h-5 rounded-full" />
                <span className="text-sm text-gray-700">{coin.symbol}</span>
                <span className="text-xs text-gray-400">#{coin.market_cap_rank}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
