'use client';
import { useEffect, useState, useCallback } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Holding, CryptoAsset } from '@/lib/types';
import { fetchCryptoMarkets, getStockData } from '@/lib/api';
import { getPortfolio, savePortfolio } from '@/lib/storage';
import { formatCurrency, formatPercent, cn } from '@/lib/utils';

const COLORS = ['#1f2937', '#4b5563', '#6b7280', '#9ca3af', '#d1d5db', '#374151', '#6366f1'];

export default function Portfolio() {
  const [holdings, setHoldings] = useState<Holding[]>(getPortfolio());
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ ticker: '', name: '', quantity: '', avgCost: '', type: 'crypto' as 'crypto' | 'stock' });

  const cryptoIds = holdings.filter(h => h.type === 'crypto' && h.cryptoId).map(h => h.cryptoId!);

  const loadPrices = useCallback(() => {
    if (cryptoIds.length > 0) {
      fetchCryptoMarkets(cryptoIds).then(data => {
        const p: Record<string, number> = {};
        data.forEach(c => { p[c.id] = c.current_price; });
        holdings.filter(h => h.type === 'stock').forEach(h => {
          const stock = getStockData(h.ticker);
          if (stock) p[h.ticker.toLowerCase()] = stock.price;
        });
        setPrices(p);
      }).catch(console.error);
    }
    holdings.filter(h => h.type === 'stock').forEach(h => {
      const stock = getStockData(h.ticker);
      if (stock) setPrices(prev => ({ ...prev, [h.ticker.toLowerCase()]: stock.price }));
    });
  }, [cryptoIds.join(','), holdings.length]);

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, 60000);
    return () => clearInterval(interval);
  }, [loadPrices]);

  const getCurrentPrice = (h: Holding) => prices[h.cryptoId || h.ticker.toLowerCase()] || 0;

  const totalValue = holdings.reduce((sum, h) => sum + getCurrentPrice(h) * h.quantity, 0);
  const totalCost = holdings.reduce((sum, h) => sum + h.avgCost * h.quantity, 0);
  const totalPL = totalValue - totalCost;
  const totalPLPercent = totalCost > 0 ? (totalPL / totalCost) * 100 : 0;

  const pieData = holdings.map(h => ({
    name: h.ticker,
    value: getCurrentPrice(h) * h.quantity,
  })).filter(d => d.value > 0);

  const addHolding = () => {
    if (!form.ticker || !form.quantity || !form.avgCost) return;
    const newHolding: Holding = {
      id: Date.now().toString(),
      ticker: form.ticker.toUpperCase(),
      name: form.name || form.ticker.toUpperCase(),
      quantity: parseFloat(form.quantity),
      avgCost: parseFloat(form.avgCost),
      type: form.type,
      cryptoId: form.type === 'crypto' ? form.ticker.toLowerCase() : undefined,
    };
    const updated = [...holdings, newHolding];
    setHoldings(updated);
    savePortfolio(updated);
    setForm({ ticker: '', name: '', quantity: '', avgCost: '', type: 'crypto' });
    setAdding(false);
  };

  const removeHolding = (id: string) => {
    const updated = holdings.filter(h => h.id !== id);
    setHoldings(updated);
    savePortfolio(updated);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-sm font-medium text-gray-500">Portfolio</h2>
        <button onClick={() => setAdding(!adding)} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          {adding ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {/* Summary */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-2xl font-semibold text-gray-900">{formatCurrency(totalValue)}</div>
            <div className={cn('text-sm font-medium mt-0.5', totalPL >= 0 ? 'text-emerald-600' : 'text-red-500')}>
              {formatCurrency(totalPL)} ({formatPercent(totalPLPercent)})
            </div>
          </div>
          {pieData.length > 0 && (
            <div className="w-24 h-24 -mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={25} outerRadius={40} paddingAngle={2} strokeWidth={0}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Add form */}
      {adding && (
        <div className="px-6 py-3 border-b border-gray-100 space-y-2">
          <div className="flex gap-2">
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as any })}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none">
              <option value="crypto">Crypto</option>
              <option value="stock">Stock</option>
            </select>
            <input placeholder="Ticker" value={form.ticker} onChange={e => setForm({ ...form, ticker: e.target.value })}
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-300" />
            <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-300" />
          </div>
          <div className="flex gap-2">
            <input placeholder="Quantity" type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })}
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-300" />
            <input placeholder="Avg Cost ($)" type="number" value={form.avgCost} onChange={e => setForm({ ...form, avgCost: e.target.value })}
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-300" />
            <button onClick={addHolding} className="text-sm bg-gray-900 text-white px-4 py-1.5 rounded-lg hover:bg-gray-800">Add</button>
          </div>
        </div>
      )}

      {/* Holdings list */}
      <div className="divide-y divide-gray-50">
        {holdings.map(h => {
          const currentPrice = getCurrentPrice(h);
          const value = currentPrice * h.quantity;
          const pl = (currentPrice - h.avgCost) * h.quantity;
          const plPercent = h.avgCost > 0 ? ((currentPrice - h.avgCost) / h.avgCost) * 100 : 0;
          const allocation = totalValue > 0 ? (value / totalValue) * 100 : 0;

          return (
            <div key={h.id} className="flex items-center px-6 py-3 hover:bg-gray-50 transition-colors group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">{h.ticker}</span>
                  <span className="text-xs text-gray-400">{h.quantity} units</span>
                </div>
                <div className="text-xs text-gray-400 mt-0.5">Avg {formatCurrency(h.avgCost)}</div>
              </div>
              <div className="text-right mr-3">
                <div className="text-sm font-semibold text-gray-900">{formatCurrency(value)}</div>
                <div className={cn('text-xs font-medium', pl >= 0 ? 'text-emerald-600' : 'text-red-500')}>
                  {formatCurrency(pl)} ({formatPercent(plPercent)})
                </div>
              </div>
              <div className="w-12 text-right">
                <span className="text-xs text-gray-400">{allocation.toFixed(1)}%</span>
              </div>
              <button
                onClick={() => removeHolding(h.id)}
                className="ml-3 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
