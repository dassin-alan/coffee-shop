import React from 'react';
import { Coffee, Search, Clock, ShoppingBag } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeOrdersCount: number;
  onOpenOrders: () => void;
  cartItemCount: number;
  onToggleCart: () => void;
}

export default function Header({
  searchQuery,
  setSearchQuery,
  activeOrdersCount,
  onOpenOrders,
  cartItemCount,
  onToggleCart,
}: HeaderProps) {
  return (
    <header id="app-header" className="sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-md border-b border-white/5 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Branding & Logo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div id="logo-icon-bg" className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
              <Coffee className="w-5 h-5 text-zinc-100" />
            </div>
            <div>
              <h1 id="app-title" className="text-lg font-bold text-white tracking-tight font-sans">
                COFFEE HAVEN
              </h1>
              <p id="app-subtitle" className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase">
                Artisanal Roasters & Fine Pastry
              </p>
            </div>
          </div>

          {/* Quick Buttons for Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="mobile-history-btn"
              onClick={onOpenOrders}
              className="relative p-2 text-zinc-400 hover:text-indigo-400 transition-colors"
              title="Order Tracking / 订单追踪"
            >
              <Clock className="w-5 h-5" />
              {activeOrdersCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
              )}
            </button>
            <button
              id="mobile-cart-btn"
              onClick={onToggleCart}
              className="relative p-2 text-zinc-400 hover:text-indigo-400 transition-colors"
              title="Shopping Cart / 购物车"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-indigo-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold font-mono">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search and Navigation Links */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
            <input
              id="menu-search-input"
              type="text"
              placeholder="Search coffee, tea, croissants... / 搜索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-12 py-2 bg-white/5 border border-white/10 rounded-xl text-zinc-100 placeholder-zinc-500 text-sm focus:bg-white/10 focus:border-indigo-500/50 hover:border-white/20 transition-all outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-100 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {/* Desktop utility buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button
              id="desktop-orders-btn"
              onClick={onOpenOrders}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 rounded-xl text-zinc-200 text-sm font-medium transition-all relative cursor-pointer"
            >
              <Clock className="w-4 h-4 text-zinc-400" />
              <span>Track Orders</span>
              {activeOrdersCount > 0 ? (
                <span className="px-1.5 py-0.5 bg-indigo-600 text-white text-[10px] rounded-lg font-bold">
                  {activeOrdersCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
