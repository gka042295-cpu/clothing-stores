import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ProductsProvider, useProducts } from './context/ProductsContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ProductQuickViewModal from './components/ProductQuickViewModal';
import ToastContainer from './components/ToastContainer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Collections from './pages/Collections';
import CheckoutOrders from './pages/CheckoutOrders';
import Admin from './pages/Admin';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function StoreShell() {
  const { products } = useProducts();
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171717]">
      <ScrollToTop />
      <Navbar products={products} onQuickView={setQuickViewProduct} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home onQuickView={setQuickViewProduct} />} />
          <Route path="/shop" element={<Shop onQuickView={setQuickViewProduct} />} />
          <Route
            path="/collections"
            element={<Collections onQuickView={setQuickViewProduct} />}
          />
          <Route path="/cart" element={<CheckoutOrders />} />
          <Route path="/checkout" element={<CheckoutOrders />} />
          <Route path="/orders" element={<CheckoutOrders />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home onQuickView={setQuickViewProduct} />} />
        </Routes>
      </main>

      <Footer />
      <CartDrawer />
      <ProductQuickViewModal
        product={quickViewProduct}
        allProducts={products}
        onClose={() => setQuickViewProduct(null)}
        onSelectProduct={setQuickViewProduct}
      />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ProductsProvider>
          <WishlistProvider>
            <CartProvider>
              <StoreShell />
            </CartProvider>
          </WishlistProvider>
        </ProductsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
