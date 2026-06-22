import React from 'react';
import { MenuItem } from '../types';
import { CATEGORIES } from '../data';
import { Star, Plus, Coffee, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface MenuGridProps {
  items: MenuItem[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  searchQuery: string;
  onSelectItem: (item: MenuItem) => void;
}

export default function MenuGrid({
  items,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  onSelectItem,
}: MenuGridProps) {
  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(searchLower) ||
      item.chineseName.toLowerCase().includes(searchLower) ||
      item.description.toLowerCase().includes(searchLower) ||
      item.tags.some((tag) => tag.toLowerCase().includes(searchLower));

    return matchesCategory && matchesSearch;
  });

  return (
    <div id="menu-grid-section" className="flex-1 px-4 py-6 md:p-6 overflow-y-auto">
      {/* Category Tabs */}
      <div id="category-scroller" className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`cat-btn-${cat.id}`}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-xl transition-all duration-300 flex flex-col items-center justify-center md:flex-row md:gap-2 cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white font-medium shadow-lg shadow-indigo-500/25 translate-y-[-2px]'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              <span className="text-sm font-sans tracking-tight">{cat.name}</span>
              <span className="text-[10px] md:text-sm font-mono opacity-80">{cat.chineseName}</span>
            </button>
          );
        })}
      </div>

      {/* Hero Banner Section inside MenuGrid for visual impact */}
      {searchQuery === '' && selectedCategory === 'all' && (
        <div id="promo-banner" className="mb-8 relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#020617] via-[#09090b] to-[#1e1b4b] border border-white/5 p-6 md:p-8 text-white shadow-xl shadow-indigo-950/20">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 md:w-1/2 opacity-20 md:opacity-30 pointer-events-none">
            <img
              src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop"
              alt="Artisan Latte Art"
              className="w-full h-full object-cover grayscale"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="max-w-md relative z-10">
            <span className="inline-block bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono text-[10px] px-3 py-1 rounded-full mb-3 uppercase tracking-wider font-semibold">
              Morning Special • Ready to Brew
            </span>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight leading-tight">
              Start your day with <br/><span className="font-semibold text-indigo-400">Optimal Performance.</span>
            </h2>
            <p className="text-zinc-400 text-xs mt-3 leading-relaxed">
              Experience hand-poured lattes with custom microfoam, roasted weekly by local craft artisans. Hotlink-supported imagery & custom dairy options.
            </p>
            <div className="flex gap-4 mt-5">
              <button
                onClick={() => setSelectedCategory('coffee')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-600/20 transition-all font-mono cursor-pointer"
              >
                Browse Coffee ☕
              </button>
              <button
                onClick={() => setSelectedCategory('pastry')}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 text-xs rounded-xl border border-white/10 transition-all font-mono cursor-pointer"
              >
                Fresh Pastries 🥐
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid of items */}
      {filteredItems.length > 0 ? (
        <div id="items-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              id={`item-card-${item.id}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.4) }}
              className="bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col group"
            >
              {/* Product Image */}
              <div className="relative aspect-[4/3] bg-white/5 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Rating Badge */}
                <div className="absolute top-3 left-3 bg-[#020617]/90 text-white border border-white/10 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                  <span className="text-xs font-bold text-zinc-100 font-mono">{item.rating}</span>
                  <span className="text-[10px] text-zinc-400 font-mono">({item.reviews})</span>
                </div>

                {/* Tags on top right */}
                {item.tags.length > 0 && (
                  <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-indigo-600/95 backdrop-blur-sm text-white text-[9px] font-medium px-2 py-0.5 rounded-md shadow-sm font-mono tracking-wide"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Product details */}
              <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-bold text-white text-base font-sans tracking-tight">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-xs font-mono text-indigo-400 font-medium mb-2">
                    {item.chineseName}
                  </p>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                    {item.description}
                  </p>
                </div>

                {/* Price and Add button */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <div className="flex items-baseline">
                    <span className="text-xs font-bold text-indigo-400 font-mono gap-0.5 mr-0.5">$</span>
                    <span className="text-lg font-extrabold text-white font-mono">{item.price.toFixed(2)}</span>
                  </div>

                  <button
                    onClick={() => onSelectItem(item)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all duration-300 shadow-md shadow-indigo-600/20 cursor-pointer hover:translate-y-[-1px]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{item.customizable ? 'Customize' : 'Add'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div id="search-empty-state" className="flex flex-col items-center justify-center py-16 px-4 bg-white/5 rounded-2xl border border-dashed border-white/10 text-center">
          <AlertCircle className="w-12 h-12 text-zinc-600 mb-3" />
          <h3 className="text-zinc-100 font-bold mb-1">No items found</h3>
          <p className="text-zinc-400 text-xs text-center max-w-sm mb-4">
            We couldn't find anything matching "{searchQuery}" under this category. Please check your keywords or select another filter.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
            }}
            className="px-4 py-2 bg-indigo-600 text-white text-xs rounded-xl hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
