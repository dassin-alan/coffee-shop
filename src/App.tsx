import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem, Order } from './types';
import { MENU_ITEMS } from './data';
import Header from './components/Header';
import MenuGrid from './components/MenuGrid';
import CustomizeModal from './components/CustomizeModal';
import CartSidebar from './components/CartSidebar';
import OrderHistoryModal from './components/OrderHistoryModal';
import { Coffee, ShoppingBag, Bell, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Navigation & filter state
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart list & checkout states
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('coffee_cart_items');
    return saved ? JSON.parse(saved) : [];
  });

  // Submitted historical orders state
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('coffee_orders');
    return saved ? JSON.parse(saved) : [];
  });

  // Modal display toggles
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [newOrderNotification, setNewOrderNotification] = useState<string | null>(null);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('coffee_cart_items', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('coffee_orders', JSON.stringify(orders));
  }, [orders]);

  // Barista simulation state loop
  // Regularly checks active orders, transitioning them through Preparing -> Ready
  useEffect(() => {
    const timer = setInterval(() => {
      let changed = false;
      const updatedOrders = orders.map((order) => {
        if (order.status === 'pending') {
          changed = true;
          return { ...order, status: 'preparing' as const };
        } else if (order.status === 'preparing') {
          // Simulate some cooking duration
          const elapsed = Date.now() - new Date(order.createdAt).getTime();
          if (elapsed > 12000) { // ~12 seconds prep time
            changed = true;
            // Trigger visual overlay notification
            setNewOrderNotification(`Order ${order.id.slice(-4)} is freshly brewed! ☕`);
            return { ...order, status: 'ready' as const };
          }
        }
        return order;
      });

      if (changed) {
        setOrders(updatedOrders);
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [orders]);

  // Clear toast notification after timeout
  useEffect(() => {
    if (newOrderNotification) {
      const t = setTimeout(() => setNewOrderNotification(null), 5000);
      return () => clearTimeout(t);
    }
  }, [newOrderNotification]);

  // Handler: Selecting a menu item to add/view options
  const handleSelectItem = (item: MenuItem) => {
    if (item.customizable) {
      setSelectedItem(item);
    } else {
      // Direct add to cart for standard items (e.g. standard muffins/desserts)
      const cartItem: CartItem = {
        id: `${item.id}-${Date.now()}`,
        menuItem: item,
        quantity: 1,
        selectedSize: 'Standard',
        selectedSweetness: 'Standard',
        selectedIce: 'Standard',
        selectedAddons: [],
        specialInstructions: '',
        totalPrice: item.price,
      };
      setCartItems((prev) => [...prev, cartItem]);

      // Pop toast notification feedback on direct add
      setNewOrderNotification(`Added ${item.name} to cart! 🥐`);
    }
  };

  // Handler: Adding custom drink to active bag
  const handleAddToCart = (newCartItem: CartItem) => {
    setCartItems((prev) => [...prev, newCartItem]);
    setNewOrderNotification(`Customized ${newCartItem.menuItem.name} added! 🎉`);
  };

  // Handler: Updating cart increments
  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const unitCost = item.totalPrice / item.quantity;
          return {
            ...item,
            quantity,
            totalPrice: unitCost * quantity,
          };
        }
        return item;
      })
    );
  };

  // Handler: Removing single item
  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Handler: Submitting final purchase ticket
  const handlePlaceOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]); // flush cart
    setIsCartOpen(false);
    setIsOrdersModalOpen(true); // show their live cooking dashboard
    setNewOrderNotification(`Success! Alchemist barista received order ${newOrder.id.slice(-4)}`);
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Calculate quick stats
  const activeOrdersCount = orders.filter((o) => o.status === 'pending' || o.status === 'preparing' || o.status === 'ready').length;
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="app-viewport-root" className="min-h-screen bg-[#09090b] text-[#e4e4e7] flex flex-col antialiased">
      {/* Universal Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeOrdersCount={activeOrdersCount}
        onOpenOrders={() => setIsOrdersModalOpen(true)}
        cartItemCount={cartItemCount}
        onToggleCart={() => setIsCartOpen((prev) => !prev)}
      />

      {/* Main Core Layout */}
      <main id="main-content-layout" className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row relative">
        {/* Left Side: Dynamic menu filters and grid selection */}
        <div className="flex-1 flex flex-col h-[calc(100vh-73px)] overflow-y-auto">
          <MenuGrid
            items={MENU_ITEMS}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSelectItem={handleSelectItem}
          />
        </div>

        {/* Right Side: Persistent desktop shopping bag / slideable drawer */}
        <CartSidebar
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cartItems={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onPlaceOrder={handlePlaceOrder}
          onClearCart={handleClearCart}
        />
      </main>

      {/* Toast Notification Stream */}
      <AnimatePresence>
        {newOrderNotification && (
          <motion.div
            id="toast-notification"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#020617] border border-white/10 text-zinc-100 font-medium text-xs md:text-sm px-6 py-3.5 rounded-full shadow-2xl shadow-indigo-500/10 flex items-center gap-2.5 backdrop-blur-md"
          >
            <Bell className="w-4 h-4 text-indigo-400 animate-swing animate-pulse" />
            <span>{newOrderNotification}</span>
            <button
              onClick={() => setNewOrderNotification(null)}
              className="ml-2 font-mono text-[10px] text-zinc-400 hover:text-white"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popups & Modals */}
      <CustomizeModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAddToCart={handleAddToCart}
      />

      <OrderHistoryModal
        isOpen={isOrdersModalOpen}
        orders={orders}
        onClose={() => setIsOrdersModalOpen(false)}
      />

      {/* Float button for mobile layout to trigger checkout Drawer easily */}
      <div className="fixed bottom-6 right-6 z-40 lg:hidden pointer-events-none">
        <button
          id="mobile-float-checkout-btn"
          onClick={() => setIsCartOpen(true)}
          className="bg-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/25 hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all pointer-events-auto relative"
        >
          <ShoppingBag className="w-6 h-6" />
          {cartItemCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-indigo-500 text-white text-[11px] w-6 h-6 rounded-full flex items-center justify-center font-bold border-2 border-[#09090b] font-mono">
              {cartItemCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
