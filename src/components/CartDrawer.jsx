import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, FREE_SHIPPING_THRESHOLD } from '../utils/priceCalculator';

export default function CartDrawer() {
  const {
    cartItems,
    itemCount,
    totals,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round(((totals.subtotal - totals.couponDiscount) / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={() => setIsCartOpen(false)}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#F8DCE5] bg-[#FFF0F4] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
              Shopping Bag
            </h2>
            <p className="text-xs text-neutral-600 mt-0.5">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 rounded-full hover:bg-white text-[#4A001F] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cartItems.length > 0 && (
          <div className="px-6 py-3 bg-white border-b border-neutral-100">
            <div className="flex items-center gap-2 text-xs text-[#4A001F] mb-1.5">
              <Truck className="w-4 h-4 text-[#800020] shrink-0" />
              {totals.amountToFreeShipping > 0 ? (
                <span>
                  Add <strong>{formatCurrency(totals.amountToFreeShipping)}</strong> more for
                  complimentary express shipping
                </span>
              ) : (
                <span className="font-semibold text-emerald-700">
                  You unlocked complimentary express shipping!
                </span>
              )}
            </div>
            <div className="h-1.5 w-full bg-[#FFF0F4] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#800020] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-14 px-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-[#FFF0F4] border border-[#F8DCE5] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-[#800020]" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#171717]">
                Your Stylee bag is empty
              </h3>
              <p className="text-sm text-neutral-500 mt-2 mb-6 max-w-xs mx-auto">
                Discover tailored coats, burgundy silks, and handcrafted ethnic pieces waiting to
                be styled.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="px-7 py-3 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.cartKey}
                className="flex gap-4 pb-4 border-b border-neutral-100"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-24 object-cover rounded-md bg-[#FFF0F4] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#171717] truncate">
                        {item.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartKey)}
                        aria-label={`Remove ${item.name}`}
                        className="text-neutral-400 hover:text-[#800020] transition-colors p-0.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Size: <strong className="text-[#171717]">{item.size}</strong> &bull;{' '}
                      {item.color}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#F8DCE5] rounded">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 hover:bg-[#FFF0F4] text-[#4A001F]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 hover:bg-[#FFF0F4] text-[#4A001F]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-[#4A001F]">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-[#F8DCE5] bg-[#FFF0F4]/60 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-semibold text-[#171717]">
                  {formatCurrency(totals.subtotal)}
                </span>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-[#800020]">
                  <span>Promo ({totals.appliedCoupon?.code})</span>
                  <span>-{formatCurrency(totals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Estimated Shipping</span>
                <span>
                  {totals.shipping === 0 ? 'Complimentary' : formatCurrency(totals.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#4A001F] pt-2 border-t border-[#F8DCE5]">
                <span>Total</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/cart');
                }}
                className="py-3 px-4 border border-[#800020] text-[#800020] hover:bg-white text-xs font-semibold uppercase tracking-[0.14em] rounded transition-colors"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 px-4 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                Checkout <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
