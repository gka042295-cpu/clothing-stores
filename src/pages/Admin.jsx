import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Database,
  RefreshCw,
  Package,
  ShoppingBag,
  Users,
  MessageSquare,
  Mail,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  Search,
  DollarSign,
  Edit3,
  Save,
  X,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  KeyRound,
} from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, COLOR_PALETTE } from '../data/products';
import {
  createAdminUserInDb,
  deleteReviewInDb,
  fetchProfilesFromDb,
  fetchReviewsFromDb,
  fetchSubscribersFromDb,
  loginAdmin,
} from '../services/supabaseApi';
import { formatCurrency } from '../utils/priceCalculator';

const ORDER_STATUSES = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const COLLECTIONS = ['Summer', 'Winter', 'Party Wear', 'Ethnic', 'Casual', 'Premium'];

const EMPTY_PRODUCT_FORM = {
  name: '',
  category: 'Women',
  collection: 'Premium',
  price: '',
  originalPrice: '',
  stock: '15',
  imageUrl: '/images/cat-women.jpg',
  description: '',
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  colorName: 'Burgundy',
  featured: true,
  newArrival: true,
  bestSeller: false,
  onSale: true,
};

const ADMIN_SESSION_KEY = 'stylee_admin_session_v1';

export default function Admin() {
  const {
    products,
    dbStatus,
    refreshProducts,
    seedCatalogToDb,
    addProduct,
    editProduct,
    removeProduct,
  } = useProducts();
  const { orders, updateOrderStatus, refreshOrders } = useCart();
  const { showToast } = useToast();

  // Admin Authentication State
  const [adminSession, setAdminSession] = useState(() => {
    try {
      const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Add new admin form
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');

  const [activeTab, setActiveTab] = useState('overview');
  const [subscribers, setSubscribers] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [syncing, setSyncing] = useState(false);

  // Orders filter
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Product form & inline edit
  const [showAddForm, setShowAddForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ price: '', stock: '' });

  const loadAdminTables = useCallback(async () => {
    setSyncing(true);
    try {
      await Promise.all([refreshProducts(), refreshOrders()]);
      const [subsRes, profRes, revRes] = await Promise.allSettled([
        fetchSubscribersFromDb(),
        fetchProfilesFromDb(),
        fetchReviewsFromDb(),
      ]);
      if (subsRes.status === 'fulfilled') setSubscribers(subsRes.value);
      if (profRes.status === 'fulfilled') setProfiles(profRes.value);
      if (revRes.status === 'fulfilled') setReviews(revRes.value);
    } finally {
      setSyncing(false);
    }
  }, [refreshOrders, refreshProducts]);

  useEffect(() => {
    if (adminSession) {
      loadAdminTables();
    }
  }, [adminSession, loadAdminTables]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const session = await loginAdmin({ email: loginEmail, password: loginPassword });
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
      setAdminSession(session);
      showToast(`Welcome back, ${session.fullName}`, 'success');
    } catch (err) {
      setLoginError(err.message || 'Authentication failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAdminSession(null);
    setLoginPassword('');
    showToast('Signed out of Admin Portal', 'info');
  };

  const handleCreateAdminUser = async (e) => {
    e.preventDefault();
    if (!newAdminEmail.trim() || newAdminPass.length < 6) {
      showToast('Enter a valid email and password (min 6 chars).', 'error');
      return;
    }
    try {
      await createAdminUserInDb({
        email: newAdminEmail,
        password: newAdminPass,
        fullName: newAdminName,
      });
      setNewAdminEmail('');
      setNewAdminName('');
      setNewAdminPass('');
      showToast('New admin user added to Supabase!', 'success');
    } catch (err) {
      showToast(`Failed to create admin: ${err.message}`, 'error');
    }
  };

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const revenue = validOrders.reduce((s, o) => s + (Number(o.totals?.total) || 0), 0);
    const lowStock = products.filter((p) => p.stock <= 8);
    return {
      revenue,
      ordersCount: orders.length,
      productsCount: products.length,
      subscribersCount: subscribers.length,
      reviewsCount: reviews.length,
      profilesCount: profiles.length,
      lowStock,
    };
  }, [orders, products, subscribers, reviews, profiles]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        (o.customer?.name || '').toLowerCase().includes(q) ||
        (o.customer?.email || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    const price = Number(productForm.price);
    const originalPrice = Number(productForm.originalPrice) || price;
    if (!productForm.name.trim() || !price || price <= 0) {
      showToast('Please enter product name and a valid price.', 'error');
      return;
    }
    const colorObj =
      COLOR_PALETTE.find((c) => c.name === productForm.colorName) || COLOR_PALETTE[0];
    const discount =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

    await addProduct({
      name: productForm.name.trim(),
      category: productForm.category,
      collection: productForm.collection,
      description:
        productForm.description.trim() ||
        'Crafted in our Stylee Atelier with signature tailoring and soft luxury finish.',
      price,
      originalPrice,
      discount,
      images: [productForm.imageUrl.trim() || '/images/cat-women.jpg', '/images/hero-editorial.jpg'],
      sizes: productForm.sizes.length ? productForm.sizes : ['S', 'M', 'L'],
      colors: [colorObj],
      rating: 4.9,
      reviewsCount: 0,
      reviews: [],
      stock: Number(productForm.stock) || 15,
      featured: productForm.featured,
      newArrival: productForm.newArrival,
      bestSeller: productForm.bestSeller,
      onSale: productForm.onSale || discount > 0,
    });

    setProductForm(EMPTY_PRODUCT_FORM);
    setShowAddForm(false);
  };

  const handleSaveInlineEdit = async (id) => {
    await editProduct(id, {
      price: Number(editDraft.price),
      stock: Number(editDraft.stock),
    });
    setEditingId(null);
  };

  const handleDeleteReview = async (id) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    try {
      await deleteReviewInDb(id);
      showToast('Review deleted from database', 'info');
    } catch (err) {
      showToast(`Delete failed: ${err.message}`, 'error');
    }
  };

  const toggleSize = (sz) => {
    setProductForm((prev) => {
      const exists = prev.sizes.includes(sz);
      return {
        ...prev,
        sizes: exists ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz],
      };
    });
  };

  const adminTabs = [
    { id: 'overview', label: 'Overview', Icon: Database },
    { id: 'orders', label: `Orders (${orders.length})`, Icon: Package },
    { id: 'products', label: `Products (${products.length})`, Icon: ShoppingBag },
    { id: 'reviews', label: `Reviews (${reviews.length})`, Icon: MessageSquare },
    {
      id: 'audience',
      label: `Subscribers & Members (${subscribers.length + profiles.length})`,
      Icon: Users,
    },
  ];

  if (!adminSession) {
    return (
      <div className="min-h-[82vh] bg-gradient-to-b from-[#FFF0F4] via-white to-[#FFF0F4] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#F8DCE5] shadow-editorial overflow-hidden">
          <div className="bg-[#4A001F] text-white px-7 py-6 text-center space-y-1.5">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F8DCE5]/15 border border-[#F8DCE5]/40 flex items-center justify-center mb-2">
              <Lock className="w-5 h-5 text-[#F8DCE5]" />
            </div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#F8DCE5] font-semibold">
              STYLEE ATELIER
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold">
              Admin Portal Sign In
            </h1>
            <p className="text-xs text-white/75">
              Enter your administrator Email ID and Password to manage orders, products, and
              database records.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="p-7 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#4A001F] mb-1.5"
              >
                Admin Email ID
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@stylee.atelier"
                className="w-full px-3.5 py-2.5 text-sm border border-[#F8DCE5] rounded-lg focus:border-[#800020] outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#4A001F] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#F8DCE5] rounded-lg focus:border-[#800020] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#800020]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-medium text-[#800020] bg-[#FFF0F4] border border-[#F8DCE5] rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 bg-[#800020] hover:bg-[#4A001F] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-lg transition-colors"
            >
              {loggingIn ? 'Verifying...' : 'Sign In to Admin Portal'}
            </button>

            <div className="pt-3 border-t border-neutral-100 bg-[#FFF0F4]/60 rounded-xl p-3.5 text-xs text-neutral-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#4A001F] inline-flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#800020]" />
                  Default Admin Credentials
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail('admin@stylee.atelier');
                    setLoginPassword('Stylee@2026');
                    setLoginError('');
                  }}
                  className="text-[11px] font-semibold text-[#800020] underline"
                >
                  Auto-fill
                </button>
              </div>
              <p>
                Email: <strong className="text-[#171717]">admin@stylee.atelier</strong>
              </p>
              <p>
                Password: <strong className="text-[#171717]">Stylee@2026</strong>
              </p>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Header & Supabase Connection Status */}
      <section className="bg-[#4A001F] text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F8DCE5]">
                Stylee Atelier Operations
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold mt-1">
                Admin Panel &amp; Supabase Database
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${
                  dbStatus.tablesReady
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                    : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                }`}
              >
                {dbStatus.tablesReady ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                <span>{dbStatus.message}</span>
              </div>

              <button
                type="button"
                onClick={loadAdminTables}
                disabled={syncing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                Sync Now
              </button>

              {dbStatus.tablesReady && (
                <button
                  type="button"
                  onClick={seedCatalogToDb}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F8DCE5] hover:bg-white text-[#4A001F] text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <UploadCloud className="w-4 h-4" />
                  Seed 28 Products
                </button>
              )}

              <button
                type="button"
                onClick={handleAdminLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/30 hover:bg-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>

          <p className="text-xs text-[#F8DCE5]">
            Signed in as <strong>{adminSession.email}</strong> ({adminSession.role})
          </p>

          {!dbStatus.tablesReady && (
            <div className="rounded-xl bg-white/10 border border-[#F8DCE5]/30 p-4 text-xs sm:text-sm text-[#FFF0F4]">
              <strong>Setup Step:</strong> Open your Supabase Dashboard &rarr;{' '}
              <strong>SQL Editor</strong> and run the script in{' '}
              <code className="bg-black/30 px-1.5 py-0.5 rounded">supabase/schema.sql</code> to
              create all tables (`products`, `orders`, `product_reviews`, `newsletter_subscribers`,
              `customer_profiles`, `coupons`), then click <strong>Sync Now</strong> and{' '}
              <strong>Seed 28 Products</strong>.
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 pt-2">
            {adminTabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  activeTab === id
                    ? 'bg-white text-[#4A001F]'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                {
                  label: 'Total Revenue',
                  value: formatCurrency(metrics.revenue),
                  Icon: DollarSign,
                },
                { label: 'Total Orders', value: metrics.ordersCount, Icon: Package },
                { label: 'Catalog Pieces', value: metrics.productsCount, Icon: ShoppingBag },
                { label: 'Subscribers', value: metrics.subscribersCount, Icon: Mail },
                { label: 'Live Reviews', value: metrics.reviewsCount, Icon: MessageSquare },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-5 rounded-xl bg-[#FFF0F4]/60 border border-[#F8DCE5] space-y-2"
                >
                  <stat.Icon className="w-5 h-5 text-[#800020]" />
                  <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#4A001F]">
                    {stat.value}
                  </p>
                  <p className="text-xs uppercase tracking-wider text-neutral-600 font-medium">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Orders */}
              <div className="rounded-xl border border-[#F8DCE5] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-xl font-semibold text-[#171717]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#800020] hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                <div className="space-y-3">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-[#FFF0F4]/50 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#171717]">
                          {o.id} &bull; {o.customer?.name}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {o.customer?.email} &bull; {o.status}
                        </p>
                      </div>
                      <span className="font-bold text-[#4A001F]">
                        {formatCurrency(o.totals?.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Low Stock Alerts */}
              <div className="rounded-xl border border-[#F8DCE5] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-xl font-semibold text-[#171717]">
                    Low Stock Pieces (&le; 8 units)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-semibold text-[#800020] hover:underline"
                  >
                    Update Inventory
                  </button>
                </div>
                {metrics.lowStock.length === 0 ? (
                  <p className="text-sm text-neutral-500">All products are well stocked.</p>
                ) : (
                  <div className="space-y-2.5">
                    {metrics.lowStock.slice(0, 6).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-[#F8DCE5] text-sm"
                      >
                        <span className="font-medium text-[#171717] truncate pr-3">{p.name}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0F4] text-[#800020] text-xs font-bold shrink-0">
                          {p.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#800020] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ID, customer name, or email..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[#F8DCE5] rounded-lg focus:border-[#800020] outline-none"
                />
              </div>

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="px-3.5 py-2 text-sm border border-[#F8DCE5] rounded-lg bg-white outline-none focus:border-[#800020]"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-[#F8DCE5] p-5 bg-white shadow-soft space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-editorial text-xl font-semibold text-[#4A001F]">
                          {order.id}
                        </h3>
                        <span className="text-xs text-neutral-500">
                          {new Date(order.date).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-[#171717] mt-1 font-medium">
                        {order.customer?.name} &bull; {order.customer?.email} &bull;{' '}
                        {order.customer?.phone}
                      </p>
                      <p className="text-xs text-neutral-600 mt-0.5">
                        {order.customer?.address}, {order.customer?.city}, {order.customer?.state}{' '}
                        {order.customer?.postalCode} &bull; Payment: {order.paymentMethod}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-[#4A001F]">
                        {formatCurrency(order.totals?.total)}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        aria-label={`Update status for ${order.id}`}
                        className="px-3 py-2 text-xs font-semibold rounded-lg border border-[#800020] bg-[#FFF0F4] text-[#4A001F] outline-none"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-neutral-100 flex flex-wrap gap-3">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#FFF0F4]/50 border border-[#F8DCE5] text-xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-9 h-10 object-cover rounded"
                        />
                        <div>
                          <p className="font-semibold text-[#171717]">{item.name}</p>
                          <p className="text-neutral-600">
                            {item.size} &bull; {item.color} &times; {item.quantity} (
                            {formatCurrency(item.price)})
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-semibold text-[#171717]">
                Catalog &amp; Inventory ({products.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.15em] rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                {showAddForm ? 'Close Form' : 'Add Product'}
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleCreateProduct}
                className="rounded-xl border border-[#800020]/30 bg-[#FFF0F4]/50 p-6 space-y-4"
              >
                <h3 className="font-editorial text-xl font-semibold text-[#4A001F]">
                  New Garment / Accessory
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      placeholder="e.g. Burgundy Silk Wrap Coat"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none focus:border-[#800020]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Category
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({ ...productForm, category: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Collection
                    </label>
                    <select
                      value={productForm.collection}
                      onChange={(e) =>
                        setProductForm({ ...productForm, collection: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    >
                      {COLLECTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Sale Price ($) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      placeholder="149"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Original Price ($)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={productForm.originalPrice}
                      onChange={(e) =>
                        setProductForm({ ...productForm, originalPrice: e.target.value })
                      }
                      placeholder="195"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Primary Color
                    </label>
                    <select
                      value={productForm.colorName}
                      onChange={(e) =>
                        setProductForm({ ...productForm, colorName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    >
                      {COLOR_PALETTE.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={productForm.imageUrl}
                      onChange={(e) =>
                        setProductForm({ ...productForm, imageUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Sizes
                    </label>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['XS', 'S', 'M', 'L', 'XL', 'One Size'].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold ${
                            productForm.sizes.includes(sz)
                              ? 'bg-[#800020] text-white'
                              : 'bg-white border border-[#F8DCE5] text-[#4A001F]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm({ ...productForm, description: e.target.value })
                      }
                      placeholder="Fabric details, tailoring silhouette, and care..."
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 text-xs font-semibold text-neutral-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-wider rounded-lg"
                  >
                    Save Product to Database
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#F8DCE5]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FFF0F4] text-[#4A001F] text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Featured</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {products.map((p) => {
                    const isEditing = editingId === p.id;
                    return (
                      <tr key={p.id} className="hover:bg-[#FFF0F4]/30">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images?.[0]}
                              alt={p.name}
                              className="w-10 h-12 object-cover rounded bg-[#FFF0F4] shrink-0"
                            />
                            <div>
                              <p className="font-medium text-[#171717]">{p.name}</p>
                              <p className="text-xs text-neutral-500">{p.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-neutral-600">
                          {p.category} &bull; {p.collection}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#4A001F]">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editDraft.price}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, price: e.target.value }))
                              }
                              className="w-20 px-2 py-1 border border-[#800020] rounded text-sm"
                            />
                          ) : (
                            formatCurrency(p.price)
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editDraft.stock}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, stock: e.target.value }))
                              }
                              className="w-16 px-2 py-1 border border-[#800020] rounded text-sm"
                            />
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                p.stock <= 8
                                  ? 'bg-[#FFF0F4] text-[#800020]'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {p.stock}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => editProduct(p.id, { featured: !p.featured })}
                            className={`px-2.5 py-1 rounded text-xs font-semibold ${
                              p.featured
                                ? 'bg-[#800020] text-white'
                                : 'bg-neutral-100 text-neutral-600'
                            }`}
                          >
                            {p.featured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveInlineEdit(p.id)}
                                aria-label="Save product"
                                className="p-1.5 rounded bg-emerald-600 text-white"
                              >
                                <Save className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                aria-label="Cancel edit"
                                className="p-1.5 rounded bg-neutral-200 text-neutral-700"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(p.id);
                                  setEditDraft({ price: String(p.price), stock: String(p.stock) });
                                }}
                                aria-label={`Edit ${p.name}`}
                                className="p-1.5 rounded hover:bg-[#FFF0F4] text-[#4A001F]"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeProduct(p.id)}
                                aria-label={`Delete ${p.name}`}
                                className="p-1.5 rounded hover:bg-[#FFF0F4] text-neutral-400 hover:text-[#800020]"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#171717]">
              Submitted Product Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <div className="p-10 text-center rounded-xl bg-[#FFF0F4]/60 border border-[#F8DCE5] text-sm text-neutral-600">
                No database reviews yet. Submit one from any product&apos;s Quick View modal to
                see it appear here live.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-xl border border-[#F8DCE5] bg-white flex justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#800020]">
                        {rev.product_name} ({rev.rating}★)
                      </p>
                      <p className="font-semibold text-[#171717]">{rev.author_name}</p>
                      <p className="text-sm text-neutral-600">{rev.comment}</p>
                      <p className="text-[11px] text-neutral-400">
                        {new Date(rev.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      aria-label="Delete review"
                      className="p-2 h-fit text-neutral-400 hover:text-[#800020]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SUBSCRIBERS & MEMBER PROFILES */}
        {activeTab === 'audience' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-xl border border-[#F8DCE5] p-6 space-y-4">
              <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                Newsletter Subscribers ({subscribers.length})
              </h2>
              {subscribers.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  No newsletter emails recorded in Supabase yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {subscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-[#FFF0F4]/50 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#171717]">{sub.email}</p>
                        <p className="text-xs text-neutral-500">
                          Promo: {sub.promo_code} &bull;{' '}
                          {new Date(sub.subscribed_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#800020]">Active</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#F8DCE5] p-6 space-y-4">
              <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                Member Profiles ({profiles.length})
              </h2>
              {profiles.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  No member profiles saved in Supabase yet. Edit profile in the Account drawer.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {profiles.map((prof) => (
                    <div
                      key={prof.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-[#F8DCE5] text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#171717]">{prof.full_name}</p>
                        <p className="text-xs text-neutral-500">{prof.email}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#FFF0F4] text-[#800020] text-xs font-semibold">
                        {prof.tier}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Another Admin Account */}
            <form
              onSubmit={handleCreateAdminUser}
              className="lg:col-span-2 rounded-xl border border-[#F8DCE5] bg-[#FFF0F4]/40 p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#800020]" />
                <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                  Add Admin Portal Account
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Admin Name"
                  className="px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none focus:border-[#800020]"
                />
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="new.admin@stylee.atelier"
                  className="px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none focus:border-[#800020]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newAdminPass}
                  onChange={(e) => setNewAdminPass(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="px-3 py-2 text-sm bg-white border border-[#F8DCE5] rounded-lg outline-none focus:border-[#800020]"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors"
                >
                  Create Admin User
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
