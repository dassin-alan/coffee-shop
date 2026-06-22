import React, { useState } from 'react';
import { CartItem, Order } from '../types';
import { ShoppingBag, X, Plus, Minus, Trash2, MapPin, Store, Receipt, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: (order: Order) => void;
  onClearCart: () => void;
}

export default function CartSidebar({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onClearCart,
}: CartSidebarProps) {
  // Checkout form state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [checkoutMethod, setCheckoutMethod] = useState<'pickup' | 'table'>('table');
  const [diningDetail, setDiningDetail] = useState(''); // table number or pickup time
  const [paymentMethod, setPaymentMethod] = useState<'alipay' | 'wechat' | 'card'>('wechat');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Cost breakdowns
  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const tax = subtotal * 0.0825; // 8.25% sales tax
  const deliveryFee = checkoutMethod === 'table' ? 0.00 : 0.00; // Free tableside delivery or store pickup
  const total = subtotal + tax + deliveryFee;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Verification
    const errors: { [key: string]: string } = {};
    if (!customerName.trim()) errors.name = 'Please provide contact name / 请填写联系姓名';
    if (!phone.trim()) {
      errors.phone = 'Please provide contact phone / 请填写联系电话';
    } else if (!/^\d{7,15}$/.test(phone.replace(/\s+/g, ''))) {
      errors.phone = 'Invalid phone number format / 手机号码格式不正确';
    }
    if (!diningDetail.trim()) {
      errors.diningDetail = checkoutMethod === 'table' ? 'Table No. is required / 请填写桌号' : 'Pickup time is required / 请填写取餐时间';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    // Success - Create simulated order
    const simulatedOrder: Order = {
      id: `ORDER-${Date.now()}`,
      items: [...cartItems],
      subtotal,
      deliveryFee,
      tax,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      address: checkoutMethod === 'table' ? `Table Service (Table #${diningDetail})` : `Self-Pickup (Time: ${diningDetail})`,
      paymentMethod,
      notes: notes.trim() || undefined,
    };

    onPlaceOrder(simulatedOrder);
    setFormErrors({});
    // Reset form
    setDiningDetail('');
    setNotes('');
  };

  return (
    <div
      id="cart-overlay-container"
      className={`fixed inset-0 z-50 pointer-events-none lg:pointer-events-auto lg:relative lg:inset-auto lg:flex lg:w-96 lg:h-[calc(100vh-73px)] border-l border-white/5 bg-[#020617] flex-col transition-all duration-300 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'opacity-0 lg:opacity-100 hidden lg:flex'
      }`}
    >
      {/* Dimmer for mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm lg:hidden pointer-events-auto"
        />
      )}

      {/* Cart Drawer Panel */}
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-[#020617] lg:relative lg:inset-auto lg:max-w-none flex flex-col h-full shadow-2xl lg:shadow-none pointer-events-auto">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600/10 text-indigo-400 border border-indigo-500/10 p-1.5 rounded-lg">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-white tracking-tight font-sans text-sm md:text-base">
              Active Order ({cartItems.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 px-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs lg:hidden font-mono cursor-pointer border border-white/10"
          >
            Hide Cart
          </button>
        </div>

        {/* Dynamic Cart items lists */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 scrollbar-thin">
          {cartItems.length > 0 ? (
            <div className="space-y-3.5">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  id={`cart-row-${item.id}`}
                  className="flex gap-3 bg-white/5 border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all"
                >
                  <img
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-semibold text-white text-xs truncate">
                          {item.menuItem.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-zinc-500 hover:text-rose-400 p-0.5 transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] text-indigo-400 font-mono -mt-0.5 mb-1 leading-none">
                        {item.menuItem.chineseName}
                      </p>

                      {/* Display Selected Customizations */}
                      <div className="flex flex-wrap gap-1 mt-1 mb-2">
                        <span className="text-[9px] bg-[#09090b] border border-white/10 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
                          {item.selectedSize.split(' ')[0]}
                        </span>
                        {item.menuItem.sweetness && (
                          <span className="text-[9px] bg-[#09090b] border border-white/10 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
                            {item.selectedSweetness}
                          </span>
                        )}
                        {item.menuItem.ice && (
                          <span className="text-[9px] bg-[#09090b] border border-white/10 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
                            {item.selectedIce}
                          </span>
                        )}
                        {item.selectedAddons.map((addon) => (
                          <span
                            key={addon.name}
                            className="text-[9px] bg-[#09090b] text-indigo-400 border border-indigo-500/10 px-1.5 py-0.5 rounded font-mono"
                          >
                            +{addon.name.split(' ')[0]}
                          </span>
                        ))}
                        {item.specialInstructions && (
                          <span className="text-[9px] bg-white/5 border border-white/5 text-zinc-400 px-1.5 py-0.5 rounded font-mono italic max-w-[200px] truncate">
                            “{item.specialInstructions}”
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Modifier and Row cost */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg p-0.5 scale-90 -ml-2">
                        <button
                          onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="w-5 h-5 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold font-mono text-zinc-200">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-5 h-5 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-bold font-mono text-white">
                        ${item.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Empty state */
            <div className="flex flex-col items-center justify-center h-48 text-zinc-500 py-12">
              <ShoppingBag className="w-8 h-8 text-zinc-600 stroke-[1.5] mb-2" />
              <p className="text-xs font-medium text-zinc-400 font-sans">Your order bag is empty</p>
              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Add delicious items to check out!</p>
            </div>
          )}
        </div>

        {/* Checkout Form & Invoice Totals */}
        {cartItems.length > 0 && (
          <div className="border-t border-white/10 bg-[#09090b]/80 p-4 space-y-4">
            {/* Delivery / Pickup Tabs */}
            <div className="flex rounded-xl bg-white/5 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setCheckoutMethod('table');
                  setFormErrors({});
                }}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-medium font-sans cursor-pointer transition-all ${
                  checkoutMethod === 'table'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <MapPin className={`w-3.5 h-3.5 ${checkoutMethod === 'table' ? 'text-white' : 'text-zinc-500'}`} />
                <span>Tableside Service</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckoutMethod('pickup');
                  setFormErrors({});
                }}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-medium font-sans cursor-pointer transition-all ${
                  checkoutMethod === 'pickup'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Store className={`w-3.5 h-3.5 ${checkoutMethod === 'pickup' ? 'text-white' : 'text-zinc-500'}`} />
                <span>Store Pickup</span>
              </button>
            </div>

            {/* Dynamic Checkout Form */}
            <form onSubmit={handleCheckoutSubmit} className="space-y-3">
              {/* Customer details details */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-sans block mb-1">
                    Your Name / 大名
                  </label>
                  <input
                    type="text"
                    placeholder="Ex. John Doe / 姓名"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={`w-full px-2.5 py-1.5 bg-white/5 border rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-505 transition-colors ${
                      formErrors.name ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-indigo-500/40'
                    }`}
                  />
                  {formErrors.name && (
                    <span className="text-[9px] text-red-500 font-mono mt-0.5 block">{formErrors.name}</span>
                  )}
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-sans block mb-1">
                    Phone / 电话
                  </label>
                  <input
                    type="tel"
                    placeholder="Ex. 13800000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full px-2.5 py-1.5 bg-white/5 border rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-505 transition-colors ${
                      formErrors.phone ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-indigo-500/40'
                    }`}
                  />
                  {formErrors.phone && (
                    <span className="text-[9px] text-red-500 font-mono mt-0.5 block">{formErrors.phone}</span>
                  )}
                </div>
              </div>

              {/* Dynamic Field: Table Number OR Pickup Time */}
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-sans block mb-1">
                  {checkoutMethod === 'table' ? 'Table No. / 桌号' : 'Pickup Time / 取餐时间'}
                </label>
                <input
                  type="text"
                  placeholder={checkoutMethod === 'table' ? 'Ex. A07 / 填写桌号' : 'Ex. 14:30 / 尽快取餐'}
                  value={diningDetail}
                  onChange={(e) => setDiningDetail(e.target.value)}
                  className={`w-full px-2.5 py-1.5 bg-white/5 border rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-505 transition-colors ${
                    formErrors.diningDetail ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-indigo-500/40'
                  }`}
                />
                {formErrors.diningDetail && (
                  <span className="text-[9px] text-red-500 font-mono mt-0.5 block">{formErrors.diningDetail}</span>
                )}
              </div>

              {/* Payment Methods */}
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-sans block mb-1.5">
                  Secure Checkout / 支付方式
                </label>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wechat')}
                    className={`py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors border ${
                      paymentMethod === 'wechat'
                        ? 'border-green-500 bg-green-500/10 text-green-400'
                        : 'border-white/10 text-zinc-400 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    微信支付
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('alipay')}
                    className={`py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors border ${
                      paymentMethod === 'alipay'
                        ? 'border-blue-500 bg-blue-50/10 text-blue-400'
                        : 'border-white/10 text-zinc-400 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    支付宝
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors border ${
                      paymentMethod === 'card'
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                        : 'border-white/10 text-zinc-400 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    Credit Card
                  </button>
                </div>
              </div>

              {/* Cost invoice breakdown */}
              <div id="cost-invoice-summary" className="bg-white/5 rounded-xl p-3 border border-white/10 text-xs space-y-1.5">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span className="font-mono">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>GST/SST Sales Tax (8.25%)</span>
                  <span className="font-mono">${tax.toFixed(2)}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-zinc-400">
                    <span>Tableside Delivery</span>
                    <span className="font-mono">${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-dashed border-white/10 my-1 pt-1.5 flex justify-between text-white font-extrabold text-sm font-sans tracking-tight">
                  <span>Grand Total</span>
                  <span className="font-mono text-indigo-400">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Submit place Order */}
              <button
                type="submit"
                id="place-simulated-order-btn"
                className="w-full bg-indigo-600 text-white hover:bg-indigo-500 font-bold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Receipt className="w-4 h-4" />
                <span>Confirm & Send Order</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
