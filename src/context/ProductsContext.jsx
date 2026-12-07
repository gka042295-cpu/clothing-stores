import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { products as seedProducts } from '../data/products';
import {
  checkBackendHealth,
  createProductInDb,
  deleteProductInDb,
  fetchProductsFromDb,
  updateProductInDb,
  upsertProductsBatch,
} from '../services/supabaseApi';
import { useToast } from './ToastContext';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(seedProducts);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [dbStatus, setDbStatus] = useState({
    checked: false,
    connected: false,
    tablesReady: false,
    seededInDb: false,
    message: 'Checking Supabase connection...',
  });
  const { showToast } = useToast();

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const health = await checkBackendHealth();
      if (!health.tablesReady) {
        setDbStatus({
          checked: true,
          connected: health.connected,
          tablesReady: false,
          seededInDb: false,
          message: health.message,
        });
        return;
      }

      const dbRows = await fetchProductsFromDb();
      if (dbRows.length > 0) {
        setProducts(dbRows);
        setDbStatus({
          checked: true,
          connected: true,
          tablesReady: true,
          seededInDb: true,
          message: `Synced ${dbRows.length} products from Supabase`,
        });
      } else {
        setDbStatus({
          checked: true,
          connected: true,
          tablesReady: true,
          seededInDb: false,
          message: 'Tables ready — products table is empty (using local catalog until seeded).',
        });
      }
    } catch (err) {
      setDbStatus({
        checked: true,
        connected: false,
        tablesReady: false,
        seededInDb: false,
        message: err.message || 'Using local catalog fallback',
      });
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const seedCatalogToDb = useCallback(async () => {
    try {
      const synced = await upsertProductsBatch(seedProducts);
      if (synced.length > 0) {
        setProducts(synced);
        setDbStatus((prev) => ({
          ...prev,
          connected: true,
          tablesReady: true,
          seededInDb: true,
          message: `Seeded ${synced.length} products to Supabase`,
        }));
      }
      showToast(`Seeded ${synced.length || seedProducts.length} products to Supabase!`, 'success');
      return true;
    } catch (err) {
      showToast(`Failed to seed products: ${err.message}`, 'error');
      return false;
    }
  }, [showToast]);

  const addProduct = useCallback(
    async (newProduct) => {
      const id =
        newProduct.id?.trim() ||
        `sty-custom-${Date.now().toString().slice(-5)}`;
      const payload = { ...newProduct, id };
      try {
        const created = await createProductInDb(payload);
        setProducts((prev) => [created, ...prev]);
        showToast(`Product "${created.name}" saved to Supabase`, 'success');
        return created;
      } catch (err) {
        // Local fallback if DB table isn't created yet
        setProducts((prev) => [payload, ...prev]);
        showToast(`Saved locally (Supabase: ${err.message})`, 'info');
        return payload;
      }
    },
    [showToast]
  );

  const editProduct = useCallback(
    async (id, patch) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
      );
      try {
        const updated = await updateProductInDb(id, patch);
        if (updated) {
          setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
        }
        showToast('Product updated in Supabase', 'success');
      } catch (err) {
        showToast(`Updated locally (Supabase: ${err.message})`, 'info');
      }
    },
    [showToast]
  );

  const removeProduct = useCallback(
    async (id) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      try {
        await deleteProductInDb(id);
        showToast('Product deleted from Supabase', 'info');
      } catch (err) {
        showToast(`Removed locally (Supabase: ${err.message})`, 'info');
      }
    },
    [showToast]
  );

  return (
    <ProductsContext.Provider
      value={{
        products,
        loadingProducts,
        dbStatus,
        refreshProducts,
        seedCatalogToDb,
        addProduct,
        editProduct,
        removeProduct,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return ctx;
}
