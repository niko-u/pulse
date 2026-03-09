'use client';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export default function SparklineChart({ data, color }: { data: number[]; color: string }) {
  // Sample down to ~30 points for performance
  const step = Math.max(1, Math.floor(data.length / 30));
  const sampled = data.filter((_, i) => i % step === 0).map((price, i) => ({ i, price }));

  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={sampled}>
        <Line type="monotone" dataKey="price" stroke={color} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
