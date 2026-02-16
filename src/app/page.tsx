'use client'

import { useState, useEffect, useMemo } from 'react'
import { 
  Package, 
  TrendingUp, 
  AlertTriangle, 
  Settings, 
  Upload, 
  Download, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Activity,
  DollarSign,
  Clock,
  BarChart3,
  X,
  Check,
  Loader2,
  Sparkles,
  Plus,
  FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { askAI } from '@/lib/ai'
import { InventoryTable } from '@/components/InventoryTable'
import { DashboardStats } from '@/components/DashboardStats'
import { Toast } from '@/components/Toast'

interface InventoryItem {
  id: string
  sku: string
  name: string
  category: string
  currentStock: number
  unitCost: number
  salesVelocity: number
  leadTime: number
  reorderPoint: number
  daysRemaining: number
  turnoverRate: number
  lastUpdated: string
  status: 'healthy' | 'low' | 'critical' | 'overstock'
}

type Tab = 'inventory' | 'dashboard' | 'settings'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('inventory')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'velocity' | 'days'>('days')
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [userName, setUserName] = useState('Alex Chen')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiInsight, setAiInsight] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [deletingIds, setDeletingIds] = useState<string[]>([])
  
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: '',
    stock: '',
    velocity: '',
    leadTime: ''
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  
  const [items, setItems] = useState<InventoryItem[]>([
    {
      id: '1',
      sku: 'WBH-001',
      name: 'Wireless Bluetooth Headphones',
      category: 'Electronics',
      currentStock: 45,
      unitCost: 89.99,
      salesVelocity: 3.2,
      leadTime: 14,
      reorderPoint: 45,
      daysRemaining: 14,
      turnoverRate: 26,
      lastUpdated: '2024-03-15',
      status: 'low'
    },
    {
      id: '2',
      sku: 'OCT-2024',
      name: 'Organic Cotton T-Shirt',
      category: 'Apparel',
      currentStock: 120,
      unitCost: 24.99,
      salesVelocity: 8.5,
      leadTime: 7,
      reorderPoint: 60,
      daysRemaining: 14,
      turnoverRate: 26,
      lastUpdated: '2024-03-14',
      status: 'healthy'
    },
    {
      id: '3',
      sku: 'SSWB-500',
      name: 'Stainless Steel Water Bottle',
      category: 'Home',
      currentStock: 8,
      unitCost: 34.99,
      salesVelocity: 1.2,
      leadTime: 21,
      reorderPoint: 25,
      daysRemaining: 6,
      turnoverRate: 55,
      lastUpdated: '2024-03-13',
      status: 'critical'
    },
    {
      id: '4',
      sku: 'LED-DL-01',
      name: 'LED Desk Lamp Pro',
      category: 'Electronics',
      currentStock: 32,
      unitCost: 79.99,
      salesVelocity: 2.1,
      leadTime: 10,
      reorderPoint: 21,
      daysRemaining: 15,
      turnoverRate: 24,
      lastUpdated: '2024-03-15',
      status: 'healthy'
    },
    {
      id: '5',
      sku: 'YMP-8MM',
      name: 'Yoga Mat Premium 8mm',
      category: 'Fitness',
      currentStock: 67,
      unitCost: 49.99,
      salesVelocity: 4.5,
      leadTime: 5,
      reorderPoint: 23,
      daysRemaining: 15,
      turnoverRate: 25,
      lastUpdated: '2024-03-12',
      status: 'healthy'
    },
    {
      id: '6',
      sku: 'CCM-12OZ',
      name: 'Ceramic Coffee Mug Set',
      category: 'Home',
      currentStock: 15,
      unitCost: 18.99,
      salesVelocity: 5.8,
      leadTime: 3,
      reorderPoint: 17,
      daysRemaining: 2,
      turnoverRate: 141,
      lastUpdated: '2024-03-15',
      status: 'critical'
    },
    {
      id: '7',
      sku: 'USBC-2M',
      name: 'USB-C Charging Cable 2M',
      category: 'Electronics',
      currentStock: 200,
      unitCost: 12.99,
      salesVelocity: 15.2,
      leadTime: 2,
      reorderPoint: 30,
      daysRemaining: 13,
      turnoverRate: 28,
      lastUpdated: '2024-03-14',
      status: 'healthy'
    },
    {
      id: '8',
      sku: 'NB-A5-LN',
      name: 'Notebook A5 Lined',
      category: 'Stationery',
      currentStock: 85,
      unitCost: 8.99,
      salesVelocity: 6.3,
      leadTime: 4,
      reorderPoint: 25,
      daysRemaining: 13,
      turnoverRate: 27,
      lastUpdated: '2024-03-13',
      status: 'healthy'
    },
    {
      id: '9',
      sku: 'DOB-001',
      name: 'Bamboo Desk Organizer',
      category: 'Office',
      currentStock: 12,
      unitCost: 45.99,
      salesVelocity: 0.8,
      leadTime: 30,
      reorderPoint: 24,
      daysRemaining: 15,
      turnoverRate: 24,
      lastUpdated: '2024-03-11',
      status: 'low'
    },
    {
      id: '10',
      sku: 'PSA-001',
      name: 'Adjustable Phone Stand',
      category: 'Electronics',
      currentStock: 150,
      unitCost: 15.99,
      salesVelocity: 12.4,
      leadTime: 3,
      reorderPoint: 37,
      daysRemaining: 12,
      turnoverRate: 30,
      lastUpdated: '2024-03-15',
      status: 'healthy'
    },
    {
      id: '11',
      sku: 'LS-13-BLK',
      name: 'Laptop Sleeve 13-inch Black',
      category: 'Accessories',
      currentStock: 28,
      unitCost: 29.99,
      salesVelocity: 3.8,
      leadTime: 7,
      reorderPoint: 27,
      daysRemaining: 7,
      turnoverRate: 50,
      lastUpdated: '2024-03-14',
      status: 'low'
    },
    {
      id: '12',
      sku: 'FRB-SET',
      name: 'Fitness Resistance Bands Set',
      category: 'Fitness',
      currentStock: 95,
      unitCost: 22.99,
      salesVelocity: 7.2,
      leadTime: 5,
      reorderPoint: 36,
      daysRemaining: 13,
      turnoverRate: 28,
      lastUpdated: '2024-03-13',
      status: 'healthy'
    }
  ])

  useEffect(() => {
    const saved = localStorage.getItem('inventoryItems')
    if (saved) {
      try {
        setItems(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to parse saved items')
      }
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('inventoryItems', JSON.stringify(items))
    }
  }, [items, loading])

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const processedItems = useMemo(() => {
    return items.map(item => {
      const daysRemaining = item.salesVelocity > 0 ? Math.floor(item.currentStock / item.salesVelocity) : 999
      const reorderPoint = Math.ceil(item.salesVelocity * item.leadTime * 1.2)
      const turnoverRate = item.salesVelocity > 0 ? ((item.salesVelocity * 365) / item.currentStock) : 0
      
      let status: InventoryItem['status'] = 'healthy'
      if (daysRemaining <= item.leadTime) status = 'critical'
      else if (daysRemaining <= item.leadTime * 2) status = 'low'
      else if (daysRemaining > 180) status = 'overstock'
      
      return {
        ...item,
        daysRemaining,
        reorderPoint,
        turnoverRate: Math.round(turnoverRate * 10) / 10,
        status
      }
    })
  }, [items])

  const filteredItems = useMemo(() => {
    let filtered = processedItems.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
    )
    
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.name.localeCompare(b.name)
        case 'stock': return b.currentStock - a.currentStock
        case 'velocity': return b.salesVelocity - a.salesVelocity
        case 'days': return a.daysRemaining - b.daysRemaining
        default: return 0
      }
    })
    
    return filtered
  }, [processedItems, searchQuery, sortBy])

  const stats = useMemo(() => {
    const totalSKUs = items.length
    const totalValue = items.reduce((sum, item) => sum + (item.currentStock * item.unitCost), 0)
    const lowStockCount = processedItems.filter(i => i.status === 'low' || i.status === 'critical').length
    const avgTurnover = processedItems.length > 0 
      ? processedItems.reduce((sum, i) => sum + i.turnoverRate, 0) / processedItems.length 
      : 0
    
    return { totalSKUs, totalValue, lowStockCount, avgTurnover }
  }, [items, processedItems])

  const handleDelete = (id: string) => {
    setDeletingIds(prev => [...prev, id])
    setTimeout(() => {
      setItems(items.filter(i => i.id !== id))
      setDeletingIds(prev => prev.filter(i => i !== id))
      setToast({ message: 'Item deleted', type: 'success' })
    }, 150)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    if (file.size > 5 * 1024 * 1024) {
      setToast({ message: 'File too large (max 5MB)', type: 'error' })
      return
    }
    
    const reader = new FileReader()
    reader.onload = (evt) => {
      const text = evt.target?.result as string
      try {
        const lines = text.split('\n').filter(l => l.trim())
        const newItems: InventoryItem[] = []
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim())
          if (values.length >= 7) {
            newItems.push({
              id: Math.random().toString(36).substr(2, 9),
              sku: values[0],
              name: values[1],
              category: values[2],
              currentStock: parseInt(values[3]) || 0,
              unitCost: parseFloat(values[4]) || 0,
              salesVelocity: parseFloat(values[5]) || 0,
              leadTime: parseInt(values[6]) || 7,
              reorderPoint: 0,
              daysRemaining: 0,
              turnoverRate: 0,
              lastUpdated: new Date().toISOString().split('T')[0],
              status: 'healthy'
            })
          }
        }
        
        setItems(prev => [...prev, ...newItems])
        setToast({ message: `Imported ${newItems.length} items`, type: 'success' })
      } catch (err) {
        setToast({ message: 'Invalid CSV format', type: 'error' })
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleExport = () => {
    const data = JSON.stringify(items, null, 2)
    navigator.clipboard.writeText(data)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const handleAIAnalysis = async () => {
    setAiLoading(true)
    try {
      const prompt = `Analyze this inventory data and provide 3 specific actionable insights. Focus on which items need immediate attention and why. Data: ${JSON.stringify(processedItems.slice(0, 5).map(i => ({name: i.name, stock: i.currentStock, daysLeft: i.daysRemaining, status: i.status})))}`
      const result = await askAI(prompt, 'You are an inventory management expert. Be concise and actionable.')
      setAiInsight(result)
    } catch (e) {
      setToast({ message: 'AI analysis failed', type: 'error' })
    } finally {
      setAiLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errors: Record<string, string> = {}
    if (!formData.sku.trim()) errors.sku = 'SKU is required'
    if (!formData.name.trim()) errors.name = 'Product name is required'
    if (!formData.stock || isNaN(Number(formData.stock))) errors.stock = 'Valid stock quantity required'
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }
    
    const newItem: InventoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      sku: formData.sku.trim(),
      name: formData.name.trim(),
      category: formData.category.trim() || 'Uncategorized',
      currentStock: parseInt(formData.stock),
      unitCost: 0,
      salesVelocity: parseFloat(formData.velocity) || 0,
      leadTime: parseInt(formData.leadTime) || 7,
      reorderPoint: 0,
      daysRemaining: 0,
      turnoverRate: 0,
      lastUpdated: new Date().toISOString().split('T')[0],
      status: 'healthy'
    }
    
    setItems([...items, newItem])
    setShowAddForm(false)
    setFormData({ sku: '', name: '', category: '', stock: '', velocity: '', leadTime: '' })
    setFormErrors({})
    setToast({ message: 'Item added successfully', type: 'success' })
  }

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode)
    document.documentElement.classList.toggle('light')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-8 h-8 bg-bg-raised rounded-lg" />
          <div className="w-32 h-4 bg-bg-raised rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-base flex">
      <aside 
        className={cn(
          'bg-bg-raised border-r border-border-default flex flex-col transition-all duration-150',
          sidebarCollapsed ? 'w-12' : 'w-60'
        )}
      >
        <div className="h-12 border-b border-border-default flex items-center px-3">
          {!sidebarCollapsed && (
            <span className="font-semibold text-text-primary truncate">InventoryTurn</span>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="ml-auto p-1 hover:bg-bg-hover rounded transition-colors-fast"
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        
        <nav className="flex-1 py-2">
          <button
            onClick={() => setActiveTab('inventory')}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors-fast',
              activeTab === 'inventory' 
                ? 'bg-accent/10 text-accent' 
                : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
            )}
          >
            <Package size={16} />
            {!sidebarCollapsed && <span>Inventory</span>}
          </button>
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors-fast',
              activeTab === 'dashboard' 
                ? 'bg-accent/10 text-accent' 
                : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
            )}
          >
            <BarChart3 size={16} />
            {!sidebarCollapsed && <span>Dashboard</span>}
          </button>
          
          <button
            onClick={() => setActiveTab('settings')}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors-fast',
              activeTab === 'settings' 
                ? 'bg-accent/10 text-accent' 
                : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
            )}
          >
            <Settings size={16} />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-12 border-b border-border-default bg-bg-raised flex items-center px-4 justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4 flex-1">
            {activeTab === 'inventory' && (
              <div className="relative flex-1 max-w-md">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
                <input
                  type="text"
                  placeholder="Search by SKU, name, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8 pl-9 pr-3 bg-bg-base border border-border-default rounded-md text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 transition-colors-fast"
                />
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-text-secondary">{userName}</span>
            <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-medium">
              {userName.charAt(0)}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto">
            
            {activeTab === 'inventory' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-xl font-semibold text-text-primary tracking-tight">Inventory</h1>
                    <p className="text-sm text-text-secondary mt-0.5">{filteredItems.length} items tracked</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="h-8 px-3 bg-bg-raised border border-border-default rounded-md text-sm text-text-primary focus:border-accent focus:outline-none"
                    >
                      <option value="days">Sort by Days Left</option>
                      <option value="name">Sort by Name</option>
                      <option value="stock">Sort by Stock Level</option>
                      <option value="velocity">Sort by Velocity</option>
                    </select>
                    
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="h-8 px-3 bg-accent text-white rounded-md text-sm font-medium flex items-center gap-2 hover:bg-accent-hover transition-colors-fast"
                    >
                      <Plus size={14} />
                      <span>Add Item</span>
                    </button>
                    
                    <label className="h-8 px-3 bg-bg-raised border border-border-default rounded-md text-sm text-text-primary flex items-center gap-2 cursor-pointer hover:bg-bg-hover transition-colors-fast">
                      <Upload size={14} />
                      <span>Import CSV</span>
                      <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                    </label>
                    
                    <button 
                      onClick={handleAIAnalysis}
                      disabled={aiLoading}
                      className="h-8 px-3 bg-accent text-white rounded-md text-sm font-medium flex items-center gap-2 hover:bg-accent-hover disabled:opacity-50 transition-colors-fast"
                    >
                      {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      <span>Analyze</span>
                    </button>
                  </div>
                </div>

                {showAddForm && (
                  <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-text-primary">Add New Item</h3>
                      <button onClick={() => setShowAddForm(false)} className="p-1 hover:bg-bg-hover rounded">
                        <X size={14} className="text-text-secondary" />
                      </button>
                    </div>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-text-secondary mb-1.5">SKU *</label>
                        <input
                          type="text"
                          value={formData.sku}
                          onChange={(e) => setFormData({...formData, sku: e.target.value})}
                          placeholder="e.g., WBH-001"
                          className={cn(
                            'w-full h-8 px-3 bg-bg-base border rounded-md text-sm focus:outline-none focus:ring-2 transition-colors-fast',
                            formErrors.sku ? 'border-error focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-accent/15'
                          )}
                        />
                        {formErrors.sku && <span className="text-xs text-error mt-1">{formErrors.sku}</span>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-text-secondary mb-1.5">Product Name *</label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="e.g., Wireless Headphones"
                          className={cn(
                            'w-full h-8 px-3 bg-bg-base border rounded-md text-sm focus:outline-none focus:ring-2 transition-colors-fast',
                            formErrors.name ? 'border-error focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-accent/15'
                          )}
                        />
                        {formErrors.name && <span className="text-xs text-error mt-1">{formErrors.name}</span>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-text-secondary mb-1.5">Category</label>
                        <input
                          type="text"
                          value={formData.category}
                          onChange={(e) => setFormData({...formData, category: e.target.value})}
                          placeholder="e.g., Electronics"
                          className="w-full h-8 px-3 bg-bg-base border border-border-default rounded-md text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 transition-colors-fast"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-text-secondary mb-1.5">Current Stock *</label>
                        <input
                          type="number"
                          value={formData.stock}
                          onChange={(e) => setFormData({...formData, stock: e.target.value})}
                          placeholder="e.g., 50"
                          className={cn(
                            'w-full h-8 px-3 bg-bg-base border rounded-md text-sm focus:outline-none focus:ring-2 transition-colors-fast',
                            formErrors.stock ? 'border-error focus:ring-error/15' : 'border-border-default focus:border-accent focus:ring-accent/15'
                          )}
                        />
                        {formErrors.stock && <span className="text-xs text-error mt-1">{formErrors.stock}</span>}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-text-secondary mb-1.5">Sales Velocity (units/day)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={formData.velocity}
                          onChange={(e) => setFormData({...formData, velocity: e.target.value})}
                          placeholder="e.g., 5.5"
                          className="w-full h-8 px-3 bg-bg-base border border-border-default rounded-md text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 transition-colors-fast"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-text-secondary mb-1.5">Lead Time (days)</label>
                        <input
                          type="number"
                          value={formData.leadTime}
                          onChange={(e) => setFormData({...formData, leadTime: e.target.value})}
                          placeholder="e.g., 7"
                          className="w-full h-8 px-3 bg-bg-base border border-border-default rounded-md text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 transition-colors-fast"
                        />
                      </div>
                      <div className="sm:col-span-3 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setShowAddForm(false)}
                          className="h-8 px-4 text-sm text-text-secondary hover:text-text-primary transition-colors-fast"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="h-8 px-4 bg-accent text-white rounded-md text-sm font-medium hover:bg-accent-hover transition-colors-fast"
                        >
                          Add Item
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {aiInsight && (
                  <div className="bg-bg-raised border border-border-default rounded-lg p-4 relative">
                    <button 
                      onClick={() => setAiInsight('')}
                      className="absolute top-2 right-2 p-1 hover:bg-bg-hover rounded transition-colors-fast"
                    >
                      <X size={14} />
                    </button>
                    <div className="flex items-start gap-3">
                      <Sparkles size={16} className="text-accent mt-0.5" />
                      <div className="text-sm text-text-primary whitespace-pre-wrap">{aiInsight}</div>
                    </div>
                  </div>
                )}

                {filteredItems.length === 0 ? (
                  <div className="border border-dashed border-border-default rounded-lg p-12 flex flex-col items-center justify-center text-center">
                    <Package size={32} className="text-text-tertiary mb-3" />
                    <h3 className="text-base font-medium text-text-primary">No inventory items</h3>
                    <p className="text-sm text-text-secondary mt-1 mb-4">Upload a CSV file or add your first item to get started</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowAddForm(true)}
                        className="h-8 px-4 bg-accent text-white rounded-md text-sm font-medium flex items-center gap-2 hover:bg-accent-hover transition-colors-fast"
                      >
                        <Plus size={14} />
                        <span>Add First Item</span>
                      </button>
                      <label className="h-8 px-4 bg-bg-raised border border-border-default rounded-md text-sm text-text-primary flex items-center gap-2 cursor-pointer hover:bg-bg-hover transition-colors-fast">
                        <Upload size={14} />
                        <span>Upload CSV</span>
                        <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                ) : (
                  <InventoryTable items={filteredItems} onDelete={handleDelete} deletingIds={deletingIds} />
                )}
              </div>
            )}

            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-semibold text-text-primary tracking-tight">Dashboard</h1>
                  <p className="text-sm text-text-secondary mt-0.5">Real-time inventory analytics</p>
                </div>

                <DashboardStats stats={stats} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                    <h3 className="text-sm font-medium text-text-primary mb-4">Stock Status Distribution</h3>
                    <div className="space-y-3">
                      {['critical', 'low', 'healthy', 'overstock'].map((status) => {
                        const count = processedItems.filter(i => i.status === status).length
                        const pct = processedItems.length > 0 ? (count / processedItems.length) * 100 : 0
                        return (
                          <div key={status} className="flex items-center gap-3">
                            <div className="w-20 text-xs text-text-secondary capitalize">{status}</div>
                            <div className="flex-1 h-2 bg-bg-base rounded-full overflow-hidden">
                              <div 
                                className={cn(
                                  'h-full rounded-full transition-all duration-150',
                                  status === 'critical' && 'bg-error',
                                  status === 'low' && 'bg-warning',
                                  status === 'healthy' && 'bg-success',
                                  status === 'overstock' && 'bg-text-tertiary'
                                )}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="w-8 text-xs text-text-primary text-right tabular-nums">{count}</div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                    <h3 className="text-sm font-medium text-text-primary mb-4">Top Velocity Items</h3>
                    <div className="space-y-2">
                      {processedItems
                        .sort((a, b) => b.salesVelocity - a.salesVelocity)
                        .slice(0, 5)
                        .map((item, idx) => (
                          <div key={item.id} className="flex items-center justify-between py-1.5 border-b border-border-default last:border-0">
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-text-tertiary w-4">{idx + 1}</span>
                              <span className="text-sm text-text-primary truncate max-w-[200px]">{item.name}</span>
                            </div>
                            <span className="text-sm text-text-secondary tabular-nums">{item.salesVelocity}/day</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="max-w-xl space-y-6">
                <div>
                  <h1 className="text-xl font-semibold text-text-primary tracking-tight">Settings</h1>
                  <p className="text-sm text-text-secondary mt-0.5">Manage your preferences</p>
                </div>

                <div className="bg-bg-raised border border-border-default rounded-lg p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">Display Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full h-9 px-3 bg-bg-base border border-border-default rounded-md text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 transition-colors-fast"
                      placeholder="e.g., Sarah Chen"
                    />
                  </div>

                  <div className="flex items-center justify-between py-4 border-t border-border-default">
                    <div>
                      <div className="text-sm font-medium text-text-primary">Dark Mode</div>
                      <div className="text-xs text-text-secondary mt-0.5">Toggle between light and dark themes</div>
                    </div>
                    <button
                      onClick={toggleTheme}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors-fast relative',
                        isDarkMode ? 'bg-accent' : 'bg-bg-hover'
                      )}
                    >
                      <div className={cn(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-150',
                        isDarkMode ? 'left-6' : 'left-1'
                      )} />
                    </button>
                  </div>

                  <div className="pt-4 border-t border-border-default">
                    <button
                      onClick={handleExport}
                      className="h-9 px-4 bg-bg-base border border-border-default rounded-md text-sm text-text-primary flex items-center gap-2 hover:bg-bg-hover transition-colors-fast"
                    >
                      <Download size={14} />
                      <span>Export Data to Clipboard</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-4 right-4 z-50">
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        </div>
      )}
    </div>
  )
}