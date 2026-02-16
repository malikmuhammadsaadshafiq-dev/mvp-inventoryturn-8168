import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'InventoryTurn',
  description: 'Retail inventory analytics dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  )
}