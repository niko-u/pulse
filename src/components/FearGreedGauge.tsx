'use client';
import { useEffect, useState } from 'react';
import { fetchFearGreed } from '@/lib/api';
import { FearGreedData } from '@/lib/types';

function getColor(value: number): string {
  if (value <= 25) return '#ef4444';
  if (value <= 45) return '#f97316';
  if (value <= 55) return '#eab308';
  if (value <= 75) return '#84cc16';
  return '#22c55e';
}

export default function FearGreedGauge() {
  const [data, setData] = useState<FearGreedData | null>(null);

  useEffect(() => {
    fetchFearGreed().then(setData).catch(console.error);
  }, []);

  if (!data) return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">Fear & Greed Index</h3>
      <div className="h-24 flex items-center justify-center text-gray-400">Loading...</div>
    </div>
  );

  const value = parseInt(data.value);
  const color = getColor(value);
  const rotation = (value / 100) * 180 - 90;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">Fear & Greed Index</h3>
      <div className="flex flex-col items-center">
        <div className="relative w-40 h-20 overflow-hidden mb-2">
          <svg viewBox="0 0 200 100" className="w-full">
            {/* Background arc */}
            <path d="M 10 100 A 90 90 0 0 1 190 100" fill="none" stroke="#f3f4f6" strokeWidth="16" strokeLinecap="round" />
            {/* Colored arc */}
            <path d="M 10 100 A 90 90 0 0 1 190 100" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round"
              strokeDasharray={`${(value / 100) * 283} 283`} />
            {/* Needle */}
            <line x1="100" y1="100" x2="100" y2="25"
              stroke="#1f2937" strokeWidth="2" strokeLinecap="round"
              transform={`rotate(${rotation}, 100, 100)`} />
            <circle cx="100" cy="100" r="4" fill="#1f2937" />
          </svg>
        </div>
        <span className="text-3xl font-semibold" style={{ color }}>{value}</span>
        <span className="text-sm text-gray-500 mt-1">{data.value_classification}</span>
      </div>
    </div>
  );
}
