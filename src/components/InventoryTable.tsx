'use client'

import { Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InventoryItem {
  id: string
  sku: string
  name: string
  category: string
  currentStock: number
  salesVelocity: number
  leadTime: number
  reorderPoint: number
  daysRemaining: number
  turnoverRate: number
  lastUpdated: string
  status: 'healthy' | 'low' | 'critical' | 'overstock'
}

interface InventoryTableProps {
  items: InventoryItem[]
  onDelete: (id: string) => void
  deletingIds: string[]
}

export function InventoryTable({ items, onDelete, deletingIds }: InventoryTableProps) {
  if (items.length === 0) return null
  
  return (
    <div className="bg-bg-raised border border-border-default rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border-default bg-bg-base">
            <th className="text-left px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">SKU</th>
            <th className="text-left px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Product</th>
            <th className="text-left px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Category</th>
            <th className="text-right px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Stock</th>
            <th className="text-right px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Velocity</th>
            <th className="text-right px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Days Left</th>
            <th className="text-right px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Turnover</th>
            <th className="text-center px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Status</th>
            <th className="text-right px-4 py-2.5 font-medium text-text-secondary text-xs uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default">
          {items.map((item) => (
            <tr 
              key={item.id} 
              className={cn(
                'hover:bg-bg-hover transition-all duration-150 group',
                deletingIds.includes(item.id) && 'opacity-0'
              )}
            >
              <td className="px-4 py-2.5 font-mono text-text-secondary text-xs">{item.sku}</td>
              <td className="px-4 py-2.5 text-text-primary font-medium">{item.name}</td>
              <td className="px-4 py-2.5 text-text-secondary">{item.category}</td>
              <td className="px-4 py-2.5 text-right tabular-nums text-text-primary">{item.currentStock}</td>
              <td className="px-4 py-2.5 text-right tabular-nums text-text-secondary">{item.salesVelocity}/day</td>
              <td className="px-4 py-2.5 text-right tabular-nums">
                <span className={cn(
                  item.daysRemaining <= item.leadTime ? 'text-error' : 
                  item.daysRemaining <= item.leadTime * 2 ? 'text-warning' : 'text-success'
                )}>
                  {item.daysRemaining}
                </span>
              </td>
              <td className="px-4 py-2.5 text-right tabular-nums text-text-secondary">{item.turnoverRate}x</td>
              <td className="px-4 py-2.5 text-center">
                <span className={cn(
                  'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                  item.status === 'critical' && 'bg-error/10 text-error',
                  item.status === 'low' && 'bg-warning/10 text-warning',
                  item.status === 'healthy' && 'bg-success/10 text-success',
                  item.status === 'overstock' && 'bg-text-tertiary/10 text-text-secondary'
                )}>
                  {item.status === 'critical' && 'Reorder Now'}
                  {item.status === 'low' && 'Low Stock'}
                  {item.status === 'healthy' && 'Good'}
                  {item.status === 'overstock' && 'Overstock'}
                </span>
              </td>
              <td className="px-4 py-2.5 text-right">
                <button 
                  onClick={() => onDelete(item.id)}
                  className="p-1.5 text-text-tertiary hover:text-error hover:bg-error/10 rounded transition-colors-fast opacity-0 group-hover:opacity-100 focus:opacity-100"
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}