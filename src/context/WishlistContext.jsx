import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(() =>
    loadFromStorage(STORAGE_KEYS.WISHLIST, [])
  );
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.WISHLIST, wishlistIds);
  }, [wishlistIds]);

  const isInWishlist = useCallback(
    (productId) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (product) => {
      const id = typeof product === 'object' ? product.id : product;
      const name = typeof product === 'object' ? product.name : 'Item';
      setWishlistIds((prev) => {
        const exists = prev.includes(id);
        if (exists) {
          showToast(`${name} removed from wishlist`, 'info');
          return prev.filter((item) => item !== id);
        }
        showToast(`${name} saved to wishlist`, 'success');
        return [id, ...prev];
      });
    },
    [showToast]
  );

  const removeFromWishlist = useCallback(
    (productId, productName = 'Item') => {
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      showToast(`${productName} removed from wishlist`, 'info');
    },
    [showToast]
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistCount: wishlistIds.length,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        isWishlistOpen,
        setIsWishlistOpen,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
