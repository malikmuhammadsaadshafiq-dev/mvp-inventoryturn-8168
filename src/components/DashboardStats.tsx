'use client'

import { Package, DollarSign, Activity, AlertTriangle } from 'lucide-react'

interface Stats {
  totalSKUs: number
  totalValue: number
  lowStockCount: number
  avgTurnover: number
}

interface DashboardStatsProps {
  stats: Stats
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-bg-raised border border-border-default rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-text-secondary">Total SKUs</span>
          <Package size={16} className="text-text-tertiary" />
        </div>
        <div className="text-2xl font-semibold text-text-primary tabular-nums tracking-tight">{stats.totalSKUs}</div>
        <div className="text-xs text-text-tertiary mt-1">Active inventory items</div>
      </div>
      
      <div className="bg-bg-raised border border-border-default rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-text-secondary">Inventory Value</span>
          <DollarSign size={16} className="text-text-tertiary" />
        </div>
        <div className="text-2xl font-semibold text-text-primary tabular-nums tracking-tight">
          ${stats.totalValue.toLocaleString()}
        </div>
        <div className="text-xs text-text-tertiary mt-1">Total cost basis</div>
      </div>
      
      <div className="bg-bg-raised border border-border-default rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-text-secondary">Avg Turnover</span>
          <Activity size={16} className="text-text-tertiary" />
        </div>
        <div className="text-2xl font-semibold text-text-primary tabular-nums tracking-tight">
          {stats.avgTurnover.toFixed(1)}x
        </div>
        <div className="text-xs text-text-tertiary mt-1">Times per year</div>
      </div>
      
      <div className="bg-bg-raised border border-border-default rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-text-secondary">Low Stock Alerts</span>
          <AlertTriangle size={16} className="text-warning" />
        </div>
        <div className="text-2xl font-semibold text-warning tabular-nums tracking-tight">{stats.lowStockCount}</div>
        <div className="text-xs text-text-tertiary mt-1">Need reorder</div>
      </div>
    </div>
  )
}