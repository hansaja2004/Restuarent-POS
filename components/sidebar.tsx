'use client'

import { ChevronLeft, BarChart3, ShoppingCart, ClipboardList, Menu, Grid3x3, TrendingUp, Package, Users, Settings, LogOut, Contact } from 'lucide-react'
import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { logout } from '@/app/actions/auth'

import { ThemeToggle } from '@/components/theme-toggle'

export default function Sidebar({ role }: { role?: string }) {
  const router = useRouter()
  const pathname = usePathname()

  const [collapsed, setCollapsed] = useState(false)

  const isManagerOrAdmin = role === 'manager' || role === 'admin'
  const isAdmin = role === 'admin'

  let menuItems: Array<{ icon: any, label: string, badge: string | null, href: string }> = []

  if (role === 'viewer') {
    menuItems = [
      { icon: BarChart3, label: 'Dashboard', badge: null, href: '/dashboard' },
      { icon: TrendingUp, label: 'Sales Reports', badge: null, href: '/reports' },
    ]
  } else if (role === 'cashier') {
    menuItems = [
      { icon: ShoppingCart, label: 'Point of Sale', badge: null, href: '/pos' },
      { icon: Users, label: 'Customers', badge: null, href: '/customers' },
    ]
  } else {
    // Admin or Manager
    menuItems = [
      { icon: BarChart3, label: 'Dashboard', badge: null, href: '/dashboard' },
      { icon: ShoppingCart, label: 'Point of Sale', badge: null, href: '/pos' },
      { icon: Users, label: 'Customers', badge: null, href: '/customers' },
      { icon: Menu, label: 'Menu Management', badge: null, href: '/menu' },
      { icon: TrendingUp, label: 'Sales Reports', badge: null, href: '/reports' },
      { icon: Contact, label: 'Employee Management', badge: null, href: '/employees' }
    ]
  }

  return (
    <div className={`bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col h-screen transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold">
            <Package size={18} />
          </div>
          {!collapsed && <span className="font-semibold text-gray-900 dark:text-gray-100">RUBBER ESTATE</span>}
        </div>
        <button onClick={() => setCollapsed(!collapsed)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
          <ChevronLeft size={20} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Current restaurant removed per request */}

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-2">
        {menuItems.map((item, idx) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href + '/'));
          return (
          <button
            key={item.label}
            onClick={() => item.href && router.push(item.href)}
            className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${isActive ? 'bg-gray-200 dark:bg-gray-800' : ''}`}
          >
            <item.icon size={20} className={isActive ? "text-teal-600" : "text-gray-600 dark:text-gray-400"} />
            {!collapsed && (
              <>
                <span className={`text-sm flex-1 ${isActive ? "text-gray-900 dark:text-white font-semibold" : "text-gray-700 dark:text-gray-300"}`}>{item.label}</span>
                {item.badge && (
                  <span className="bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 text-xs font-semibold px-2 py-1 rounded">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </button>
        )})}
      </nav>

      {/* Settings */}
      <div className="px-2 py-2 border-t border-gray-200 dark:border-gray-800 space-y-2 flex flex-col">
        {isAdmin && (
          <button
            onClick={() => router.push('/settings')}
            className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${pathname === '/settings' ? 'bg-gray-200 dark:bg-gray-800' : ''}`}
          >
            <Settings size={20} className={pathname === '/settings' ? "text-teal-600" : "text-gray-600 dark:text-gray-400"} />
            {!collapsed && <span className={`text-sm ${pathname === '/settings' ? "text-gray-900 dark:text-white font-semibold" : "text-gray-700 dark:text-gray-300"}`}>Settings</span>}
          </button>
        )}

        <button
          type="button"
          onClick={async () => {
            await logout()
            router.push('/login')
          }}
          className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <LogOut size={20} className="text-gray-600 dark:text-gray-400" />
          {!collapsed && <span className="text-sm text-gray-700 dark:text-gray-300">Sign out</span>}
        </button>

        <div className={`mt-2 flex ${collapsed ? 'justify-center' : 'justify-start px-2'}`}>
          <ThemeToggle />
        </div>
      </div>

      {/* Account section removed per request */}
    </div>
  )
}
