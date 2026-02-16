'use client';

import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  className?: string;
}

export function StatCard({ title, value, subtitle, trend, trendValue, className }: StatCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-rose-400' : 'text-white/50';

  return (
    <div className={cn(
      'bg-white/[0.07] backdrop-blur-xl border border-white/[0.1] rounded-xl p-4',
      'hover:bg-white/[0.1] hover:border-white/[0.2] transition-all duration-150',
      className
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-white/60 mb-1">{title}</p>
          <p className="text-2xl font-semibold text-white tabular-nums">{value}</p>
        </div>
        {trend && (
          <div className={cn('flex items-center gap-1 text-[12px] font-medium', trendColor)}>
            <TrendIcon className="w-3 h-3" />
            {trendValue}
          </div>
        )}
      </div>
      {subtitle && (
        <p className="mt-2 text-[12px] text-white/50">{subtitle}</p>
      )}
    </div>
  );
}