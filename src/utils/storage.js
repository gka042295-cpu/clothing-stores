const STORAGE_KEYS = {
  CART: 'stylee_cart_v1',
  WISHLIST: 'stylee_wishlist_v1',
  ORDERS: 'stylee_orders_v1',
  COUPON: 'stylee_coupon_v1',
  RECENTLY_VIEWED: 'stylee_recently_viewed_v1',
  NEWSLETTER: 'stylee_newsletter_v1',
  PROFILE: 'stylee_profile_v1',
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}

export function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage restriction errors cleanly
  }
}

export { STORAGE_KEYS };
