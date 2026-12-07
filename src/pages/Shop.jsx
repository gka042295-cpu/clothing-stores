import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import ProductFilters from '../components/ProductFilters';
import ProductGrid from '../components/ProductGrid';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

const DEFAULT_FILTERS = {
  search: '',
  category: 'All',
  priceRange: 'all',
  size: 'All',
  color: 'All',
  minRating: 'all',
  highlight: 'all',
  sortBy: 'featured',
  collection: 'All',
};

export default function Shop({ onQuickView }) {
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const { recentlyViewedIds } = useCart();
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    category: searchParams.get('category') || 'All',
    search: searchParams.get('q') || '',
    highlight: searchParams.get('filter') || 'all',
    collection: searchParams.get('collection') || 'All',
  }));

  // Sync URL query params into filter state when navigating from Navbar/Home
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: searchParams.get('category') || 'All',
      search: searchParams.get('q') || '',
      highlight: searchParams.get('filter') || 'all',
      collection: searchParams.get('collection') || 'All',
    }));
  }, [searchParams]);

  // Brief realistic loading skeleton on initial entry
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 320);
    return () => clearTimeout(t);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    const list = products.filter((item) => {
      if (filters.category !== 'All' && item.category !== filters.category) return false;
      if (filters.collection !== 'All' && item.collection !== filters.collection) return false;

      if (filters.highlight === 'bestseller' && !item.bestSeller) return false;
      if (filters.highlight === 'sale' && !item.onSale) return false;
      if (filters.highlight === 'new' && !item.newArrival) return false;

      if (filters.priceRange === 'under100' && item.price >= 100) return false;
      if (filters.priceRange === '100to180' && (item.price < 100 || item.price > 180))
        return false;
      if (filters.priceRange === 'over180' && item.price <= 180) return false;

      if (filters.size !== 'All' && !item.sizes.includes(filters.size)) return false;

      if (
        filters.color !== 'All' &&
        !item.colors.some((c) => c.name.toLowerCase() === filters.color.toLowerCase())
      ) {
        return false;
      }

      if (filters.minRating !== 'all' && item.rating < Number(filters.minRating)) return false;

      if (q) {
        const match =
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.collection.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === 'price-asc') return a.price - b.price;
      if (filters.sortBy === 'price-desc') return b.price - a.price;
      if (filters.sortBy === 'popular') return b.reviewsCount - a.reviewsCount;
      if (filters.sortBy === 'newest') return (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [filters, products]);

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
  };

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4),
    [recentlyViewedIds, products]
  );

  return (
    <div className="bg-white min-h-screen">
      {/* Editorial Shop Header */}
      <section className="bg-[#FFF0F4] border-b border-[#F8DCE5] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#800020]">
              The Complete Atelier
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#4A001F] mt-1">
              {filters.category !== 'All' ? filters.category : 'Shop All Pieces'}
            </h1>
            <p className="text-sm text-neutral-600 mt-2 max-w-xl">
              Explore 28 thoughtfully tailored pieces across women&apos;s couture, modern menswear,
              ethnic silk drapes, and artisanal accessories.
            </p>
          </div>
          {filters.collection !== 'All' && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#800020]/30 text-xs font-semibold text-[#800020]">
              <span>Collection: {filters.collection}</span>
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, collection: 'All' }))}
                className="underline ml-1"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Catalog Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <ProductFilters
          filters={filters}
          onChange={setFilters}
          onReset={handleResetFilters}
          totalResults={filteredProducts.length}
          showMobileFilters={showMobileFilters}
          setShowMobileFilters={setShowMobileFilters}
        />

        <ProductGrid
          products={filteredProducts}
          onQuickView={onQuickView}
          loading={loading}
          onResetFilters={handleResetFilters}
        />

        {/* Recently Viewed Section */}
        {recentlyViewedProducts.length > 0 && (
          <div className="pt-14 mt-10 border-t border-[#F8DCE5]">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#800020]">
                Continue Exploring
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171717] mt-1">
                Recently Viewed
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {recentlyViewedProducts.map((item) => (
                <ProductCard key={item.id} product={item} onQuickView={onQuickView} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
