'use client'

import { Check, AlertTriangle, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastProps {
  message: string
  type: 'success' | 'error'
  onClose: () => void
}

export function Toast({ message, type, onClose }: ToastProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border text-sm bg-bg-raised border-border-default animate-in fade-in slide-in-from-bottom-2 duration-150">
      {type === 'success' ? (
        <Check size={16} className="text-success" />
      ) : (
        <AlertTriangle size={16} className="text-error" />
      )}
      <span className={cn('text-text-primary')}>{message}</span>
      <button onClick={onClose} className="ml-2 p-1 hover:bg-bg-hover rounded transition-colors-fast">
        <X size={14} className="text-text-secondary" />
      </button>
    </div>
  )
}