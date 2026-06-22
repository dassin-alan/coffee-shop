import React from 'react';
import { Order } from '../types';
import { X, CheckCircle, Clock, Coffee, Sparkles, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
}

export default function OrderHistoryModal({ isOpen, onClose, orders }: OrderHistoryModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div id="orders-modal-overlay" className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          id="orders-history-card"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[#09090b] border border-white/10 rounded-3xl overflow-hidden w-full max-w-2xl shadow-2xl shadow-indigo-500/10 flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5 flex-shrink-0">
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight font-sans flex items-center gap-2">
                <span>Order Tracking</span>
                <span className="text-[10px] bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full font-bold font-mono">
                  Live Status / 进程跟踪
                </span>
              </h2>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">Track baristas as they roast & brew your order.</p>
            </div>
            <button
              onClick={onClose}
              id="close-orders-modal"
              className="p-1 px-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs cursor-pointer border border-white/5 hover:text-white transition-colors"
            >
              Close
            </button>
          </div>

          {/* Orders Tracking Lists */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            {orders.length > 0 ? (
              <div className="space-y-6">
                {orders.map((order) => {
                  // Setup progress stats
                  const statusColors = {
                    pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
                    preparing: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
                    ready: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
                    completed: 'bg-white/5 text-zinc-400 border-white/10',
                  };

                  const getStepIndex = (status: string) => {
                    if (status === 'pending') return 0;
                    if (status === 'preparing') return 1;
                    if (status === 'ready') return 2;
                    return 3;
                  };

                  const stepIndex = getStepIndex(order.status);

                  return (
                    <div
                      key={order.id}
                      id={`history-order-row-${order.id}`}
                      className="border border-white/5 rounded-2xl p-4 md:p-5 bg-white/5 hover:bg-white/[0.07] transition-colors space-y-4"
                    >
                      {/* Ticket header */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-white/5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-black text-indigo-400">
                              {order.id}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 font-medium font-sans mt-0.5">
                            Customer: <strong className="text-white">{order.customerName}</strong> ({order.phone})
                          </p>
                        </div>

                        {/* Order status label */}
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 text-[11px] font-bold font-mono rounded-lg border ${statusColors[order.status]}`}
                          >
                            {order.status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* Stepper progress representation */}
                      <div className="py-2">
                        <div className="relative flex items-center justify-between w-full">
                          {/* Stepper connector bar background */}
                          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-white/5 rounded-full" />
                          {/* Filled bar */}
                          <div
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-500 rounded-full transition-all duration-1000"
                            style={{ width: `${(stepIndex / 3) * 100}%` }}
                          />

                          {/* Steps circles */}
                          {['Order Sent', 'Preparing', 'Ready to Take', 'Completed'].map((label, idx) => {
                            const isPast = idx < stepIndex;
                            const isCurrent = idx === stepIndex;
                            const isFuture = idx > stepIndex;

                            return (
                              <div key={label} className="relative flex flex-col items-center">
                                <div
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold font-mono transition-all border ${
                                    isPast
                                      ? 'bg-indigo-650 border-indigo-650 text-white'
                                      : isCurrent
                                      ? 'bg-indigo-500 border-indigo-500 text-white shadow-md shadow-indigo-500/20 scale-110 animate-pulse'
                                      : 'bg-white/5 border-white/10 text-zinc-500'
                                  }`}
                                >
                                  {idx === 0 && '📤'}
                                  {idx === 1 && '☕'}
                                  {idx === 2 && '🔔'}
                                  {idx === 3 && '✅'}
                                </div>
                                <span
                                  className={`text-[9px] md:text-[10px] font-medium font-sans mt-1.5 whitespace-nowrap absolute top-7 bg-[#09090b] px-1.5 py-0.5 shadow-sm border border-white/10 rounded-md ${
                                    isCurrent ? 'text-indigo-400 font-bold' : isPast ? 'text-indigo-300' : 'text-zinc-500'
                                  }`}
                                >
                                  {label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="h-4" /> {/* Spacer spacer */}
                      </div>

                      {/* Detail list items list */}
                      <div className="space-y-1 pt-4">
                        {order.items.map((it) => (
                          <div key={it.id} className="flex justify-between items-baseline text-xs">
                            <span className="text-zinc-300 font-medium">
                              {it.quantity}x {it.menuItem.name}
                              <span className="text-[10px] font-mono text-zinc-500 ml-1.5">
                                ({it.selectedSize.split(' ')[0]})
                              </span>
                            </span>
                            <span className="font-mono text-zinc-400">${it.totalPrice.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Barcode & pickup instructions if READY */}
                      {order.status === 'ready' && (
                        <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="bg-emerald-600 text-white p-2.5 rounded-xl">
                              <Sparkles className="w-5 h-5 animate-spin" />
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-xs">Your Beverage is Brewed! / 制作完成</h4>
                              <p className="text-[10px] text-emerald-400 font-sans mt-0.5">
                                Please approach pickup counter and show barcode/ticket code.
                              </p>
                              <p className="text-[10px] text-emerald-500 font-mono mt-0.5 italic">
                                {order.address}
                              </p>
                            </div>
                          </div>

                          {/* Simulated Ticket Code */}
                          <div className="bg-white/5 border-2 border-dashed border-emerald-500/40 p-2 px-4 rounded-lg flex flex-col items-center">
                            <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest font-mono">
                              Pickup Ticket
                            </span>
                            <span className="text-base font-extrabold text-white font-mono tracking-wider">
                              C-{order.id.slice(-4)}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Status hint if Preparing */}
                      {order.status === 'preparing' && (
                        <div className="bg-orange-500/10 border border-orange-500/20 p-3 rounded-xl flex items-center gap-2.5">
                          <div className="animate-bounce">
                            <Coffee className="w-4 h-4 text-orange-400" />
                          </div>
                          <span className="text-[10px] text-orange-300 font-medium font-sans">
                            Baristas are frothing milk and grinding beans. Grab a seat! (Wait ~15 seconds for ready)
                          </span>
                        </div>
                      )}

                      {/* Ticket footer totals */}
                      <div className="flex items-center justify-between bg-white/5 p-2.5 rounded-lg text-[11px] font-mono pt-2">
                        <span className="text-zinc-500 font-sans">Dining Details & Costs</span>
                        <span className="font-bold text-zinc-300">
                          {order.paymentMethod === 'wechat' ? '微信支付' : order.paymentMethod === 'alipay' ? '支付宝' : 'Credit Card'} • Total: ${order.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* No historical orders */
              <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
                <Smile className="w-10 h-10 text-zinc-600 mb-2 stroke-[1.5]" />
                <p className="text-xs font-semibold text-zinc-400 font-sans">No active order records.</p>
                <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Once you place order, track them live here!</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
