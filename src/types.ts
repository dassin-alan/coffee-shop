export interface MenuItem {
  id: string;
  name: string;
  chineseName: string;
  category: 'coffee' | 'tea' | 'pastry' | 'dessert';
  description: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  tags: string[];
  customizable: boolean;
  sizes?: { name: string; priceAdjustment: number }[];
  sweetness?: string[];
  ice?: string[];
  addons?: { name: string; price: number }[];
}

export interface CartItem {
  id: string; // unique cart item instance ID
  menuItem: MenuItem;
  quantity: number;
  selectedSize: string;
  selectedSweetness: string;
  selectedIce: string;
  selectedAddons: { name: string; price: number }[];
  specialInstructions: string;
  totalPrice: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed';
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'alipay' | 'wechat' | 'card';
  notes?: string;
}
