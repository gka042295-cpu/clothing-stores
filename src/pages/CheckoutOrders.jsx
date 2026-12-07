import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  CreditCard,
  Package,
  Minus,
  Plus,
  Trash2,
  Tag,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Truck,
  XCircle,
  Eye,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/priceCalculator';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
};

export default function CheckoutOrders() {
  const location = useLocation();
  const {
    cartItems,
    totals,
    couponCode,
    orders,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    placeDemoOrder,
    cancelOrder,
  } = useCart();

  const deriveInitialTab = () => {
    if (location.pathname === '/checkout') return 'checkout';
    if (location.pathname === '/orders') return 'orders';
    return 'cart';
  };

  const [activeTab, setActiveTab] = useState(deriveInitialTab);
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    setActiveTab(deriveInitialTab());
  }, [location.pathname]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.valid) setCouponInput('');
  };

  const validateCheckout = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errors.email = 'Valid email is required.';
    if (form.phone.replace(/\D/g, '').length < 7)
      errors.phone = 'Valid phone number is required.';
    if (!form.address.trim()) errors.address = 'Street address is required.';
    if (!form.city.trim()) errors.city = 'City is required.';
    if (!form.state.trim()) errors.state = 'State is required.';
    if (form.postalCode.trim().length < 4)
      errors.postalCode = 'Valid postal code is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    if (!validateCheckout()) return;
    const order = await placeDemoOrder(form, paymentMethod);
    setConfirmedOrder(order);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setActiveTab('confirmation');
  };

  const tabs = [
    { id: 'cart', label: `Shopping Bag (${cartItems.reduce((s, i) => s + i.quantity, 0)})`, Icon: ShoppingBag },
    { id: 'checkout', label: 'Checkout', Icon: CreditCard },
    { id: 'orders', label: `My Orders (${orders.length})`, Icon: Package },
  ];

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Header & Step Navigation */}
      <section className="bg-[#FFF0F4] border-b border-[#F8DCE5] py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
              Stylee Atelier Bag &amp; Concierge
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#4A001F] mt-1">
              {activeTab === 'confirmation'
                ? 'Order Confirmed'
                : activeTab === 'checkout'
                ? 'Checkout & Delivery'
                : activeTab === 'orders'
                ? 'My Orders'
                : 'Your Shopping Bag'}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-[#800020] text-white'
                      : 'bg-white text-[#4A001F] border border-[#F8DCE5] hover:border-[#800020]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* TAB 1: SHOPPING CART */}
        {activeTab === 'cart' && (
          <div>
            {cartItems.length === 0 ? (
              <div className="text-center py-20 px-6 rounded-2xl bg-[#FFF0F4]/60 border border-[#F8DCE5] max-w-2xl mx-auto">
                <div className="w-24 h-24 mx-auto rounded-full bg-white border border-[#F8DCE5] flex items-center justify-center mb-5 shadow-soft">
                  <ShoppingBag className="w-10 h-10 text-[#800020]" />
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171717]">
                  Your Shopping Bag is Empty
                </h2>
                <p className="text-sm text-neutral-600 mt-2 mb-7 max-w-md mx-auto">
                  Looks like you haven&apos;t added any Stylee pieces yet. Explore our latest
                  eveningwear, coats, and ethnic silk collections.
                </p>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.18em] rounded transition-colors"
                >
                  Continue Shopping <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Bag Items List */}
                <div className="lg:col-span-8 space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.cartKey}
                      className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5 rounded-xl border border-[#F8DCE5] bg-white shadow-soft"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full sm:w-28 h-48 sm:h-36 object-cover rounded-lg bg-[#FFF0F4] shrink-0"
                      />
                      <div className="flex-1 flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] uppercase tracking-wider font-semibold text-[#800020]">
                              {item.category}
                            </p>
                            <h3 className="font-editorial text-lg font-semibold text-[#171717]">
                              {item.name}
                            </h3>
                            <p className="text-xs text-neutral-600 mt-1">
                              Size: <strong>{item.size}</strong> &bull; Color:{' '}
                              <strong>{item.color}</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartKey)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1.5 text-neutral-400 hover:text-[#800020] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                          <div className="inline-flex items-center border border-[#F8DCE5] rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartKey, -1)}
                              aria-label="Decrease quantity"
                              className="px-3 py-1.5 hover:bg-[#FFF0F4] text-[#4A001F]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3.5 text-sm font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartKey, 1)}
                              aria-label="Increase quantity"
                              className="px-3 py-1.5 hover:bg-[#FFF0F4] text-[#4A001F]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="text-base font-bold text-[#4A001F]">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                            {item.originalPrice > item.price && (
                              <span className="block text-xs text-neutral-400 line-through">
                                {formatCurrency(item.originalPrice * item.quantity)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="pt-2">
                    <Link
                      to="/shop"
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#800020] hover:text-[#4A001F]"
                    >
                      &larr; Continue Shopping
                    </Link>
                  </div>
                </div>

                {/* Order Summary & Coupon */}
                <div className="lg:col-span-4 space-y-5">
                  <div className="rounded-xl border border-[#F8DCE5] bg-[#FFF0F4]/60 p-6 space-y-5">
                    <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                      Order Summary
                    </h2>

                    {/* Coupon Form */}
                    <form onSubmit={handleApplyCoupon} className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                        Promo Code
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="e.g. STYLEE30"
                          className="flex-1 px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg focus:border-[#800020] outline-none uppercase"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#4A001F] hover:bg-[#800020] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors"
                        >
                          Apply
                        </button>
                      </div>
                      {couponFeedback && (
                        <p
                          className={`text-xs ${
                            couponFeedback.valid ? 'text-emerald-700' : 'text-[#800020]'
                          }`}
                        >
                          {couponFeedback.message}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['STYLEE30', 'STYLEE20', 'FREESHIP'].map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => applyCoupon(code)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#F8DCE5] text-[11px] font-semibold text-[#800020] hover:bg-[#F8DCE5]"
                          >
                            <Tag className="w-3 h-3" />
                            {code}
                          </button>
                        ))}
                      </div>
                    </form>

                    {/* Breakdown */}
                    <div className="space-y-2.5 pt-4 border-t border-[#F8DCE5] text-sm">
                      <div className="flex justify-between text-neutral-700">
                        <span>Subtotal</span>
                        <span className="font-semibold">{formatCurrency(totals.subtotal)}</span>
                      </div>
                      {totals.productSavings > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>Sale Savings</span>
                          <span>-{formatCurrency(totals.productSavings)}</span>
                        </div>
                      )}
                      {couponCode && totals.appliedCoupon && (
                        <div className="flex justify-between items-center text-[#800020]">
                          <span className="inline-flex items-center gap-1.5">
                            Code ({totals.appliedCoupon.code})
                            <button
                              type="button"
                              onClick={removeCoupon}
                              className="text-[11px] underline text-neutral-500"
                            >
                              remove
                            </button>
                          </span>
                          <span>-{formatCurrency(totals.couponDiscount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-neutral-700">
                        <span>Shipping</span>
                        <span>
                          {totals.shipping === 0
                            ? 'Complimentary'
                            : formatCurrency(totals.shipping)}
                        </span>
                      </div>
                      <div className="flex justify-between text-lg font-bold text-[#4A001F] pt-3 border-t border-[#F8DCE5]">
                        <span>Total</span>
                        <span>{formatCurrency(totals.total)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('checkout')}
                      className="w-full py-3.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      Proceed to Checkout <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CHECKOUT */}
        {activeTab === 'checkout' && (
          <div>
            {cartItems.length === 0 ? (
              <div className="text-center py-16 rounded-2xl bg-[#FFF0F4]/60 border border-[#F8DCE5] max-w-xl mx-auto">
                <h2 className="font-editorial text-2xl font-semibold text-[#4A001F]">
                  Add items before checking out
                </h2>
                <p className="text-sm text-neutral-600 mt-2 mb-6">
                  Your shopping bag is currently empty.
                </p>
                <Link
                  to="/shop"
                  className="px-7 py-3 bg-[#800020] text-white text-xs font-semibold uppercase tracking-wider rounded"
                >
                  Browse Shop
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handlePlaceOrder}
                noValidate
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Shipping & Payment Form */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="rounded-xl border border-[#F8DCE5] p-6 space-y-4">
                    <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                      Shipping Details
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="e.g. Aanya Sharma"
                          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-[#800020] outline-none"
                        />
                        {formErrors.name && (
                          <p className="text-xs text-[#800020] mt-1">{formErrors.name}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="you@example.com"
                          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-[#800020] outline-none"
                        />
                        {formErrors.email && (
                          <p className="text-xs text-[#800020] mt-1">{formErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+1 (555) 234-5678"
                          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-[#800020] outline-none"
                        />
                        {formErrors.phone && (
                          <p className="text-xs text-[#800020] mt-1">{formErrors.phone}</p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                          Shipping Address *
                        </label>
                        <input
                          type="text"
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                          placeholder="Street, Apartment / Suite"
                          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-[#800020] outline-none"
                        />
                        {formErrors.address && (
                          <p className="text-xs text-[#800020] mt-1">{formErrors.address}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                          City *
                        </label>
                        <input
                          type="text"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                          placeholder="New York"
                          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-[#800020] outline-none"
                        />
                        {formErrors.city && (
                          <p className="text-xs text-[#800020] mt-1">{formErrors.city}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                            State *
                          </label>
                          <input
                            type="text"
                            value={form.state}
                            onChange={(e) => setForm({ ...form, state: e.target.value })}
                            placeholder="NY"
                            className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-[#800020] outline-none"
                          />
                          {formErrors.state && (
                            <p className="text-xs text-[#800020] mt-1">{formErrors.state}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                            Postal Code *
                          </label>
                          <input
                            type="text"
                            value={form.postalCode}
                            onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                            placeholder="10013"
                            className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-[#800020] outline-none"
                          />
                          {formErrors.postalCode && (
                            <p className="text-xs text-[#800020] mt-1">
                              {formErrors.postalCode}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Method Selection (Demo Only) */}
                  <div className="rounded-xl border border-[#F8DCE5] p-6 space-y-4">
                    <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                      Payment Method (Demo Showcase)
                    </h2>
                    <p className="text-xs text-neutral-600">
                      This storefront operates in demo mode. No real payment credentials are
                      collected or processed.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {['Cash on Delivery', 'Demo Instant Checkout'].map((method) => {
                        const selected = paymentMethod === method;
                        return (
                          <label
                            key={method}
                            className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                              selected
                                ? 'border-[#800020] bg-[#FFF0F4]'
                                : 'border-neutral-200 hover:border-[#F8DCE5]'
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              checked={selected}
                              onChange={() => setPaymentMethod(method)}
                              className="mt-1 accent-[#800020]"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#171717]">{method}</p>
                              <p className="text-xs text-neutral-500 mt-0.5">
                                {method === 'Cash on Delivery'
                                  ? 'Pay upon doorstep courier arrival'
                                  : 'Simulated instant order confirmation'}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Checkout Order Summary */}
                <div className="lg:col-span-5">
                  <div className="rounded-xl border border-[#F8DCE5] bg-[#FFF0F4]/60 p-6 space-y-5 sticky top-24">
                    <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                      Order Summary ({cartItems.length})
                    </h2>

                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                      {cartItems.map((item) => (
                        <div key={item.cartKey} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-14 h-16 object-cover rounded bg-white shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#171717] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-neutral-500">
                              {item.size} &bull; {item.color} &times; {item.quantity}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-[#4A001F]">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 pt-4 border-t border-[#F8DCE5] text-sm">
                      <div className="flex justify-between text-neutral-700">
                        <span>Subtotal</span>
                        <span>{formatCurrency(totals.subtotal)}</span>
                      </div>
                      {totals.couponDiscount > 0 && (
                        <div className="flex justify-between text-[#800020]">
                          <span>Promo ({totals.appliedCoupon?.code})</span>
                          <span>-{formatCurrency(totals.couponDiscount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-neutral-700">
                        <span>Shipping</span>
                        <span>
                          {totals.shipping === 0
                            ? 'Complimentary'
                            : formatCurrency(totals.shipping)}
                        </span>
                      </div>
                      <div className="flex justify-between text-lg font-bold text-[#4A001F] pt-3 border-t border-[#F8DCE5]">
                        <span>Order Total</span>
                        <span>{formatCurrency(totals.total)}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-lg transition-colors shadow-soft"
                    >
                      Place Demo Order
                    </button>

                    <div className="flex items-center justify-center gap-2 text-xs text-neutral-500">
                      <ShieldCheck className="w-4 h-4 text-[#800020]" />
                      <span>Instant demo confirmation &amp; LocalStorage tracking</span>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: ORDER CONFIRMATION */}
        {activeTab === 'confirmation' && confirmedOrder && (
          <div className="max-w-2xl mx-auto rounded-2xl border border-[#F8DCE5] bg-[#FFF0F4]/50 p-8 sm:p-10 text-center space-y-6 shadow-editorial">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#800020] text-white flex items-center justify-center animate-check-pop shadow-lg">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
                Thank You For Shopping With Stylee
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#4A001F]">
                Order #{confirmedOrder.id}
              </h2>
              <p className="text-sm text-neutral-600 inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#800020]" />
                {confirmedOrder.estimatedDelivery}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-[#F8DCE5] p-5 text-left space-y-4">
              <div className="text-xs text-neutral-600 space-y-1 pb-3 border-b border-neutral-100">
                <p>
                  <strong className="text-[#171717]">Delivering To:</strong>{' '}
                  {confirmedOrder.customer.name}
                </p>
                <p>
                  {confirmedOrder.customer.address}, {confirmedOrder.customer.city},{' '}
                  {confirmedOrder.customer.state} {confirmedOrder.customer.postalCode}
                </p>
                <p>
                  <strong className="text-[#171717]">Payment:</strong>{' '}
                  {confirmedOrder.paymentMethod}
                </p>
              </div>

              <div className="space-y-2.5">
                {confirmedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span>
                      {item.name} ({item.size}, {item.color}) &times; {item.quantity}
                    </span>
                    <span className="font-semibold text-[#4A001F]">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-neutral-100 flex justify-between font-bold text-[#4A001F]">
                <span>Total Paid (Demo)</span>
                <span>{formatCurrency(confirmedOrder.totals.total)}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="px-6 py-3 border border-[#800020] text-[#800020] hover:bg-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
              >
                View My Orders
              </button>
              <Link
                to="/shop"
                className="px-7 py-3 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {/* TAB 4: MY ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-5 max-w-4xl mx-auto">
            {orders.length === 0 ? (
              <div className="text-center py-16 rounded-2xl bg-[#FFF0F4]/60 border border-[#F8DCE5]">
                <Package className="w-10 h-10 text-[#800020] mx-auto mb-3" />
                <h2 className="font-editorial text-2xl font-semibold text-[#4A001F]">
                  No Orders Yet
                </h2>
                <p className="text-sm text-neutral-600 mt-1 mb-6">
                  Your placed demo orders will appear here.
                </p>
                <Link
                  to="/shop"
                  className="px-6 py-3 bg-[#800020] text-white text-xs font-semibold uppercase tracking-wider rounded"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const canCancel =
                  order.status === 'Processing' || order.status === 'Confirmed';
                const statusColor =
                  order.status === 'Cancelled'
                    ? 'bg-neutral-100 text-neutral-600'
                    : order.status === 'Delivered'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-[#FFF0F4] text-[#800020]';

                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#F8DCE5] bg-white p-5 sm:p-6 shadow-soft space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-editorial text-xl font-semibold text-[#171717]">
                            {order.id}
                          </h3>
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-semibold ${statusColor}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-1">
                          Placed{' '}
                          {new Date(order.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}{' '}
                          &bull; {order.items.length}{' '}
                          {order.items.length === 1 ? 'item' : 'items'} &bull;{' '}
                          {order.paymentMethod}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-[#4A001F]">
                          {formatCurrency(order.totals.total)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderId(isExpanded ? null : order.id)
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFF0F4] hover:bg-[#F8DCE5] text-[#4A001F] text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {isExpanded ? 'Hide Details' : 'View Details'}
                        </button>
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => cancelOrder(order.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-neutral-300 hover:border-[#800020] text-xs font-semibold text-neutral-700 hover:text-[#800020] transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-4 border-t border-neutral-100 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-600 bg-[#FFF0F4]/40 p-4 rounded-lg">
                          <div>
                            <p className="font-semibold text-[#4A001F] uppercase tracking-wider mb-1">
                              Delivery Address
                            </p>
                            <p>{order.customer.name}</p>
                            <p>{order.customer.address}</p>
                            <p>
                              {order.customer.city}, {order.customer.state}{' '}
                              {order.customer.postalCode}
                            </p>
                          </div>
                          <div>
                            <p className="font-semibold text-[#4A001F] uppercase tracking-wider mb-1">
                              Delivery Status
                            </p>
                            <p>{order.estimatedDelivery}</p>
                            <p className="mt-1">Contact: {order.customer.phone}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {order.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-3 text-sm"
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-12 h-14 object-cover rounded bg-[#FFF0F4]"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-[#171717] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-neutral-500">
                                  Size {item.size} &bull; {item.color} &times;{' '}
                                  {item.quantity}
                                </p>
                              </div>
                              <span className="font-semibold text-[#4A001F]">
                                {formatCurrency(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
