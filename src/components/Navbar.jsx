import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  Trash2,
  Package,
  Tag,
} from 'lucide-react';
import StyleeLogo from './StyleeLogo';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/priceCalculator';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { upsertProfileInDb } from '../services/supabaseApi';
import { Shield } from 'lucide-react';

const ANNOUNCEMENTS = [
  'FLAT 30% OFF ON YOUR FIRST ORDER — CODE: STYLEE30',
  'COMPLIMENTARY EXPRESS SHIPPING ON ORDERS OVER $150',
  'LIMITED EDITION BURGUNDY ATELIER DROP — SHOP NOW',
];

export default function Navbar({ products = [], onQuickView }) {
  const { itemCount, setIsCartOpen, orders, recentlyViewedIds, addToCart } = useCart();
  const {
    wishlistIds,
    wishlistCount,
    isWishlistOpen,
    setIsWishlistOpen,
    removeFromWishlist,
  } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [tickerIdx, setTickerIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, {
      name: 'Aanya Sharma',
      email: 'aanya.sharma@stylee.atelier',
      tier: 'Stylee Privé Member',
    })
  );
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(profile);

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
  const recentlyViewedProducts = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 4);

  const searchSuggestions = searchQuery.trim()
    ? products
        .filter((p) => {
          const q = searchQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileDraft.name.trim() || !profileDraft.email.trim()) {
      showToast('Please enter both name and email.', 'error');
      return;
    }
    const updated = { ...profile, ...profileDraft };
    setProfile(updated);
    saveToStorage(STORAGE_KEYS.PROFILE, updated);
    setEditingProfile(false);
    try {
      await upsertProfileInDb(updated);
      showToast('Profile synced to Supabase', 'success');
    } catch {
      showToast('Profile preferences updated locally', 'success');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-xs lg:text-[13px] font-medium uppercase tracking-[0.16em] transition-colors relative py-1 ${
      isActive
        ? 'text-[#800020] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-[#800020]'
        : 'text-[#171717] hover:text-[#800020]'
    }`;

  const isOffersActive =
    location.pathname === '/collections' && location.search.includes('offers');

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[#4A001F] text-white text-[11px] sm:text-xs tracking-[0.14em] uppercase py-2 px-4 text-center relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
          <Sparkles className="w-3.5 h-3.5 text-[#F8DCE5] hidden sm:inline shrink-0" />
          <p className="font-medium truncate">{ANNOUNCEMENTS[tickerIdx]}</p>
          <Link
            to="/shop"
            className="hidden md:inline-flex items-center gap-1 text-[#F8DCE5] hover:text-white underline underline-offset-4 ml-2 shrink-0"
          >
            Shop Now
          </Link>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#F8DCE5] shadow-soft'
            : 'bg-white border-neutral-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="p-2 -ml-2 text-[#171717] hover:text-[#800020] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Brand Logo */}
          <Link to="/" aria-label="Stylee Home" className="shrink-0">
            <StyleeLogo variant="dark" size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>
            <NavLink
              to="/collections"
              className={({ isActive }) =>
                `text-xs lg:text-[13px] font-medium uppercase tracking-[0.16em] transition-colors relative py-1 ${
                  isActive && !isOffersActive
                    ? 'text-[#800020] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-[#800020]'
                    : 'text-[#171717] hover:text-[#800020]'
                }`
              }
            >
              Collections
            </NavLink>
            <Link
              to="/collections?section=offers"
              className={`text-xs lg:text-[13px] font-medium uppercase tracking-[0.16em] transition-colors relative py-1 ${
                isOffersActive
                  ? 'text-[#800020] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-[#800020]'
                  : 'text-[#171717] hover:text-[#800020]'
              }`}
            >
              Offers
            </Link>
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-2 text-[#171717] hover:text-[#800020] hover:bg-[#FFF0F4] rounded-full transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Open account and orders"
              className="p-2 text-[#171717] hover:text-[#800020] hover:bg-[#FFF0F4] rounded-full transition-colors hidden sm:inline-flex"
            >
              <User className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label={`Open wishlist (${wishlistCount} items)`}
              className="relative p-2 text-[#171717] hover:text-[#800020] hover:bg-[#FFF0F4] rounded-full transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F8DCE5] text-[#4A001F] text-[10px] font-bold flex items-center justify-center border border-[#800020]/20">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open shopping bag (${itemCount} items)`}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-full bg-[#FFF0F4] hover:bg-[#800020] text-[#4A001F] hover:text-white transition-colors"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-semibold tabular-nums">{itemCount}</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#F8DCE5] px-5 py-5 space-y-4">
            <nav className="flex flex-col space-y-3" aria-label="Mobile navigation">
              <Link
                to="/"
                className="text-sm font-medium uppercase tracking-[0.15em] py-1.5 text-[#171717] hover:text-[#800020]"
              >
                Home
              </Link>
              <Link
                to="/shop"
                className="text-sm font-medium uppercase tracking-[0.15em] py-1.5 text-[#171717] hover:text-[#800020]"
              >
                Shop All
              </Link>
              <Link
                to="/collections"
                className="text-sm font-medium uppercase tracking-[0.15em] py-1.5 text-[#171717] hover:text-[#800020]"
              >
                Collections
              </Link>
              <Link
                to="/collections?section=offers"
                className="text-sm font-medium uppercase tracking-[0.15em] py-1.5 text-[#800020]"
              >
                Special Offers
              </Link>
              <Link
                to="/cart"
                className="text-sm font-medium uppercase tracking-[0.15em] py-1.5 text-[#171717] hover:text-[#800020]"
              >
                Bag &amp; My Orders
              </Link>
            </nav>
            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAccountOpen(true);
                }}
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#4A001F]"
              >
                <User className="w-4 h-4" />
                {profile.name}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#800020]"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Instant Search Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search Stylee catalog"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-14 sm:pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-xl shadow-editorial border border-[#F8DCE5] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-neutral-100"
            >
              <Search className="w-5 h-5 text-[#800020] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search silk dresses, blazers, ethnic sarees, accessories..."
                className="w-full text-sm sm:text-base outline-none bg-transparent placeholder:text-neutral-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-neutral-400 hover:text-[#171717]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 hover:bg-[#FFF0F4] rounded-full text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
              {searchQuery.trim() ? (
                searchSuggestions.length > 0 ? (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        Matching Pieces ({searchSuggestions.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="text-xs font-semibold text-[#800020] hover:underline inline-flex items-center gap-1"
                      >
                        View all results <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {searchSuggestions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            onQuickView?.(item);
                          }}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#FFF0F4] transition-colors text-left border border-transparent hover:border-[#F8DCE5]"
                        >
                          <img
                            src={item.images[0]}
                            alt={item.name}
                            className="w-14 h-16 object-cover rounded bg-[#FFF0F4]"
                          />
                          <div className="min-w-0">
                            <p className="text-xs text-[#800020] font-medium uppercase tracking-wider">
                              {item.category}
                            </p>
                            <p className="text-sm font-medium text-[#171717] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs font-semibold text-[#4A001F] mt-0.5">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-neutral-500 py-4 text-center">
                    No pieces found for &ldquo;{searchQuery}&rdquo;. Try searching &ldquo;Blazer&rdquo;,
                    &ldquo;Saree&rdquo;, &ldquo;Dress&rdquo;, or &ldquo;Bag&rdquo;.
                  </p>
                )
              ) : (
                <>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2.5">
                      Trending Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {['Burgundy', 'Silk Dress', 'Blazer', 'Ethnic', 'Cashmere', 'Handbag'].map(
                        (tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setSearchQuery(tag)}
                            className="px-3 py-1.5 rounded-full bg-[#FFF0F4] hover:bg-[#800020] text-[#4A001F] hover:text-white text-xs font-medium transition-colors"
                          >
                            {tag}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {recentlyViewedProducts.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2.5">
                        Recently Viewed
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {recentlyViewedProducts.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onQuickView?.(item);
                            }}
                            className="text-left group"
                          >
                            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-[#FFF0F4] mb-1.5">
                              <img
                                src={item.images[0]}
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                            <p className="text-xs font-medium text-[#171717] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#800020] font-semibold">
                              {formatCurrency(item.price)}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Wishlist Slide-over Drawer */}
      {isWishlistOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Your Wishlist"
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
          onClick={() => setIsWishlistOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-[#F8DCE5] flex items-center justify-between bg-[#FFF0F4]">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#4A001F]">
                  Saved Wishlist
                </h2>
                <p className="text-xs text-neutral-600 mt-0.5">
                  {wishlistCount} {wishlistCount === 1 ? 'curated piece' : 'curated pieces'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                aria-label="Close wishlist"
                className="p-2 rounded-full hover:bg-white text-[#4A001F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {wishlistProducts.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#FFF0F4] flex items-center justify-center mb-4">
                    <Heart className="w-7 h-7 text-[#800020]" />
                  </div>
                  <h3 className="font-editorial text-lg font-semibold text-[#171717]">
                    Your wishlist is empty
                  </h3>
                  <p className="text-sm text-neutral-500 mt-1.5 mb-6">
                    Tap the heart icon on any piece to save your favorites for later.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsWishlistOpen(false);
                      navigate('/shop');
                    }}
                    className="px-6 py-2.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.15em] rounded transition-colors"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-4 pb-4 border-b border-neutral-100 items-center"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      onClick={() => {
                        setIsWishlistOpen(false);
                        onQuickView?.(product);
                      }}
                      className="w-20 h-24 object-cover rounded-md bg-[#FFF0F4] cursor-pointer shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-[#800020] font-medium">
                        {product.category}
                      </p>
                      <h4 className="text-sm font-semibold text-[#171717] truncate">
                        {product.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-semibold text-[#4A001F]">
                          {formatCurrency(product.price)}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="text-xs text-neutral-400 line-through">
                            {formatCurrency(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product, { openDrawer: true });
                            setIsWishlistOpen(false);
                          }}
                          className="px-3 py-1.5 bg-[#800020] hover:bg-[#4A001F] text-white text-[11px] font-semibold uppercase tracking-wider rounded transition-colors"
                        >
                          Move to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(product.id, product.name)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="p-1.5 text-neutral-400 hover:text-[#800020] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Account & Privé Profile Modal */}
      {accountOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Stylee Account"
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
          onClick={() => setAccountOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-gradient-to-r from-[#4A001F] to-[#800020] text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#F8DCE5]">
                  {profile.tier}
                </p>
                <h2 className="font-editorial text-xl font-semibold mt-0.5">{profile.name}</h2>
                <p className="text-xs text-white/80">{profile.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                aria-label="Close account panel"
                className="p-2 rounded-full hover:bg-white/10 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    navigate('/orders');
                  }}
                  className="p-4 rounded-lg bg-[#FFF0F4] border border-[#F8DCE5] text-left hover:border-[#800020] transition-colors"
                >
                  <Package className="w-5 h-5 text-[#800020] mb-2" />
                  <p className="text-lg font-semibold text-[#4A001F]">{orders.length}</p>
                  <p className="text-xs text-neutral-600">Demo Orders</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    setIsWishlistOpen(true);
                  }}
                  className="p-4 rounded-lg bg-[#FFF0F4] border border-[#F8DCE5] text-left hover:border-[#800020] transition-colors"
                >
                  <Heart className="w-5 h-5 text-[#800020] mb-2" />
                  <p className="text-lg font-semibold text-[#4A001F]">{wishlistCount}</p>
                  <p className="text-xs text-neutral-600">Saved Wishlist</p>
                </button>
              </div>

              {/* Member Coupons */}
              <div className="rounded-lg border border-[#F8DCE5] p-4 bg-white">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-[#800020]" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                    Available Member Coupons
                  </h3>
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { code: 'STYLEE30', desc: '30% off orders $80+' },
                    { code: 'STYLEE20', desc: '20% off any seasonal item' },
                    { code: 'FREESHIP', desc: 'Free express shipping' },
                  ].map((c) => (
                    <div
                      key={c.code}
                      className="flex items-center justify-between bg-[#FFF0F4] px-3 py-2 rounded"
                    >
                      <div>
                        <span className="font-bold text-[#800020]">{c.code}</span>
                        <span className="text-neutral-600 ml-2">{c.desc}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(c.code);
                          showToast(`Copied code ${c.code}`, 'success');
                        }}
                        className="text-[11px] font-semibold text-[#4A001F] underline"
                      >
                        Copy
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Profile Details */}
              <div className="rounded-lg border border-neutral-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                    Member Preferences
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileDraft(profile);
                      setEditingProfile((v) => !v);
                    }}
                    className="text-xs font-semibold text-[#800020] hover:underline"
                  >
                    {editingProfile ? 'Cancel' : 'Edit'}
                  </button>
                </div>
                {editingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-3">
                    <div>
                      <label className="block text-xs text-neutral-600 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={profileDraft.name}
                        onChange={(e) =>
                          setProfileDraft((p) => ({ ...p, name: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded focus:border-[#800020] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-600 mb-1">Email</label>
                      <input
                        type="email"
                        value={profileDraft.email}
                        onChange={(e) =>
                          setProfileDraft((p) => ({ ...p, email: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded focus:border-[#800020] outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors"
                    >
                      Save Preferences
                    </button>
                  </form>
                ) : (
                  <div className="text-sm space-y-1 text-neutral-600">
                    <p>
                      <span className="text-[#171717] font-medium">Name:</span> {profile.name}
                    </p>
                    <p>
                      <span className="text-[#171717] font-medium">Email:</span> {profile.email}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    navigate('/orders');
                  }}
                  className="w-full py-3 bg-[#171717] hover:bg-[#800020] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
                >
                  Manage My Orders &amp; Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    navigate('/admin');
                  }}
                  className="w-full py-3 border border-[#800020] text-[#800020] hover:bg-[#FFF0F4] text-xs font-semibold uppercase tracking-[0.16em] rounded inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Shield className="w-4 h-4" />
                  Open Admin Panel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
