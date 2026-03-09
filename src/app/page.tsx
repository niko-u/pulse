'use client';
import Watchlist from '@/components/Watchlist';
import Portfolio from '@/components/Portfolio';
import FearGreedGauge from '@/components/FearGreedGauge';
import QuickStats from '@/components/QuickStats';
import MarketNews from '@/components/MarketNews';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center">
              <span className="text-white text-sm font-bold">P</span>
            </div>
            <h1 className="text-lg font-semibold text-gray-900">Pulse</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-gray-400">Live</span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Watchlist + Portfolio */}
          <div className="lg:col-span-2 space-y-6">
            <Watchlist />
            <Portfolio />
          </div>

          {/* Right column - Sidebar widgets */}
          <div className="space-y-6">
            <FearGreedGauge />
            <QuickStats />
            <MarketNews />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-xs text-gray-400 text-center">
            Pulse — Data from CoinGecko. Stock data is demo only. Not financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
