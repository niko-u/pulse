'use client';
import { useEffect, useState } from 'react';
import { fetchTrending } from '@/lib/api';

interface NewsItem {
  title: string;
  url: string;
  source: string;
  time: string;
}

export default function MarketNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Use CoinGecko trending as a proxy for "news" since free news APIs are limited
    fetchTrending()
      .then(trending => {
        const items: NewsItem[] = trending.slice(0, 7).map(coin => ({
          title: `${coin.name} (${coin.symbol}) is trending — Rank #${coin.market_cap_rank}`,
          url: `https://www.coingecko.com/en/coins/${coin.name.toLowerCase().replace(/\s+/g, '-')}`,
          source: 'CoinGecko Trending',
          time: 'Now',
        }));
        setNews(items);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-sm font-medium text-gray-500">Trending & News</h2>
      </div>
      <div className="divide-y divide-gray-50">
        {loading ? (
          <div className="px-6 py-8 text-center text-gray-400 text-sm">Loading...</div>
        ) : news.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-400 text-sm">No news available</div>
        ) : (
          news.map((item, i) => (
            <a
              key={i}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-6 py-3 hover:bg-gray-50 transition-colors"
            >
              <div className="text-sm text-gray-800 leading-snug">{item.title}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-400">{item.source}</span>
                <span className="text-xs text-gray-300">·</span>
                <span className="text-xs text-gray-400">{item.time}</span>
              </div>
            </a>
          ))
        )}
      </div>
    </div>
  );
}
