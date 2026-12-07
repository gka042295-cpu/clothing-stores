import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { CATEGORIES, COLOR_PALETTE } from '../data/products';

const SIZES = ['All', 'XS', 'S', 'M', 'L', 'XL', 'One Size'];
const PRICE_RANGES = [
  { id: 'all', label: 'All Prices' },
  { id: 'under100', label: 'Under $100' },
  { id: '100to180', label: '$100 – $180' },
  { id: 'over180', label: '$180 & Above' },
];
const RATINGS = [
  { id: 'all', label: 'All Ratings' },
  { id: '4.5', label: '4.5★ & up' },
  { id: '4.8', label: '4.8★ & up' },
];
const QUICK_TABS = [
  { id: 'all', label: 'All Pieces' },
  { id: 'bestseller', label: 'Best Sellers' },
  { id: 'sale', label: 'On Sale' },
  { id: 'new', label: 'New Arrivals' },
];

export default function ProductFilters({
  filters,
  onChange,
  onReset,
  totalResults,
  showMobileFilters,
  setShowMobileFilters,
}) {
  const update = (key, value) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Top Bar: Search, Quick Showcase Tabs, Sort */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#F8DCE5]">
        {/* Quick Showcase Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_TABS.map((tab) => {
            const active = filters.highlight === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => update('highlight', tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? 'bg-[#800020] text-white'
                    : 'bg-[#FFF0F4] text-[#4A001F] hover:bg-[#F8DCE5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search + Sort + Mobile Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial min-w-[210px]">
            <Search className="w-4 h-4 text-[#800020] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => update('search', e.target.value)}
              placeholder="Search garments..."
              aria-label="Search garments"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#F8DCE5] rounded-lg focus:border-[#800020] outline-none bg-white"
            />
          </div>

          <select
            value={filters.sortBy}
            onChange={(e) => update('sortBy', e.target.value)}
            aria-label="Sort products"
            className="px-3.5 py-2 text-sm border border-[#F8DCE5] rounded-lg bg-white text-[#171717] focus:border-[#800020] outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#800020]/30 text-xs font-semibold uppercase tracking-wider text-[#4A001F]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      <div
        className={`${
          showMobileFilters ? 'block' : 'hidden lg:block'
        } bg-[#FFF0F4]/65 border border-[#F8DCE5] rounded-xl p-5`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {/* Category */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A001F] mb-2">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => update('category', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#F8DCE5] bg-white outline-none focus:border-[#800020]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Price */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A001F] mb-2">
              Price Range
            </label>
            <select
              value={filters.priceRange}
              onChange={(e) => update('priceRange', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#F8DCE5] bg-white outline-none focus:border-[#800020]"
            >
              {PRICE_RANGES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Size */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A001F] mb-2">
              Size
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((sz) => {
                const active = filters.size === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => update('size', sz)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#800020] text-white'
                        : 'bg-white text-[#171717] border border-[#F8DCE5] hover:border-[#800020]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A001F] mb-2">
              Color ({filters.color})
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => update('color', 'All')}
                className={`px-2.5 py-1 rounded text-xs font-medium ${
                  filters.color === 'All'
                    ? 'bg-[#800020] text-white'
                    : 'bg-white border border-[#F8DCE5] text-[#171717]'
                }`}
              >
                All
              </button>
              {COLOR_PALETTE.map((c) => {
                const active = filters.color === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={`Filter by color ${c.name}`}
                    onClick={() => update('color', active ? 'All' : c.name)}
                    className={`w-6 h-6 rounded-full border transition-transform ${
                      active
                        ? 'ring-2 ring-[#800020] ring-offset-1 scale-110 border-white'
                        : 'border-neutral-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Rating & Reset */}
          <div className="flex flex-col justify-between">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A001F] mb-2">
                Rating
              </label>
              <select
                value={filters.minRating}
                onChange={(e) => update('minRating', e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#F8DCE5] bg-white outline-none focus:border-[#800020]"
              >
                {RATINGS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F8DCE5] flex items-center justify-between text-xs text-neutral-600">
          <span>
            Showing <strong className="text-[#4A001F]">{totalResults}</strong> curated pieces
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 font-semibold text-[#800020] hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
}
