import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { calculateOrderTotals, validateCoupon } from '../utils/priceCalculator';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import {
  createOrderInDb,
  fetchOrdersFromDb,
  updateOrderStatusInDb,
} from '../services/supabaseApi';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const INITIAL_DEMO_ORDERS = [
  {
    id: 'STY-2026-8412',
    date: '2026-11-18T14:20:00Z',
    status: 'Delivered',
    paymentMethod: 'Demo Instant Checkout',
    customer: {
      name: 'Aanya Sharma',
      email: 'aanya.sharma@stylee.atelier',
      phone: '+1 (555) 234-8910',
      address: '420 Mercer Street, Apt 6B',
      city: 'New York',
      state: 'NY',
      postalCode: '10013',
    },
    items: [
      {
        id: 'sty-w-03',
        name: 'Mercer Double-Breasted Silk Blazer',
        price: 168,
        originalPrice: 220,
        size: 'M',
        color: 'Burgundy',
        quantity: 1,
        image: '/images/hero-editorial.jpg',
      },
    ],
    totals: {
      subtotal: 168,
      couponDiscount: 0,
      shipping: 0,
      total: 168,
    },
    estimatedDelivery: 'Delivered Nov 22, 2026',
  },
];

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => loadFromStorage(STORAGE_KEYS.CART, []));
  const [couponCode, setCouponCode] = useState(() => loadFromStorage(STORAGE_KEYS.COUPON, null));
  const [orders, setOrders] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ORDERS, INITIAL_DEMO_ORDERS)
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() =>
    loadFromStorage(STORAGE_KEYS.RECENTLY_VIEWED, [])
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CART, cartItems);
  }, [cartItems]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.COUPON, couponCode);
  }, [couponCode]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.RECENTLY_VIEWED, recentlyViewedIds);
  }, [recentlyViewedIds]);

  const refreshOrders = useCallback(async () => {
    try {
      const dbOrders = await fetchOrdersFromDb();
      if (dbOrders.length > 0) {
        setOrders(dbOrders);
      }
      return dbOrders;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const addToCart = useCallback(
    (product, options = {}) => {
      const selectedSize = options.size || product.sizes?.[0] || 'M';
      const selectedColor = options.color || product.colors?.[0]?.name || 'Burgundy';
      const qty = Math.max(1, Number(options.quantity) || 1);
      const cartKey = `${product.id}__${selectedSize}__${selectedColor}`;

      setCartItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.cartKey === cartKey);
        if (existingIndex > -1) {
          const updated = [...prev];
          const maxStock = product.stock || 20;
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(maxStock, updated[existingIndex].quantity + qty),
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartKey,
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            originalPrice: product.originalPrice,
            image: product.images?.[0],
            size: selectedSize,
            color: selectedColor,
            quantity: qty,
            stock: product.stock || 20,
          },
        ];
      });

      showToast(`Added ${product.name} (${selectedSize}) to bag`, 'success');
      if (options.openDrawer !== false) {
        setIsCartOpen(true);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback((cartKey, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.cartKey !== cartKey) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(item.stock || 20, nextQty) };
        })
        .filter(Boolean)
    );
  }, []);

  const removeFromCart = useCallback(
    (cartKey) => {
      setCartItems((prev) => {
        const target = prev.find((i) => i.cartKey === cartKey);
        if (target) {
          showToast(`Removed ${target.name} from bag`, 'info');
        }
        return prev.filter((item) => item.cartKey !== cartKey);
      });
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    setCouponCode(null);
  }, []);

  const totals = useMemo(
    () => calculateOrderTotals(cartItems, couponCode),
    [cartItems, couponCode]
  );

  const applyCoupon = useCallback(
    (codeInput) => {
      const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const result = validateCoupon(codeInput, subtotal);
      if (result.valid) {
        setCouponCode(result.coupon.code);
        showToast(result.message, 'success');
      } else {
        showToast(result.message, 'error');
      }
      return result;
    },
    [cartItems, showToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    showToast('Promo code removed', 'info');
  }, [showToast]);

  const placeDemoOrder = useCallback(
    async (customerInfo, paymentMethod) => {
      const orderNumber = `STY-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 4);
      const formattedDelivery = deliveryDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      const newOrder = {
        id: orderNumber,
        date: new Date().toISOString(),
        status: 'Processing',
        paymentMethod,
        customer: customerInfo,
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          originalPrice: item.originalPrice,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          image: item.image,
        })),
        totals: {
          subtotal: totals.subtotal,
          couponDiscount: totals.couponDiscount,
          shipping: totals.shipping,
          total: totals.total,
          couponCode: totals.appliedCoupon?.code || null,
        },
        estimatedDelivery: `Estimated delivery by ${formattedDelivery}`,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCartItems([]);
      setCouponCode(null);

      try {
        await createOrderInDb(newOrder);
        showToast(`Order ${orderNumber} saved to database!`, 'success');
      } catch {
        showToast(`Order ${orderNumber} confirmed locally!`, 'success');
      }

      return newOrder;
    },
    [cartItems, totals, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId, nextStatus) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus } : order
        )
      );
      try {
        await updateOrderStatusInDb(orderId, nextStatus);
        showToast(`Order ${orderId} marked as ${nextStatus}`, 'success');
      } catch (err) {
        showToast(`Updated locally (Supabase: ${err.message})`, 'info');
      }
    },
    [showToast]
  );

  const cancelOrder = useCallback(
    async (orderId) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId && (order.status === 'Processing' || order.status === 'Confirmed')
            ? { ...order, status: 'Cancelled' }
            : order
        )
      );
      try {
        await updateOrderStatusInDb(orderId, 'Cancelled');
      } catch {
        // Local state already updated
      }
      showToast(`Order ${orderId} has been cancelled`, 'info');
    },
    [showToast]
  );

  const trackRecentlyViewed = useCallback((productId) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 8);
    });
  }, []);

  const itemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        itemCount,
        totals,
        couponCode,
        orders,
        recentlyViewedIds,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        placeDemoOrder,
        updateOrderStatus,
        cancelOrder,
        refreshOrders,
        trackRecentlyViewed,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
