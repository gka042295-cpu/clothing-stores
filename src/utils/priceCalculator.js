export const COUPONS = {
  STYLEE30: {
    code: 'STYLEE30',
    type: 'percent',
    value: 30,
    minSubtotal: 80,
    label: 'FLAT 30% OFF First Order',
  },
  STYLEE20: {
    code: 'STYLEE20',
    type: 'percent',
    value: 20,
    minSubtotal: 0,
    label: '20% OFF Seasonal Edit',
  },
  WELCOME15: {
    code: 'WELCOME15',
    type: 'fixed',
    value: 15,
    minSubtotal: 60,
    label: '$15 OFF Orders Over $60',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'freeship',
    value: 0,
    minSubtotal: 0,
    label: 'Complimentary Express Shipping',
  },
};

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_FEE = 12;

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `$${num.toFixed(2)}`;
}

export function validateCoupon(rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, message: 'Please enter a promo code.' };
  }
  const coupon = COUPONS[code];
  if (!coupon) {
    return {
      valid: false,
      message: 'Invalid code. Try STYLEE30, STYLEE20, WELCOME15, or FREESHIP.',
    };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      message: `${coupon.code} requires a minimum subtotal of ${formatCurrency(coupon.minSubtotal)}.`,
    };
  }
  return { valid: true, coupon, message: `${coupon.label} applied!` };
}

export function calculateOrderTotals(items, activeCouponCode = null) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const originalSubtotal = items.reduce(
    (sum, item) => sum + (item.originalPrice || item.price) * item.quantity,
    0
  );
  const productSavings = Math.max(0, originalSubtotal - subtotal);

  let couponDiscount = 0;
  let freeShippingByCoupon = false;
  const coupon = activeCouponCode ? COUPONS[activeCouponCode] : null;

  if (coupon && subtotal >= coupon.minSubtotal) {
    if (coupon.type === 'percent') {
      couponDiscount = Math.round(((subtotal * coupon.value) / 100) * 100) / 100;
    } else if (coupon.type === 'fixed') {
      couponDiscount = Math.min(subtotal, coupon.value);
    } else if (coupon.type === 'freeship') {
      freeShippingByCoupon = true;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const shipping =
    items.length === 0
      ? 0
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD || freeShippingByCoupon
      ? 0
      : STANDARD_SHIPPING_FEE;

  const total = Math.max(0, discountedSubtotal + shipping);
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);

  return {
    subtotal,
    originalSubtotal,
    productSavings,
    couponDiscount,
    shipping,
    total,
    amountToFreeShipping,
    appliedCoupon: coupon && subtotal >= coupon.minSubtotal ? coupon : null,
  };
}
