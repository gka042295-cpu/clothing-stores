import ProductCard from './ProductCard';

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-lg border border-neutral-100 overflow-hidden bg-white">
          <div className="aspect-[3/4] skeleton-shimmer" />
          <div className="p-4 space-y-2.5">
            <div className="h-3 w-1/3 rounded skeleton-shimmer" />
            <div className="h-4 w-4/5 rounded skeleton-shimmer" />
            <div className="h-4 w-1/2 rounded skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProductGrid({
  products = [],
  onQuickView,
  loading = false,
  emptyMessage = 'No pieces match your selected filters.',
  onResetFilters,
}) {
  if (loading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16 px-6 rounded-xl bg-[#FFF0F4] border border-[#F8DCE5]">
        <p className="font-editorial text-2xl text-[#4A001F] mb-2">Nothing Found</p>
        <p className="text-sm text-neutral-600 mb-6">{emptyMessage}</p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-6 py-2.5 bg-[#800020] hover:bg-[#4A001F] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded transition-colors"
          >
            Reset All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onQuickView={onQuickView} />
      ))}
    </div>
  );
}
