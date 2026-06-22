import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem } from '../types';
import { X, Plus, Minus, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CustomizeModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

export default function CustomizeModal({ item, onClose, onAddToCart }: CustomizeModalProps) {
  if (!item) return null;

  // Selected values
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedSweetness, setSelectedSweetness] = useState('');
  const [selectedIce, setSelectedIce] = useState('');
  const [selectedAddons, setSelectedAddons] = useState<{ name: string; price: number }[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Set default values when item changes
  useEffect(() => {
    if (item) {
      setSelectedSize(item.sizes && item.sizes.length > 0 ? item.sizes[0].name : 'Standard');
      setSelectedSweetness(item.sweetness && item.sweetness.length > 0 ? item.sweetness[0] : 'Normal Sweet');
      setSelectedIce(item.ice && item.ice.length > 0 ? item.ice[0] : 'Regular Ice');
      setSelectedAddons([]);
      setQuantity(1);
      setSpecialInstructions('');
    }
  }, [item]);

  // Handle addon checkbox toggles
  const handleToggleAddon = (addon: { name: string; price: number }) => {
    setSelectedAddons((prev) => {
      const exists = prev.find((a) => a.name === addon.name);
      if (exists) {
        return prev.filter((a) => a.name !== addon.name);
      } else {
        return [...prev, addon];
      }
    });
  };

  // Cost calculations
  const sizeAdjustment = item.sizes?.find((s) => s.name === selectedSize)?.priceAdjustment || 0;
  const addonsCost = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = item.price + sizeAdjustment + addonsCost;
  const totalPrice = unitPrice * quantity;

  const handleAddClick = () => {
    const cartItem: CartItem = {
      id: `${item.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      menuItem: item,
      quantity,
      selectedSize,
      selectedSweetness: item.sweetness ? selectedSweetness : 'Standard',
      selectedIce: item.ice ? selectedIce : 'Standard',
      selectedAddons,
      specialInstructions,
      totalPrice,
    };
    onAddToCart(cartItem);
    onClose();
  };

  return (
    <AnimatePresence>
      <div id="modal-dimmer" className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          id="customization-card"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[#09090b] border border-white/10 rounded-3xl overflow-hidden w-full max-w-lg shadow-2xl shadow-indigo-500/10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="relative aspect-[16/9] bg-white/5 flex-shrink-0">
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/30 to-transparent" />
            <button
              onClick={onClose}
              id="close-customize-modal"
              className="absolute top-4 right-4 bg-black/65 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-sm transition-colors border border-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-4 right-4 text-white">
              <span className="text-[10px] bg-indigo-600 px-2 py-0.5 rounded-md font-mono font-semibold uppercase tracking-wider text-white">
                Custom Drink / 私人定制
              </span>
              <h2 className="text-xl font-bold font-sans mt-1 tracking-tight leading-none text-white">{item.name}</h2>
              <p className="text-xs text-indigo-400 font-mono mt-1 font-medium">{item.chineseName}</p>
            </div>
          </div>

          {/* Configuration Parameters Panel */}
          <div className="p-6 overflow-y-auto flex-1 space-y-5 scrollbar-thin">
            {/* 1. Sizes */}
            {item.sizes && item.sizes.length > 0 && (
              <div id="size-options-group">
                <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2 font-sans flex items-center justify-between">
                  <span>Select Size</span>
                  <span className="text-zinc-600 font-mono lowercase text-[10px] font-normal">Required</span>
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {item.sizes.map((sz) => {
                    const isSelected = selectedSize === sz.name;
                    return (
                      <button
                        key={sz.name}
                        onClick={() => setSelectedSize(sz.name)}
                        className={`py-2.5 px-3 rounded-xl border text-center transition-all duration-200 flex flex-col items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-600/10 text-white ring-2 ring-indigo-500/20'
                            : 'border-white/10 hover:border-white/30 text-zinc-400 hover:bg-white/5'
                        }`}
                      >
                        <span className="text-xs font-semibold">{sz.name.split(' ')[0]}</span>
                        <span className="text-[10px] text-zinc-500 font-mono mt-0.5">
                          {sz.priceAdjustment > 0 ? `+$${sz.priceAdjustment.toFixed(2)}` : 'Base Price'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Sweetness / Sugar Levels */}
            {item.sweetness && item.sweetness.length > 0 && (
              <div id="sweetness-options-group">
                <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2 font-sans flex items-center justify-between">
                  <span>Sweetness Level / 甜度</span>
                  <span className="text-zinc-600 font-mono lowercase text-[10px] font-normal">Optional</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {item.sweetness.map((sw) => {
                    const isSelected = selectedSweetness === sw;
                    return (
                      <button
                        key={sw}
                        onClick={() => setSelectedSweetness(sw)}
                        className={`py-2 px-1 text-center rounded-xl border text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-600/10 text-white font-semibold shadow-sm'
                            : 'border-white/10 hover:border-white/30 text-zinc-400 hover:bg-white/5'
                        }`}
                      >
                        {sw}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Ice Content */}
            {item.ice && item.ice.length > 0 && (
              <div id="ice-options-group">
                <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2 font-sans flex items-center justify-between">
                  <span>Ice Level / 温度</span>
                  <span className="text-zinc-600 font-mono lowercase text-[10px] font-normal">Optional</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {item.ice.map((ic) => {
                    const isSelected = selectedIce === ic;
                    return (
                      <button
                        key={ic}
                        onClick={() => setSelectedIce(ic)}
                        className={`py-2 px-1 text-center rounded-xl border text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-600/10 text-white font-semibold shadow-sm'
                            : 'border-white/10 hover:border-white/30 text-zinc-400 hover:bg-white/5'
                        }`}
                      >
                        {ic}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Add-ons toppings */}
            {item.addons && item.addons.length > 0 && (
              <div id="addons-options-group">
                <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2 font-sans">
                  Extra Additions / 加料
                </h4>
                <div className="space-y-1.5">
                  {item.addons.map((add) => {
                    const isSelected = !!selectedAddons.find((a) => a.name === add.name);
                    return (
                      <div
                        key={add.name}
                        onClick={() => handleToggleAddon(add)}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer select-none transition-all ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-600/10 shadow-sm'
                            : 'border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                              isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-zinc-700 bg-white/5'
                            }`}
                          >
                            {isSelected && <Check className="w-3 nav-icon text-white stroke-[3px]" />}
                          </div>
                          <span className="text-xs font-medium text-zinc-300">{add.name}</span>
                        </div>
                        <span className="text-xs font-mono text-indigo-400 font-bold">+${add.price.toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Special Notes */}
            <div id="special-instructions-group">
              <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2 font-sans">
                Special Remarks / 客户备注
              </h4>
              <textarea
                placeholder="Ex. Out of dairy, light foam, sweet drizzle... / 选填..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                maxLength={120}
                className="w-full border border-white/10 hover:border-white/20 rounded-xl p-3 text-xs text-zinc-200 bg-white/5 focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-indigo-[#1e1b4b]/20 focus:border-indigo-500 transition-all resize-none h-18"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-4 bg-white/5 border-t border-white/10 flex items-center justify-between gap-4 flex-shrink-0">
            {/* Quantity Selector */}
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1 shadow-sm">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold font-mono text-white">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Add to Cart button */}
            <button
              onClick={handleAddToCart}
              id="confirm-add-to-cart-btn"
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-between shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] cursor-pointer"
            >
              <span className="text-xs md:text-sm font-sans tracking-wide">Add to Cart</span>
              <span className="text-sm md:text-base font-mono font-black">${totalPrice.toFixed(2)}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  // Wrap button callback to enforce ID rule
  function handleAddToCart() {
    handleAddClick();
  }
}
