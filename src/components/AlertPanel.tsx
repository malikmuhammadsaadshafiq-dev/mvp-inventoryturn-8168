'use client';

import { AlertTriangle, Package, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertItem {
  id: string;
  sku: string;
  name: string;
  daysRemaining: number;
  reorderPoint: number;
  severity: 'critical' | 'warning';
}

interface AlertPanelProps {
  alerts: AlertItem[];
}

export function AlertPanel({ alerts }: AlertPanelProps) {
  if (alerts.length === 0) {
    return (
      <div className="bg-white/[0.07] backdrop-blur-xl border border-white/[0.1] rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Package className="w-4 h-4 text-emerald-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">Stock Alerts</h3>
        </div>
        <p className="text-sm text-white/60">All inventory levels are healthy. No reorder actions needed.</p>
      </div>
    );
  }

  const critical = alerts.filter(a => a.severity === 'critical');
  const warning = alerts.filter(a => a.severity === 'warning');

  return (
    <div className="bg-white/[0.07] backdrop-blur-xl border border-white/[0.1] rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Reorder Alerts</h3>
            <p className="text-xs text-white/50">{alerts.length} items need attention</p>
          </div>
        </div>
        <div className="flex gap-2">
          {critical.length > 0 && (
            <span className="px-2 py-1 rounded-md bg-rose-500/20 text-rose-400 text-[11px] font-medium">
              {critical.length} Critical
            </span>
          )}
          {warning.length > 0 && (
            <span className="px-2 py-1 rounded-md bg-amber-500/20 text-amber-400 text-[11px] font-medium">
              {warning.length} Warning
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {alerts.map((alert) => (
          <div 
            key={alert.id} 
            className={cn(
              'flex items-center justify-between p-3 rounded-lg border',
              alert.severity === 'critical' 
                ? 'bg-rose-500/10 border-rose-500/20' 
                : 'bg-amber-500/10 border-amber-500/20'
            )}
          >
            <div className="flex items-center gap-3">
              <TrendingDown className={cn(
                'w-4 h-4',
                alert.severity === 'critical' ? 'text-rose-400' : 'text-amber-400'
              )} />
              <div>
                <p className="text-[13px] font-medium text-white">{alert.name}</p>
                <p className="text-[11px] text-white/50">SKU: {alert.sku}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={cn(
                'text-[13px] font-semibold tabular-nums',
                alert.severity === 'critical' ? 'text-rose-400' : 'text-amber-400'
              )}>
                {alert.daysRemaining} days left
              </p>
              <p className="text-[11px] text-white/50">Reorder at {alert.reorderPoint} units</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}